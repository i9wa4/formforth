const DEFAULT_TIMEOUT_MS = 2_000;
const USER_AGENT = 'formforth-workbench-link-cards/1.0';

const standaloneUrlPattern = /^https?:\/\/[^\s<>()]+$/u;

function textContent(node) {
	if (!node) {
		return '';
	}
	if (node.type === 'text') {
		return node.value;
	}
	if (Array.isArray(node.children)) {
		return node.children.map(textContent).join('');
	}
	return '';
}

export function standaloneParagraphUrl(node) {
	if (node?.type !== 'paragraph') {
		return undefined;
	}
	if (node.children?.length === 1 && node.children[0].type === 'link') {
		const [child] = node.children;
		const label = textContent(child).trim();
		if (standaloneUrlPattern.test(child.url) && (!label || label === child.url)) {
			return child.url;
		}
	}
	if (node.children?.length === 1 && node.children[0].type === 'text') {
		const value = node.children[0].value.trim();
		if (standaloneUrlPattern.test(value)) {
			return value;
		}
	}
	return undefined;
}

function escapeHtml(value) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

function originLabel(url) {
	try {
		return new URL(url).hostname.replace(/^www\./u, '');
	} catch {
		return url;
	}
}

function absolutizeUrl(url, baseUrl) {
	try {
		return new URL(url, baseUrl).href;
	} catch {
		return undefined;
	}
}

function firstMetaContent(html, names) {
	for (const name of names) {
		const pattern = new RegExp(`<meta\\s+[^>]*(?:property|name)=["']${name}["'][^>]*content=["']([^"']+)["'][^>]*>`, 'iu');
		const reversedPattern = new RegExp(`<meta\\s+[^>]*content=["']([^"']+)["'][^>]*(?:property|name)=["']${name}["'][^>]*>`, 'iu');
		const match = html.match(pattern) ?? html.match(reversedPattern);
		if (match?.[1]?.trim()) {
			return match[1].trim();
		}
	}
	return undefined;
}

function titleContent(html) {
	return html.match(/<title[^>]*>([\s\S]*?)<\/title>/iu)?.[1]?.replace(/\s+/gu, ' ').trim();
}

export function parseLinkMetadata(html, pageUrl) {
	const title = firstMetaContent(html, ['og:title', 'twitter:title']) ?? titleContent(html);
	const description = firstMetaContent(html, ['og:description', 'description', 'twitter:description']);
	const image = firstMetaContent(html, ['og:image', 'twitter:image']);
	return {
		title,
		description,
		image: image ? absolutizeUrl(image, pageUrl) : undefined,
	};
}

export async function fetchLinkMetadata(url, { fetcher = fetch, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), timeoutMs);
	try {
		const response = await fetcher(url, {
			headers: { accept: 'text/html,application/xhtml+xml', 'user-agent': USER_AGENT },
			signal: controller.signal,
		});
		if (!response.ok) {
			return {};
		}
		const contentType = response.headers.get('content-type') ?? '';
		if (contentType && !contentType.toLowerCase().includes('html')) {
			return {};
		}
		return parseLinkMetadata(await response.text(), url);
	} catch {
		return {};
	} finally {
		clearTimeout(timeout);
	}
}

export function renderLinkCard(url, metadata = {}) {
	const title = metadata.title?.trim() || url;
	const description = metadata.description?.trim();
	const image = metadata.image?.trim();
	const source = originLabel(url);
	const imageMarkup = image
		? `<span class="external-link-card__media"><img src="${escapeHtml(image)}" alt="" loading="lazy" decoding="async" /></span>`
		: '';
	const descriptionMarkup = description
		? `<span class="external-link-card__description">${escapeHtml(description)}</span>`
		: '';
	return `<a class="external-link-card" href="${escapeHtml(url)}" rel="noopener noreferrer">${imageMarkup}<span class="external-link-card__body"><span class="external-link-card__source">${escapeHtml(source)}</span><span class="external-link-card__title">${escapeHtml(title)}</span>${descriptionMarkup}<span class="external-link-card__url">${escapeHtml(url)}</span></span></a>`;
}

export function renderOrdinaryLink(url) {
	return `<p><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></p>`;
}

function hasLinkCardMetadata(metadata) {
	return Boolean(metadata.title?.trim() || metadata.description?.trim() || metadata.image?.trim());
}

async function transformNode(node, options) {
	if (!node || !Array.isArray(node.children)) {
		return;
	}
	for (let index = 0; index < node.children.length; index += 1) {
		const child = node.children[index];
		const url = standaloneParagraphUrl(child);
		if (url) {
			const metadata = await fetchLinkMetadata(url, options);
			node.children[index] = {
				type: 'html',
				value: hasLinkCardMetadata(metadata) ? renderLinkCard(url, metadata) : renderOrdinaryLink(url),
			};
			continue;
		}
		await transformNode(child, options);
	}
}

export default function linkCards(options = {}) {
	return function transformer() {
		return async function transform(tree) {
			await transformNode(tree, options);
		};
	};
}
