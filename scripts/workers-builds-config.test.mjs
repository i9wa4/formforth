import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { assertApplyApproval, buildPlan, runCli, selectExistingProduction, validateManifest } from './workers-builds-config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(path.join(root, 'config/workers-builds.json')));
const boundManifest = structuredClone(manifest);
boundManifest.cloudflare_account_id = 'test-account';
boundManifest.repository.provider_account_id = 'account-123';
boundManifest.repository.repo_id = 'repo-456';
boundManifest.workers.formforth.repo_connection_uuid = 'connection-uuid';
boundManifest.workers.formforth.verified_trigger_uuids = ['production-uuid'];
const names = Object.fromEntries(Object.keys(manifest.workers).map((name) => [name, name]));
const tag = 'worker-tag';
const scripts = [{ id: 'formforth', tag }];
const production = {
  trigger_uuid: 'production-uuid', external_script_id: tag, build_token_uuid: 'token-uuid',
  repo_connection: { ...boundManifest.repository, repo_connection_uuid: 'connection-uuid', deleted_on: null },
  ...Object.fromEntries(Object.entries(manifest.workers.formforth).filter(([key]) =>
    key !== 'build_variables' && key !== 'verified_trigger_uuids')),
};
const variables = {
  PNPM_VERSION: { is_secret: false, value: '12.9.0' },
  UNDECLARED_INSTALL_SETTING: { is_secret: false, value: '1' },
  UNDECLARED_SECRET: { is_secret: true, value: null },
};

test('manifest contains the three target Worker names', () => {
  assert.deepEqual(validateManifest(manifest, names), ['formforth', 'workbench', 'daikimawatari']);
});

test('existing production is selected without touching preview', () => {
  const preview = {
    ...production, trigger_uuid: 'preview-uuid', branch_includes: ['*'],
    branch_excludes: ['main'], deploy_command: 'npx wrangler preview',
  };
  const selected = selectExistingProduction('formforth', manifest.repository, scripts, [production, preview]);
  assert.equal(selected.trigger.trigger_uuid, 'production-uuid');
  assert.deepEqual(selected.others, [preview]);
  assert.throws(() => selectExistingProduction('formforth', manifest.repository, scripts,
    [production, preview, { ...preview, trigger_uuid: 'third' }]), /at most one preview/);
});

test('ambiguous production or repository connection fails closed', () => {
  assert.throws(() => buildPlan('formforth', manifest, scripts, [production, production], variables), /exactly one/);
  assert.throws(() => buildPlan('formforth', manifest, scripts,
    [{ ...production, repo_connection: { ...production.repo_connection, repo_name: 'other' } }], variables), /mismatched/);
  assert.throws(() => buildPlan('formforth', manifest, scripts,
    [{ ...production, build_token_uuid: null }], variables), /build token missing/);
});

test('plan preserves unspecified variables and redacts current plain values', () => {
  const changed = { ...production, build_command: 'private current command' };
  const plan = buildPlan('formforth', manifest, scripts, [changed], {
    ...variables, PNPM_VERSION: { is_secret: false, value: 'private current value' },
  });
  assert.deepEqual(Object.keys(plan.variablePatch), ['PNPM_VERSION']);
  assert.equal(plan.variable_names_present.includes('UNDECLARED_SECRET'), true);
  assert.equal(JSON.stringify(plan.changes).includes('private current value'), false);
  assert.equal(JSON.stringify(plan.changes).includes('private current command'), false);
  assert.equal(plan.changes.length, 2);
});

test('secret variables are never replaced', () => {
  assert.throws(() => buildPlan('formforth', manifest, scripts, [production], {
    ...variables, PNPM_VERSION: { is_secret: true, value: null },
  }), /secret; refusing/);
});

test('existing automatic-install override blocks the proposed build command', () => {
  assert.throws(() => buildPlan('formforth', manifest, scripts, [production], {
    ...variables, SKIP_DEPENDENCY_INSTALL: { is_secret: false, value: '1' },
  }), /automatic install must be reviewed/);
});

