const articleIdPattern = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateArticleId(id) {
	if (!articleIdPattern.test(id)) {
		throw new Error(
			`Invalid article ID "${id}". Use YYYY-MM-DD-lowercase-ascii-slug with no nested path.`,
		);
	}

	return id;
}
