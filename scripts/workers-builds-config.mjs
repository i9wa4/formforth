#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(repoRoot, 'config/workers-builds.json');
const fields = [
  'root_directory', 'build_command', 'deploy_command',
  'branch_includes', 'branch_excludes', 'path_includes', 'path_excludes',
];
const arrayFields = new Set(['branch_includes', 'branch_excludes', 'path_includes', 'path_excludes']);

function fail(message) {
  throw new Error(message);
}

function sorted(value) {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted(value[key])]));
  }
  return value;
}

function digest(value) {
  return createHash('sha256').update(JSON.stringify(sorted(value))).digest('hex');
}

function stringArray(value, label) {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    fail(`${label} must be an array of strings`);
  }
}

export function validateManifest(manifest, wranglerNames) {
  if (manifest?.schema_version !== 1) fail('unsupported manifest schema');
  const boundId = (value) => value === null || (typeof value === 'string' && value.length > 0);
  if (!boundId(manifest.cloudflare_account_id)) fail('invalid Cloudflare account ID binding');
  const repo = manifest.repository;
  if (repo?.provider_type !== 'github' || repo?.provider_account_name !== 'i9wa4' || repo?.repo_name !== 'formforth') {
    fail('unexpected repository identity in manifest');
  }
  if (!boundId(repo.provider_account_id) || !boundId(repo.repo_id)) fail('invalid stable GitHub ID binding');
  const names = ['formforth', 'workbench', 'daikimawatari'];
  if (JSON.stringify(Object.keys(manifest.workers ?? {}).sort()) !== JSON.stringify([...names].sort())) {
    fail('manifest must contain exactly the three target Workers');
  }
  for (const name of names) {
    const wanted = manifest.workers[name];
    if (!boundId(wanted.repo_connection_uuid)) fail(`${name}: invalid repository connection binding`);
    if (wanted.verified_trigger_uuids !== null &&
        (!Array.isArray(wanted.verified_trigger_uuids) ||
          wanted.verified_trigger_uuids.length < 1 || wanted.verified_trigger_uuids.length > 2 ||
          new Set(wanted.verified_trigger_uuids).size !== wanted.verified_trigger_uuids.length ||
          wanted.verified_trigger_uuids.some((uuid) => typeof uuid !== 'string' || !uuid))) {
      fail(`${name}: invalid independently verified trigger UUID inventory`);
    }
    if (wranglerNames[name] !== name) fail(`${name}: Wrangler Worker name differs`);
    if (wanted.root_directory !== `/apps/${name}`) fail(`${name}: unexpected app root`);
    if (wanted.deploy_command !== 'npx wrangler deploy') fail(`${name}: deploy command changed`);
    if (wanted.build_command !== 'pnpm run build') {
      fail(`${name}: unexpected build command`);
    }
    for (const field of fields) {
      if (arrayFields.has(field)) stringArray(wanted[field], `${name}.${field}`);
      else if (typeof wanted[field] !== 'string' || !wanted[field]) fail(`${name}.${field} must be a string`);
    }
    if (JSON.stringify(wanted.branch_includes) !== '["main"]' || wanted.branch_excludes.length) {
      fail(`${name}: production must target main only`);
    }
    if (JSON.stringify(wanted.path_includes) !== '["*"]' || wanted.path_excludes.length) {
      fail(`${name}: unexpected path filters`);
    }
    if (JSON.stringify(Object.keys(wanted.build_variables ?? {}).sort()) !== JSON.stringify(['PNPM_VERSION']) ||
        wanted.build_variables.PNPM_VERSION !== '12.9.0') {
      fail(`${name}: unexpected build variables`);
    }
  }
  return names;
}