test('approval is bound to plan, worker, and root-directory guard', () => {
  const plan = buildPlan('formforth', manifest, scripts,
    [{ ...production, root_directory: '/different' }], variables);
  const boundPlan = buildPlan('formforth', boundManifest, scripts,
    [{ ...production, root_directory: '/different' }], variables, 'test-account');
  const approval = {
    planHash: boundPlan.fingerprint, approve: `apply:formforth:${boundPlan.fingerprint}`,
    allowRootChange: true,
  };
  assert.throws(() => assertApplyApproval(approval, plan), /independently verified/);
  assert.doesNotThrow(() => assertApplyApproval(approval, boundPlan));
  assert.throws(() => assertApplyApproval({ ...approval, allowRootChange: false }, boundPlan), /root directory differs/);
  assert.throws(() => assertApplyApproval({ ...approval, planHash: 'b'.repeat(64) }, boundPlan), /fingerprint mismatch/);
});

test('the plan hash changes when desired settings change', () => {
  const first = buildPlan('formforth', manifest, scripts, [production], variables);
  const edited = structuredClone(manifest);
  edited.workers.formforth.build_variables.PNPM_VERSION = '12';
  const second = buildPlan('formforth', edited, scripts, [production], variables);
  assert.notEqual(first.fingerprint, second.fingerprint);
});

test('approval fingerprint binds retained trigger fields but ignores timestamps', () => {
  const initial = buildPlan('formforth', boundManifest, scripts,
    [{ ...production, trigger_name: 'original', modified_on: 'old' }], variables, 'test-account');
  const changed = buildPlan('formforth', boundManifest, scripts,
    [{ ...production, trigger_name: 'changed', modified_on: 'old' }], variables, 'test-account');
  const timestampOnly = buildPlan('formforth', boundManifest, scripts,
    [{ ...production, trigger_name: 'original', modified_on: 'new' }], variables, 'test-account');
  assert.notEqual(initial.fingerprint, changed.fingerprint);
  assert.equal(initial.fingerprint, timestampOnly.fingerprint);
});

const cliEnv = { CLOUDFLARE_ACCOUNT_ID: 'test-account', CLOUDFLARE_API_TOKEN: 'test-token' };

function completeTriggerPage(result) {
  return { result, result_info: { page: 1, total_pages: 1, count: result.length, total_count: result.length } };
}

function requestFixture(initialTrigger = production, initialVariables = variables, initialOthers = []) {
  const calls = [];
  let trigger = structuredClone(initialTrigger);
  let vars = structuredClone(initialVariables);
  const others = structuredClone(initialOthers);
  const request = async (_account, _token, method, suffix, body) => {
    calls.push({ method, suffix, body });
    if (method === 'GET' && suffix === '/workers/scripts') return structuredClone(scripts);
    if (method === 'GET' && suffix === `/builds/workers/${tag}/triggers`) return completeTriggerPage([structuredClone(trigger), ...structuredClone(others)]);
    if (method === 'GET' && suffix === '/builds/triggers/production-uuid/environment_variables') {
      return { result: structuredClone(vars), result_info: {
        page: 1, total_pages: 1, count: Object.keys(vars).length, total_count: Object.keys(vars).length,
      } };
    }
    if (method === 'PATCH' && suffix === '/builds/triggers/production-uuid') {
      trigger = { ...trigger, ...body };
      return structuredClone(trigger);
    }
    if (method === 'PATCH' && suffix === '/builds/triggers/production-uuid/environment_variables') {
      vars = { ...vars, ...body };
      return structuredClone(vars);
    }
    throw new Error(`unexpected API call: ${method} ${suffix}`);
  };
  return { calls, request };
}

test('CLI plan is GET-only and shows no current plain values', async () => {
  const fixture = requestFixture({ ...production, build_command: 'private command' }, {
    ...variables, PNPM_VERSION: { is_secret: false, value: 'private value' },
  });
  let output = '';
  await runCli(['plan', '--worker', 'formforth'], {
    env: cliEnv, request: fixture.request, write: (value) => { output += value; },
  });
  assert.deepEqual(fixture.calls.map(({ method }) => method), ['GET', 'GET', 'GET']);
  assert.equal(output.includes('private command'), false);
  assert.equal(output.includes('private value'), false);
  assert.equal(JSON.parse(output).worker, 'formforth');
});

