// Runs `attempt` once more if it fails with an error that `retryable` accepts, and never more than once.
// Any other error, and a second failure, are thrown as they are. `onRetry(error)` is called before the second try,
// so a retry is never silent.
export const retryOnce = async (attempt, { retryable, onRetry = () => {} }) => {
	try {
		return await attempt();
	} catch (error) {
		if (!retryable(error)) throw error;
		onRetry(error);
		return attempt();
	}
};

// The one failure that gets a second try: a slide whose measurement kept changing until the deadline.
export class NotSettled extends Error {}

// The error for a slide that is still not settled at the deadline. A slide whose footer or layout is still missing
// (key 'missing') is a plain error, so it is never retried: the retry covers only a measurement that keeps changing.
export const deadlineError = (key, message) => (key === 'missing' ? new Error(message) : new NotSettled(message));