export function selectExistingProduction(name, repo, scripts, triggers) {
  if (!Array.isArray(scripts) || !Array.isArray(triggers)) fail(`${name}: incomplete Cloudflare readback`);
  if (triggers.length < 1 || triggers.length > 2) fail(`${name}: expected one production and at most one preview trigger`);
  const matchingScripts = scripts.filter((script) => script?.id === name);
  if (matchingScripts.length !== 1 || typeof matchingScripts[0].tag !== 'string' || !matchingScripts[0].tag) {
    fail(`${name}: expected exactly one existing Worker tag`);
  }
  const tag = matchingScripts[0].tag;
  if (triggers.some((trigger) => trigger?.external_script_id !== tag)) {
    fail(`${name}: trigger Worker tag mismatch`);
  }
  const production = triggers.filter((trigger) =>
    JSON.stringify(trigger?.branch_includes) === '["main"]' &&
    JSON.stringify(trigger?.branch_excludes) === '[]');
  if (production.length !== 1) fail(`${name}: expected exactly one existing main production trigger`);
  const chosen = production[0];
  const connection = chosen.repo_connection;
  if (connection?.provider_type !== repo.provider_type ||
      connection?.provider_account_name !== repo.provider_account_name ||
      connection?.repo_name !== repo.repo_name ||
      !connection?.repo_connection_uuid || !connection?.provider_account_id || !connection?.repo_id ||
      connection.deleted_on) {
    fail(`${name}: GitHub repository connection missing or mismatched`);
  }
  if ((repo.provider_account_id !== null && String(connection.provider_account_id) !== repo.provider_account_id) ||
      (repo.repo_id !== null && String(connection.repo_id) !== repo.repo_id)) {
    fail(`${name}: stable GitHub repository ID differs from reviewed manifest`);
  }
  if (!chosen.trigger_uuid || !chosen.build_token_uuid || chosen.deleted_on) {
    fail(`${name}: production trigger or build token missing`);
  }
  const others = triggers.filter((candidate) => candidate !== chosen);
  for (const preview of others) {
    if (!preview.trigger_uuid || !preview.build_token_uuid || preview.deleted_on ||
        JSON.stringify(preview.branch_includes) !== '["*"]' ||
        !Array.isArray(preview.branch_excludes) || !preview.branch_excludes.includes('main') ||
        preview.branch_excludes.some((branch) => typeof branch !== 'string' || !branch || branch.includes('*')) ||
        preview.deploy_command !== 'npx wrangler preview' ||
        preview.repo_connection?.repo_connection_uuid !== connection.repo_connection_uuid ||
        preview.repo_connection?.deleted_on) {
      fail(`${name}: unsafe preview trigger; production apply requires separate review`);
    }
  }
  return { tag, trigger: chosen, others };
}

function currentField(trigger, field, name) {
  const value = trigger[field];
  if (arrayFields.has(field)) stringArray(value, `${name}.${field} readback`);
  else if (typeof value !== 'string') fail(`${name}.${field} missing from readback`);
  return value;
}

function normalizeState(tag, trigger, others, variables) {
  const stableTrigger = ({ created_on, modified_on, ...retained }) => retained;
  const stableVariables = Object.fromEntries(Object.entries(variables).map(([key, variable]) =>
    [key, { is_secret: variable?.is_secret, value: variable?.value }]));
  return { tag, production: stableTrigger(trigger), others: others.map(stableTrigger), variables: stableVariables };
}