test('CLI apply patches only the chosen production trigger and declared variable', async () => {
  const initialTrigger = { ...production, build_command: 'old build' };
  const initialVars = { ...variables, PNPM_VERSION: { is_secret: false, value: '10' } };
  const fixture = requestFixture(initialTrigger, initialVars);
  const plan = buildPlan('formforth', boundManifest, scripts, [initialTrigger], initialVars, 'test-account');
  await runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`], {
    env: cliEnv, request: fixture.request, write: () => {}, manifest: boundManifest,
  });
  assert.deepEqual(fixture.calls.filter(({ method }) => method === 'PATCH').map(({ suffix, body }) => ({ suffix, body })), [
    { suffix: '/builds/triggers/production-uuid', body: { build_command: manifest.workers.formforth.build_command } },
    { suffix: '/builds/triggers/production-uuid/environment_variables',
      body: { PNPM_VERSION: { value: '12.9.0', is_secret: false } } },
  ]);
  assert.equal(fixture.calls.filter(({ method }) => method === 'GET').length, 9);
});

test('CLI rejects approval mismatch before any PATCH', async () => {
  const initialTrigger = { ...production, build_command: 'old build' };
  const fixture = requestFixture(initialTrigger);
  const plan = buildPlan('formforth', boundManifest, scripts, [initialTrigger], variables, 'test-account');
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', 'wrong'], { env: cliEnv, request: fixture.request, write: () => {}, manifest: boundManifest }), /approval phrase missing/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});

test('CLI rejects state drift before any PATCH', async () => {
  const initialTrigger = { ...production, build_command: 'old build' };
  const fixture = requestFixture(initialTrigger);
  const plan = buildPlan('formforth', boundManifest, scripts, [initialTrigger], variables, 'test-account');
  let triggerReads = 0;
  const request = async (...args) => {
    if (args[3] === `/builds/workers/${tag}/triggers` && ++triggerReads === 2) {
      return completeTriggerPage([{ ...initialTrigger, build_command: 'changed concurrently' }]);
    }
    return fixture.request(...args);
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`],
  { env: cliEnv, request, write: () => {}, manifest: boundManifest }), /state changed/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});

test('retained trigger-name drift before first GET invalidates approval without PATCH', async () => {
  const initial = { ...production, build_command: 'old build', trigger_name: 'original' };
  const plan = buildPlan('formforth', boundManifest, scripts, [initial], variables, 'test-account');
  const fixture = requestFixture({ ...initial, trigger_name: 'changed before first GET' });
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`], {
    env: cliEnv, request: fixture.request, write: () => {}, manifest: boundManifest,
  }), /fingerprint mismatch/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});

test('retained trigger-name drift before PATCH stops production apply', async () => {
  const initialTrigger = { ...production, build_command: 'old build', trigger_name: 'original' };
  const fixture = requestFixture(initialTrigger);
  const plan = buildPlan('formforth', boundManifest, scripts, [initialTrigger], variables, 'test-account');
  let triggerReads = 0;
  const request = async (...args) => {
    const result = await fixture.request(...args);
    if (args[2] === 'GET' && args[3] === `/builds/workers/${tag}/triggers` && ++triggerReads === 2) {
      return completeTriggerPage([{ ...result.result[0], trigger_name: 'changed concurrently' }]);
    }
    return result;
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`], {
    env: cliEnv, request, write: () => {}, manifest: boundManifest,
  }), /state changed since the reviewed plan; no PATCH sent/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});

test('CLI rejects unsafe preview before any PATCH', async () => {
  const fixture = requestFixture();
  const request = async (...args) => {
    if (args[3] === `/builds/workers/${tag}/triggers`) {
      return [production, { ...production, trigger_uuid: 'preview-uuid', branch_includes: ['*'],
        branch_excludes: ['main'], deploy_command: 'npx wrangler deploy' }];
    }
    return fixture.request(...args);
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', 'a'.repeat(64),
    '--approve', 'wrong'], { env: cliEnv, request, write: () => {}, manifest: boundManifest }), /unsafe preview trigger/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});

