import { parseDocument } from 'yaml';

function frontmatter(source, file) {
	const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
	if (!match) throw new Error(`Article metadata requires frontmatter: ${file}`);
	return match[1];
}

function requiredString(data, name, file) {
	if (typeof data[name] !== 'string' || data[name].trim() === '') {
		throw new Error(`Article metadata requires ${name}: ${file}`);
	}
	return data[name];
}

export function parseArticleMetadata(source, file) {
	const document = parseDocument(frontmatter(source, file), { prettyErrors: true });
	if (document.errors.length > 0) {
		throw new Error(`Article metadata is invalid YAML: ${file}: ${document.errors[0].message}`);
	}

	const data = document.toJS();
	if (data === null || typeof data !== 'object' || Array.isArray(data)) {
		throw new Error(`Article metadata must be an object: ${file}`);
	}
	if (data.draft !== undefined && typeof data.draft !== 'boolean') {
		throw new Error(`Article metadata requires draft to be a boolean: ${file}`);
	}

	return {
		title: requiredString(data, 'title', file),
		description: requiredString(data, 'description', file),
		draft: data.draft ?? false,
	};
}