export function buildPlan(name, manifest, scripts, triggers, variables, account = null) {
  const wanted = manifest.workers[name];
  if (!wanted) fail(`unknown Worker: ${name}`);
  const { tag, trigger, others } = selectExistingProduction(name, manifest.repository, scripts, triggers);
  const observedTriggerUuids = [trigger, ...others].map((item) => item.trigger_uuid).sort();
  if (wanted.verified_trigger_uuids !== null &&
      JSON.stringify(observedTriggerUuids) !== JSON.stringify([...wanted.verified_trigger_uuids].sort())) {
    fail(`${name}: trigger inventory differs from independently verified Dashboard UUIDs`);
  }
  if (manifest.cloudflare_account_id !== null && account !== manifest.cloudflare_account_id) {
    fail(`${name}: Cloudflare account differs from reviewed manifest`);
  }
  if (wanted.repo_connection_uuid !== null &&
      trigger.repo_connection.repo_connection_uuid !== wanted.repo_connection_uuid) {
    fail(`${name}: repository connection UUID differs from reviewed manifest`);
  }
  if (!variables || Array.isArray(variables) || typeof variables !== 'object') {
    fail(`${name}: build variables readback missing`);
  }
  if (Object.hasOwn(variables, 'SKIP_DEPENDENCY_INSTALL')) {
    fail(`${name}: SKIP_DEPENDENCY_INSTALL is present; automatic install must be reviewed before apply`);
  }
  const triggerPatch = {};
  const changes = [];
  for (const field of fields) {
    const current = currentField(trigger, field, name);
    if (JSON.stringify(current) !== JSON.stringify(wanted[field])) {
      triggerPatch[field] = wanted[field];
      changes.push({ field, current: `sha256:${digest(current)}`, desired: wanted[field] });
    }
  }
  const variablePatch = {};
  for (const [key, desired] of Object.entries(wanted.build_variables)) {
    const current = variables[key];
    if (current !== undefined && (typeof current?.is_secret !== 'boolean' ||
        (current.is_secret ? current.value !== null : typeof current.value !== 'string'))) {
      fail(`${name}: ${key} build variable readback is ambiguous`);
    }
    if (current?.is_secret) fail(`${name}: ${key} is a secret; refusing to replace it`);
    if (current?.value !== desired) {
      variablePatch[key] = { value: desired, is_secret: false };
      changes.push({
        field: `build_variables.${key}`,
        current: current ? `present (sha256:${digest(current.value)})` : 'absent',
        desired,
      });
    }
  }
  const currentStateHash = digest(normalizeState(tag, trigger, others, variables));
  const fingerprint = digest({
    worker: name,
    desired: wanted,
    account,
    expected_account: manifest.cloudflare_account_id,
    expected_repository: manifest.repository,
    tag,
    trigger: Object.fromEntries([...fields, 'trigger_uuid', 'build_token_uuid', 'repo_connection', 'deleted_on']
      .map((field) => [field, trigger[field]])),
    others,
    variables,
    current_state_hash: currentStateHash,
  });
  return {
    worker: name, trigger_uuid: trigger.trigger_uuid, fingerprint,
    account_id: account,
    repository_ids: {
      provider_account_id: String(trigger.repo_connection.provider_account_id),
      repo_id: String(trigger.repo_connection.repo_id),
      repo_connection_uuid: trigger.repo_connection.repo_connection_uuid,
    },
    identity_bound: Boolean(manifest.cloudflare_account_id && manifest.repository.provider_account_id &&
      manifest.repository.repo_id && wanted.repo_connection_uuid),
    trigger_inventory_bound: wanted.verified_trigger_uuids !== null,
    changes, triggerPatch, variablePatch,
    variable_names_present: Object.keys(variables).sort(),
    preview_trigger_count: others.length,
    expected_post_write_hash: digest(normalizeState(tag, { ...trigger, ...triggerPatch }, others,
      { ...variables, ...variablePatch })),
    current_state_hash: currentStateHash,
  };
}

function printablePlan(plan, triggerListComplete) {
  return {
    worker: plan.worker,
    trigger_uuid: plan.trigger_uuid,
    fingerprint: plan.fingerprint,
    account_id: plan.account_id,
    repository_ids: plan.repository_ids,
    identity_bound: plan.identity_bound,
    trigger_inventory_bound: plan.trigger_inventory_bound,
    trigger_list_complete: triggerListComplete,
    changes: plan.changes,
    build_variable_names_present: plan.variable_names_present,
    preview_trigger_count: plan.preview_trigger_count,
    preview_preserved_by_readback: plan.preview_trigger_count > 0,
  };
}

function requiredEnv(name, env) {
  const value = env[name];
  if (!value) fail(`${name} is required`);
  return value;
}

async function api(account, token, method, suffix, body) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}${suffix}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  let json;
  try { json = await response.json(); } catch { fail(`Cloudflare ${method} ${suffix}: unreadable response (${response.status})`); }
  if (!response.ok || json?.success !== true) {
    // Cloudflare errors can echo request data, so never print the raw body.
    fail(`Cloudflare ${method} ${suffix}: request failed (${response.status})`);
  }
  return suffix.endsWith('/environment_variables') && method === 'GET'
    ? { result: json.result, result_info: json.result_info }
    : suffix.endsWith('/triggers') && method === 'GET'
      ? { result: json.result, result_info: json.result_info }
    : json.result;
}