test('CLI applies only to production when a safe legacy preview is present', async () => {
  const initial = { ...production, build_command: 'old build' };
  const preview = { ...production, trigger_uuid: 'preview-uuid', branch_includes: ['*'],
    branch_excludes: ['main'], deploy_command: 'npx wrangler preview' };
  const fixture = requestFixture(initial, variables, [preview]);
  const reviewedManifest = structuredClone(boundManifest);
  reviewedManifest.workers.formforth.verified_trigger_uuids = ['production-uuid', 'preview-uuid'];
  const plan = buildPlan('formforth', reviewedManifest, scripts, [initial, preview], variables, 'test-account');
  await runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`], {
    env: cliEnv, request: fixture.request, write: () => {}, manifest: reviewedManifest,
  });
  assert.deepEqual(fixture.calls.filter(({ method }) => method === 'PATCH').map(({ suffix }) => suffix),
    ['/builds/triggers/production-uuid']);
  assert.equal(fixture.calls.filter(({ method }) => method === 'GET').length, 9);
});

test('preview drift before PATCH stops production apply', async () => {
  const initial = { ...production, build_command: 'old build' };
  const preview = { ...production, trigger_uuid: 'preview-uuid', branch_includes: ['*'],
    branch_excludes: ['main'], deploy_command: 'npx wrangler preview' };
  const fixture = requestFixture(initial, variables, [preview]);
  const reviewedManifest = structuredClone(boundManifest);
  reviewedManifest.workers.formforth.verified_trigger_uuids = ['production-uuid', 'preview-uuid'];
  const plan = buildPlan('formforth', reviewedManifest, scripts, [initial, preview], variables, 'test-account');
  let reads = 0;
  const request = async (...args) => {
    const result = await fixture.request(...args);
    if (args[2] === 'GET' && args[3] === `/builds/workers/${tag}/triggers` && ++reads === 2) {
      return completeTriggerPage([result.result[0], { ...preview, path_includes: ['different/*'] }]);
    }
    return result;
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`], {
    env: cliEnv, request, write: () => {}, manifest: reviewedManifest,
  }), /state changed since the reviewed plan/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});

test('incomplete trigger page stops before PATCH even with reviewed UUIDs', async () => {
  const initial = { ...production, build_command: 'old build' };
  const fixture = requestFixture(initial);
  const request = async (...args) => {
    const result = await fixture.request(...args);
    if (args[2] === 'GET' && args[3] === `/builds/workers/${tag}/triggers`) {
      return { result: result.result, result_info: { page: 1, total_pages: 2, count: 1, total_count: 2 } };
    }
    return result;
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', 'a'.repeat(64),
    '--approve', 'wrong'], { env: cliEnv, request, write: () => {}, manifest: boundManifest }),
  /trigger list pagination or count is incomplete/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});

test('missing external trigger inventory stops before PATCH when API omits metadata', async () => {
  const unreviewed = structuredClone(boundManifest);
  unreviewed.workers.formforth.verified_trigger_uuids = null;
  const initial = { ...production, build_command: 'old build' };
  const fixture = requestFixture(initial);
  const plan = buildPlan('formforth', unreviewed, scripts, [initial], variables, 'test-account');
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`], {
    env: cliEnv, request: fixture.request, write: () => {}, manifest: unreviewed,
  }), /Dashboard trigger UUID inventory must be independently verified/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});

test('reviewed trigger inventory must match API UUID set', () => {
  const mismatched = structuredClone(boundManifest);
  mismatched.workers.formforth.verified_trigger_uuids = ['different-uuid'];
  assert.throws(() => buildPlan('formforth', mismatched, scripts, [production], variables, 'test-account'),
    /trigger inventory differs/);
});

test('CLI rejects unbound or mismatched account and stable repository IDs without PATCH', async () => {
  for (const [selectedManifest, env, trigger, expected] of [
    [manifest, cliEnv, production, /independently verified/],
    [boundManifest, { ...cliEnv, CLOUDFLARE_ACCOUNT_ID: 'other-account' }, production, /Cloudflare account differs/],
    [boundManifest, cliEnv, { ...production, repo_connection: { ...production.repo_connection, repo_id: 'other-repo' } }, /stable GitHub repository ID differs/],
    [boundManifest, cliEnv, { ...production, repo_connection: { ...production.repo_connection, repo_connection_uuid: 'other-connection' } }, /connection UUID differs/],
    [boundManifest, cliEnv, { ...production, repo_connection: { ...production.repo_connection, deleted_on: '2026-10-14' } }, /connection missing or mismatched/],
  ]) {
    const fixture = requestFixture(trigger);
    await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', 'a'.repeat(64),
      '--approve', 'wrong'], { env, request: fixture.request, write: () => {}, manifest: selectedManifest }), expected);
    assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
  }
});

test('CLI rejects incomplete variable pagination with unseen secret before PATCH', async () => {
  const fixture = requestFixture();
  const request = async (...args) => {
    const result = await fixture.request(...args);
    if (args[3].endsWith('/environment_variables') && args[2] === 'GET') {
      return { result: { UNDECLARED_INSTALL_SETTING: variables.UNDECLARED_INSTALL_SETTING },
        result_info: { page: 1, total_pages: 2, count: 1, total_count: 2 } };
    }
    return result;
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', 'a'.repeat(64),
    '--approve', 'wrong'], { env: cliEnv, request, write: () => {}, manifest: boundManifest }), /completeness unproven/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});

test('ambiguous first PATCH performs GET-only recovery and reports unknown state', async () => {
  const initial = { ...production, build_command: 'old build' };
  const fixture = requestFixture(initial);
  const plan = buildPlan('formforth', boundManifest, scripts, [initial], variables, 'test-account');
  const request = async (...args) => {
    const result = await fixture.request(...args);
    if (args[2] === 'PATCH') throw new Error('ambiguous response');
    return result;
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`],
  { env: cliEnv, request, write: () => {}, manifest: boundManifest }), /state partial or unknown.*matches-expected.*Do not retry/);
  assert.equal(fixture.calls.filter(({ method }) => method === 'PATCH').length, 1);
  assert.equal(fixture.calls.filter(({ method }) => method === 'GET').length, 9);
});

