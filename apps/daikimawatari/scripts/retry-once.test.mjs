import assert from 'node:assert/strict';
import test from 'node:test';
import { deadlineError, NotSettled, retryOnce } from './retry-once.mjs';

class Flaky extends Error {}
const retryable = (error) => error instanceof Flaky;

test('a first success runs once and is not reported as a retry', async () => {
	let calls = 0;
	let retries = 0;
	const value = await retryOnce(async () => { calls += 1; return 'ok'; }, { retryable, onRetry: () => { retries += 1; } });
	assert.deepEqual([value, calls, retries], ['ok', 1, 0]);
});

test('a retryable failure is retried once, and the retry is reported', async () => {
	let calls = 0;
	const seen = [];
	const value = await retryOnce(async () => { calls += 1; if (calls === 1) throw new Flaky('first'); return 'second'; }, { retryable, onRetry: (error) => seen.push(error.message) });
	assert.deepEqual([value, calls, seen], ['second', 2, ['first']]);
});

test('a second retryable failure is thrown; there is no third try', async () => {
	let calls = 0;
	await assert.rejects(retryOnce(async () => { calls += 1; throw new Flaky(`try ${calls}`); }, { retryable }), { message: 'try 2' });
	assert.equal(calls, 2);
});

test('an error that is not retryable is thrown at once', async () => {
	let calls = 0;
	let retries = 0;
	await assert.rejects(retryOnce(async () => { calls += 1; throw new Error('overlap'); }, { retryable, onRetry: () => { retries += 1; } }), { message: 'overlap' });
	assert.deepEqual([calls, retries], [1, 0]);
});

test('at the deadline, a measurement that kept changing is retryable and a missing footer or layout is not', async () => {
	const changing = deadlineError('520.00|521.00|1', 'changing');
	const missing = deadlineError('missing', 'missing');
	assert.ok(changing instanceof NotSettled);
	assert.ok(!(missing instanceof NotSettled));
	let calls = 0;
	await assert.rejects(retryOnce(async () => { calls += 1; throw missing; }, { retryable: (error) => error instanceof NotSettled }), { message: 'missing' });
	assert.equal(calls, 1);
});