async function readState(name, account, token, request) {
  const scripts = await request(account, token, 'GET', '/workers/scripts');
  if (!Array.isArray(scripts)) fail('Workers Scripts list response is incomplete');
  const matches = scripts.filter((script) => script?.id === name);
  if (matches.length !== 1 || !matches[0].tag) fail(`${name}: Worker tag not uniquely found`);
  const triggerPage = await request(account, token, 'GET', `/builds/workers/${encodeURIComponent(matches[0].tag)}/triggers`);
  const triggers = Array.isArray(triggerPage) ? triggerPage : triggerPage?.result;
  if (!Array.isArray(triggers)) fail(`${name}: trigger list response is incomplete`);
  const triggerInfo = Array.isArray(triggerPage) ? null : triggerPage?.result_info;
  const triggerListComplete = triggerInfo?.page === 1 && triggerInfo?.total_pages === 1 &&
    triggerInfo?.count === triggers.length && triggerInfo?.total_count === triggers.length;
  if (triggerInfo != null && !triggerListComplete) {
    fail(`${name}: trigger list pagination or count is incomplete; no changes allowed`);
  }
  const prod = triggers.filter((trigger) => JSON.stringify(trigger?.branch_includes) === '["main"]' &&
    JSON.stringify(trigger?.branch_excludes) === '[]');
  if (prod.length !== 1 || !prod[0].trigger_uuid) fail(`${name}: production trigger is not unique`);
  const variablePage = await request(account, token, 'GET',
    `/builds/triggers/${encodeURIComponent(prod[0].trigger_uuid)}/environment_variables`);
  const info = variablePage?.result_info;
  const variables = variablePage?.result;
  if (!variables || Array.isArray(variables) || typeof variables !== 'object' ||
      !info || info.page !== 1 || info.total_pages !== 1 ||
      info.count !== Object.keys(variables).length || info.total_count !== info.count) {
    fail(`${name}: build variable list completeness unproven; no changes allowed`);
  }
  return { scripts, triggers, variables, triggerListComplete };
}

export function assertApplyApproval(options, plan) {
  if (!plan.identity_bound) fail('stable account and repository IDs must be independently verified in manifest before apply');
  if (!plan.trigger_inventory_bound) fail('Dashboard trigger UUID inventory must be independently verified in manifest before apply');
  if (!/^[0-9a-f]{64}$/.test(options.planHash ?? '') || options.planHash !== plan.fingerprint) {
    fail('plan fingerprint mismatch; run plan again and obtain new approval');
  }
  if (options.approve !== `apply:${plan.worker}:${plan.fingerprint}`) {
    fail('explicit one-Worker approval phrase missing');
  }
  if ('root_directory' in plan.triggerPatch && !options.allowRootChange) {
    fail('root directory differs; confirm Cloudflare path format and approve --allow-root-change separately');
  }
}

function parseArgs(args) {
  const options = { command: args[0] ?? 'plan' };
  for (let index = 1; index < args.length; index++) {
    const key = args[index];
    if (key === '--allow-root-change') {
      if (options.allowRootChange) fail('duplicate argument: --allow-root-change');
      options.allowRootChange = true;
      continue;
    }
    const value = args[++index];
    if (!key?.startsWith('--') || !value) fail(`invalid argument: ${key ?? '(missing)'}`);
    const property = { '--worker': 'worker', '--plan-hash': 'planHash', '--approve': 'approve' }[key];
    if (!property || options[property]) fail(`invalid or duplicate argument: ${key}`);
    options[property] = value;
  }
  return options;
}

async function loadManifest() {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const wranglerNames = {};
  for (const name of ['formforth', 'workbench', 'daikimawatari']) {
    const wranglerText = await readFile(path.join(repoRoot, `apps/${name}/wrangler.jsonc`), 'utf8');
    const matches = [...wranglerText.matchAll(/^\s*"name"\s*:\s*"([^"]+)"/gm)];
    if (matches.length !== 1) fail(`${name}: expected one Wrangler Worker name`);
    wranglerNames[name] = matches[0][1];
  }
  validateManifest(manifest, wranglerNames);
  return manifest;
}