test('second PATCH failure performs GET-only recovery and reports partial state', async () => {
  const initial = { ...production, build_command: 'old build' };
  const initialVars = { ...variables, PNPM_VERSION: { is_secret: false, value: '10' } };
  const fixture = requestFixture(initial, initialVars);
  const plan = buildPlan('formforth', boundManifest, scripts, [initial], initialVars, 'test-account');
  const request = async (...args) => {
    if (args[2] === 'PATCH' && args[3].endsWith('/environment_variables')) throw new Error('second write failed');
    return fixture.request(...args);
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`],
  { env: cliEnv, request, write: () => {}, manifest: boundManifest }), /2 PATCH request\(s\) issued; state partial or unknown.*differs-from-both/);
  assert.equal(fixture.calls.filter(({ method }) => method === 'PATCH').length, 1);
  assert.equal(fixture.calls.filter(({ method }) => method === 'GET').length, 9);
});

test('failed final readback retries GET only and never retries PATCH', async () => {
  const initial = { ...production, build_command: 'old build' };
  const fixture = requestFixture(initial);
  const plan = buildPlan('formforth', boundManifest, scripts, [initial], variables, 'test-account');
  let scriptReads = 0;
  const request = async (...args) => {
    if (args[2] === 'GET' && args[3] === '/workers/scripts' && ++scriptReads === 3) throw new Error('readback failed');
    return fixture.request(...args);
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`],
  { env: cliEnv, request, write: () => {}, manifest: boundManifest }), /state partial or unknown.*matches-expected/);
  assert.equal(fixture.calls.filter(({ method }) => method === 'PATCH').length, 1);
  assert.equal(scriptReads, 4);
});

test('retained trigger-state drift fails complete post-write comparison', async () => {
  const initial = { ...production, build_command: 'old build' };
  const fixture = requestFixture(initial);
  const plan = buildPlan('formforth', boundManifest, scripts, [initial], variables, 'test-account');
  let triggerReads = 0;
  const request = async (...args) => {
    const result = await fixture.request(...args);
    if (args[2] === 'GET' && args[3] === `/builds/workers/${tag}/triggers` && ++triggerReads >= 3) {
      return completeTriggerPage([{ ...result.result[0], build_token_uuid: 'drifted-token' }]);
    }
    return result;
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`],
  { env: cliEnv, request, write: () => {}, manifest: boundManifest }), /state partial or unknown.*differs-from-both/);
  assert.equal(fixture.calls.filter(({ method }) => method === 'PATCH').length, 1);
});

test('Daiki plan and apply stay scoped to its existing production trigger', async () => {
  const reviewed = structuredClone(boundManifest);
  reviewed.workers.daikimawatari.repo_connection_uuid = 'connection-uuid';
  reviewed.workers.daikimawatari.verified_trigger_uuids = ['daiki-production'];
  const daiki = {
    ...production,
    trigger_uuid: 'daiki-production', external_script_id: 'daiki-tag',
    root_directory: '/apps/daikimawatari',
    path_includes: manifest.workers.daikimawatari.path_includes,
    build_command: 'old build',
  };
  const calls = [];
  let saved = structuredClone(daiki);
  const request = async (_account, _token, method, suffix, body) => {
    calls.push({ method, suffix, body });
    if (method === 'GET' && suffix === '/workers/scripts') return [{ id: 'daikimawatari', tag: 'daiki-tag' }];
    if (method === 'GET' && suffix === '/builds/workers/daiki-tag/triggers') return completeTriggerPage([structuredClone(saved)]);
    if (method === 'GET' && suffix === '/builds/triggers/daiki-production/environment_variables') {
      return { result: structuredClone(variables), result_info: {
        page: 1, total_pages: 1, count: Object.keys(variables).length, total_count: Object.keys(variables).length,
      } };
    }
    if (method === 'PATCH' && suffix === '/builds/triggers/daiki-production') {
      saved = { ...saved, ...body };
      return structuredClone(saved);
    }
    throw new Error(`unexpected request: ${method} ${suffix}`);
  };
  let output = '';
  await runCli(['plan', '--worker', 'daikimawatari'], {
    env: cliEnv, request, write: (value) => { output += value; }, manifest: reviewed,
  });
  assert.equal(JSON.parse(output).worker, 'daikimawatari');
  assert.equal(calls.some(({ method }) => method === 'PATCH'), false);
  const plan = buildPlan('daikimawatari', reviewed, [{ id: 'daikimawatari', tag: 'daiki-tag' }],
    [daiki], variables, 'test-account');
  await runCli(['apply', '--worker', 'daikimawatari', '--plan-hash', plan.fingerprint,
    '--approve', `apply:daikimawatari:${plan.fingerprint}`], {
    env: cliEnv, request, write: () => {}, manifest: reviewed,
  });
  assert.deepEqual(calls.filter(({ method }) => method === 'PATCH').map(({ suffix, body }) => ({ suffix, body })), [
    { suffix: '/builds/triggers/daiki-production', body: { build_command: 'pnpm run build' } },
  ]);
});


test('missing trigger result_info blocks apply even with independently verified UUID inventory', async () => {
  const initial = { ...production, build_command: 'old build' };
  const fixture = requestFixture(initial);
  const request = async (...args) => {
    const result = await fixture.request(...args);
    if (args[2] === 'GET' && args[3] === `/builds/workers/${tag}/triggers`) {
      return { result: result.result }; // The API schema permits omitted result_info.
    }
    return result;
  };
  let output = '';
  await runCli(['plan', '--worker', 'formforth'], {
    env: cliEnv, request, write: (value) => { output += value; }, manifest: boundManifest,
  });
  assert.equal(JSON.parse(output).trigger_list_complete, false);
  const plan = buildPlan('formforth', boundManifest, scripts, [initial], variables, 'test-account');
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', plan.fingerprint,
    '--approve', `apply:formforth:${plan.fingerprint}`], {
    env: cliEnv, request, write: () => {}, manifest: boundManifest,
  }), /trigger list completeness unproven; no PATCH sent/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});


test('all three Workers retain broad watch paths until root and nested dependencies are verified', () => {
  for (const worker of Object.values(manifest.workers)) {
    assert.deepEqual(worker.path_includes, ['*']);
    assert.deepEqual(worker.path_excludes, []);
  }
  const narrowed = structuredClone(manifest);
  narrowed.workers.formforth.path_includes = ['apps/formforth/*'];
  assert.throws(() => validateManifest(narrowed, names), /unexpected path filters/);
});

test('missing variable result_info blocks before PATCH even with reviewed identity and trigger inventory', async () => {
  const initial = { ...production, build_command: 'old build' };
  const fixture = requestFixture(initial);
  const request = async (...args) => {
    const result = await fixture.request(...args);
    if (args[2] === 'GET' && args[3].endsWith('/environment_variables')) {
      return { result: result.result };
    }
    return result;
  };
  await assert.rejects(runCli(['apply', '--worker', 'formforth', '--plan-hash', 'a'.repeat(64),
    '--approve', 'wrong'], { env: cliEnv, request, write: () => {}, manifest: boundManifest }),
  /build variable list completeness unproven; no changes allowed/);
  assert.equal(fixture.calls.some(({ method }) => method === 'PATCH'), false);
});