export async function runCli(args, {
  env = process.env, request = api, write = (value) => process.stdout.write(value),
  manifest: suppliedManifest,
} = {}) {
  const options = parseArgs(args);
  const manifest = suppliedManifest ?? await loadManifest();
  if (suppliedManifest) validateManifest(manifest, Object.fromEntries(Object.keys(manifest.workers).map((name) => [name, name])));
  if (options.command === 'validate') {
    if (Object.keys(options).length !== 1) fail('validate takes no options');
    write('Workers Builds manifest valid for three target Workers.\n');
    return;
  }
  if (!['plan', 'apply'].includes(options.command)) fail('use validate, plan, or apply');
  if (options.command === 'apply' && !options.worker) fail('apply requires --worker');
  if (options.command === 'plan' && Object.keys(options).some((key) => !['command', 'worker'].includes(key))) {
    fail('plan accepts only --worker');
  }
  const names = options.worker ? [options.worker] : Object.keys(manifest.workers);
  if (names.some((name) => !(name in manifest.workers))) fail('unknown Worker name');
  const account = requiredEnv('CLOUDFLARE_ACCOUNT_ID', env);
  const token = requiredEnv('CLOUDFLARE_API_TOKEN', env);
  for (const name of names) {
    const first = await readState(name, account, token, request);
    const plan = buildPlan(name, manifest, first.scripts, first.triggers, first.variables, account);
    write(`${JSON.stringify(printablePlan(plan, first.triggerListComplete), null, 2)}\n`);
    if (options.command === 'plan') continue;
    if (!first.triggerListComplete) fail(`${name}: trigger list completeness unproven; no PATCH sent`);
    assertApplyApproval(options, plan);
    if (!plan.changes.length) { write(`${name}: already matches; no PATCH sent.\n`); continue; }
    // There is no documented ETag/CAS support. This second GET narrows the race window.
    const fresh = await readState(name, account, token, request);
    if (!fresh.triggerListComplete) fail(`${name}: refreshed trigger list completeness unproven; no PATCH sent`);
    const refreshed = buildPlan(name, manifest, fresh.scripts, fresh.triggers, fresh.variables, account);
    if (refreshed.fingerprint !== plan.fingerprint || refreshed.trigger_uuid !== plan.trigger_uuid ||
        refreshed.current_state_hash !== plan.current_state_hash) {
      fail(`${name}: state changed since the reviewed plan; no PATCH sent`);
    }
    let issuedWrites = 0;
    try {
      if (Object.keys(plan.triggerPatch).length) {
        issuedWrites++;
        await request(account, token, 'PATCH', `/builds/triggers/${encodeURIComponent(plan.trigger_uuid)}`, plan.triggerPatch);
      }
      if (Object.keys(plan.variablePatch).length) {
        issuedWrites++;
        await request(account, token, 'PATCH',
          `/builds/triggers/${encodeURIComponent(plan.trigger_uuid)}/environment_variables`, plan.variablePatch);
      }
      const after = await readState(name, account, token, request);
      if (!after.triggerListComplete) fail(`${name}: saved trigger list completeness unproven`);
      const remaining = buildPlan(name, manifest, after.scripts, after.triggers, after.variables, account);
      if (remaining.current_state_hash !== plan.expected_post_write_hash) {
        fail(`${name}: complete saved state differs from approved expected state`);
      }
    } catch {
      let readback = 'unavailable';
      try {
        const observed = await readState(name, account, token, request);
        if (!observed.triggerListComplete) fail(`${name}: recovery trigger list completeness unproven`);
        const observedPlan = buildPlan(name, manifest, observed.scripts, observed.triggers, observed.variables, account);
        readback = observedPlan.current_state_hash === plan.expected_post_write_hash ? 'matches-expected' :
          observedPlan.current_state_hash === plan.current_state_hash ? 'matches-before' : 'differs-from-both';
      } catch { /* Preserve the no-retry failure without printing API response data. */ }
      fail(`${name}: ${issuedWrites} PATCH request(s) issued; state partial or unknown (GET-only readback: ${readback}). Do not retry; inspect Dashboard and plan before new approval`);
    }
    write(`${name}: saved settings read back and match. No build was requested.\n`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli(process.argv.slice(2)).catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
