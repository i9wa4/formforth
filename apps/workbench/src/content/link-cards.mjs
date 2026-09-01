import { lookup } from 'node:dns/promises';
import { request as requestHttp } from 'node:http';
import { request as requestHttps } from 'node:https';
import { isIP } from 'node:net';
import { Readable } from 'node:stream';

const DEFAULT_TIMEOUT_MS = 2_000;
const DEFAULT_MAX_BYTES = 128 * 1024;
const DEFAULT_MAX_REDIRECTS = 3;
const DEFAULT_MAX_LINKS_PER_DOCUMENT = 20;
const USER_AGENT = 'formforth-workbench-link-cards/1.0';

const redirectStatuses = new Set([301, 302, 303, 307, 308]);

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
		const url = standaloneHttpUrl(child.url);
		if (url && (!label || label === child.url || label === url)) {
			return url;
		}
	}
	if (node.children?.length === 1 && node.children[0].type === 'text') {
		const value = node.children[0].value.trim();
		const url = standaloneHttpUrl(value);
		if (url) {
			return url;
		}
	}
	return undefined;
}

function standaloneHttpUrl(value) {
	try {
		const parsed = new URL(value);
		if (!['http:', 'https:'].includes(parsed.protocol)) {
			return undefined;
		}
		if (parsed.href === value || parsed.href === `${value}/`) {
			return parsed.href;
		}
		if (parsed.pathname === '/' && parsed.href === value.replace(parsed.origin, `${parsed.origin}/`)) {
			return parsed.href;
		}
		return undefined;
	} catch {
		return undefined;
	}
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

function isPrivateIpv4(address) {
	const [first, second, third, fourth] = address.split('.').map(Number);
	return (
		first === 0 ||
		first === 10 ||
		first === 127 ||
		first >= 224 ||
		(first === 100 && second >= 64 && second <= 127) ||
		(first === 172 && second >= 16 && second <= 31) ||
		(first === 169 && second === 254) ||
		(first === 192 && second === 168) ||
		(first === 192 && second === 0 && third === 0 && fourth !== 9 && fourth !== 10) ||
		(first === 192 && second === 0 && third === 2) ||
		(first === 192 && second === 88 && third === 99) ||
		(first === 198 && (second === 18 || second === 19)) ||
		(first === 198 && second === 51 && third === 100) ||
		(first === 203 && second === 0 && third === 113)
	);
}

function ipv4FromParts(firstPart, secondPart) {
	const first = Number.parseInt(firstPart, 16);
	const second = Number.parseInt(secondPart, 16);
	return [(first >> 8) & 0xff, first & 0xff, (second >> 8) & 0xff, second & 0xff].join('.');
}

function normalizeDottedIpv6(address) {
	const lowerAddress = address.toLowerCase();
	if (lowerAddress.includes('.')) {
		const lastColon = lowerAddress.lastIndexOf(':');
		const embeddedIpv4 = lastColon === -1 ? undefined : lowerAddress.slice(lastColon + 1);
		if (isIP(embeddedIpv4) !== 4) {
			return lowerAddress;
		}
		const octets = embeddedIpv4.split('.').map(Number);
		const ipv6Prefix = lowerAddress.slice(0, lastColon);
		const firstPart = ((octets[0] << 8) | octets[1]).toString(16);
		const secondPart = ((octets[2] << 8) | octets[3]).toString(16);
		return `${ipv6Prefix}:${firstPart}:${secondPart}`;
	}
	return lowerAddress;
}

function ipv4FromMappedIpv6(parts) {
	if (
		parts.length === 8 &&
		parts.slice(0, 5).every((part) => part === '0000') &&
		parts[5] === 'ffff'
	) {
		return ipv4FromParts(parts[6], parts[7]);
	}
	return undefined;
}

function ipv4FromTranslatedIpv6(parts) {
	if (
		parts.length === 8 &&
		parts.slice(0, 4).every((part) => part === '0000') &&
		parts[4] === 'ffff' &&
		parts[5] === '0000'
	) {
		return ipv4FromParts(parts[6], parts[7]);
	}
	return undefined;
}

function ipv4FromCompatibleIpv6(parts) {
	if (parts.length === 8 && parts.slice(0, 6).every((part) => part === '0000')) {
		return ipv4FromParts(parts[6], parts[7]);
	}
	return undefined;
}

function ipv4FromNat64WellKnownIpv6(parts) {
	if (
		parts.length === 8 &&
		parts[0] === '0064' &&
		parts[1] === 'ff9b' &&
		parts.slice(2, 6).every((part) => part === '0000')
	) {
		return ipv4FromParts(parts[6], parts[7]);
	}
	return undefined;
}

function ipv4From6to4Ipv6(parts) {
	if (parts.length === 8 && parts[0] === '2002') {
		return ipv4FromParts(parts[1], parts[2]);
	}
	return undefined;
}

function expandIpv6(address) {
	const [head = '', tail = ''] = normalizeDottedIpv6(address).split('::');
	const headParts = head ? head.split(':') : [];
	const tailParts = tail ? tail.split(':') : [];
	const missing = 8 - headParts.length - tailParts.length;
	return [...headParts, ...Array(Math.max(missing, 0)).fill('0'), ...tailParts].map((part) => part.padStart(4, '0'));
}

function isPrivateIpv6(address) {
	const parts = expandIpv6(address);
	for (const embeddedIpv4 of [
		ipv4FromMappedIpv6(parts),
		ipv4FromTranslatedIpv6(parts),
		ipv4FromCompatibleIpv6(parts),
		ipv4FromNat64WellKnownIpv6(parts),
		ipv4From6to4Ipv6(parts),
	]) {
		if (embeddedIpv4) {
			return isPrivateIpv4(embeddedIpv4);
		}
	}
	const first = Number.parseInt(parts[0] ?? '0', 16);
	const second = Number.parseInt(parts[1] ?? '0', 16);
	return (
		address === '::' ||
		address === '::1' ||
		(first & 0xfe00) === 0xfc00 ||
		(first & 0xffc0) === 0xfe80 ||
		(first & 0xff00) === 0xff00 ||
		(first === 0x0064 && (second & 0xffc0) === 0xff80) ||
		(first === 0x2001 && second === 0x0db8) ||
		(first === 0x2001 && second < 0x0200)
	);
}

export function isPublicIp(address) {
	const family = isIP(address);
	if (family === 4) {
		return !isPrivateIpv4(address);
	}
	if (family === 6) {
		return !isPrivateIpv6(address);
	}
	return false;
}

async function defaultResolver(hostname) {
	return lookup(hostname, { all: true, verbatim: true });
}

async function resolvePublicUrlAddresses(url, { resolver = defaultResolver } = {}) {
	let parsed;
	try {
		parsed = new URL(url);
	} catch {
		return undefined;
	}
	if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
		return undefined;
	}
	const hostname = parsed.hostname.replace(/^\[(.*)\]$/u, '$1');
	if (isIP(hostname)) {
		return isPublicIp(hostname) ? [{ address: hostname, family: isIP(hostname) }] : undefined;
	}
	let resolved;
	try {
		resolved = await resolver(hostname);
	} catch {
		return undefined;
	}
	if (!Array.isArray(resolved) || resolved.length === 0) {
		return undefined;
	}
	const addresses = resolved.map((entry) => ({
		address: entry.address ?? entry,
		family: entry.family ?? isIP(entry.address ?? entry),
	}));
	return addresses.every((entry) => isPublicIp(entry.address)) ? addresses : undefined;
}

export async function validatePublicUrl(url, { resolver = defaultResolver } = {}) {
	return Boolean(await resolvePublicUrlAddresses(url, { resolver }));
}

async function validatePublicUrlAfterRedirects(
	url,
	{
		fetcher = fetchWithValidatedAddresses,
		resolver = defaultResolver,
		maxRedirects = DEFAULT_MAX_REDIRECTS,
		signal,
	} = {},
) {
	let currentUrl = url;
	let currentAddresses = await resolvePublicUrlAddresses(currentUrl, { resolver });
	if (!currentAddresses) {
		return false;
	}
	try {
		for (let redirects = 0; redirects <= maxRedirects; redirects += 1) {
			const response = await fetcher(currentUrl, {
				headers: { accept: 'image/*,*/*;q=0.8', 'user-agent': USER_AGENT },
				method: 'GET',
				redirect: 'manual',
				signal,
			}, { addresses: currentAddresses });
			await response.body?.cancel?.();
			if (!redirectStatuses.has(response.status)) {
				return response.ok;
			}
			const location = response.headers.get('location');
			if (!location || redirects === maxRedirects) {
				return false;
			}
			const nextUrl = absolutizeUrl(location, currentUrl);
			const nextAddresses = nextUrl ? await resolvePublicUrlAddresses(nextUrl, { resolver }) : undefined;
			if (!nextUrl || !nextAddresses) {
				return false;
			}
			currentUrl = nextUrl;
			currentAddresses = nextAddresses;
		}
		return false;
	} catch {
		return false;
	}
}

function fetchWithValidatedAddresses(url, init, { addresses }) {
	const parsed = new URL(url);
	const request = parsed.protocol === 'http:' ? requestHttp : requestHttps;
	let addressIndex = 0;
	const lookupAddress = (_hostname, options, callback) => {
		const all = typeof options === 'object' && options?.all;
		if (all) {
			callback(null, addresses);
			return;
		}
		const address = addresses[addressIndex % addresses.length];
		addressIndex += 1;
		callback(null, address.address, address.family);
	};
	return new Promise((resolveResponse, reject) => {
		const requestOptions = {
			headers: init.headers,
			lookup: lookupAddress,
			method: init.method ?? 'GET',
			signal: init.signal,
		};
		const outbound = request(url, requestOptions, (incoming) => {
			resolveResponse(
				new Response(Readable.toWeb(incoming), {
					headers: incoming.headers,
					status: incoming.statusCode,
					statusText: incoming.statusMessage,
				}),
			);
		});
		outbound.on('error', reject);
		outbound.end();
	});
}

async function readTextWithLimit(response, maxBytes) {
	const reader = response.body?.getReader?.();
	if (!reader) {
		const text = await response.text();
		return new TextEncoder().encode(text).byteLength <= maxBytes ? text : undefined;
	}
	const chunks = [];
	let receivedBytes = 0;
	while (true) {
		const { done, value } = await reader.read();
		if (done) {
			break;
		}
		receivedBytes += value.byteLength;
		if (receivedBytes > maxBytes) {
			await reader.cancel();
			return undefined;
		}
		chunks.push(value);
	}
	return new TextDecoder().decode(Buffer.concat(chunks));
}

function fixtureMetadataFromEnvironment(url) {
	if (!process.env.WORKBENCH_LINK_CARD_FIXTURES) {
		return undefined;
	}
	try {
		return JSON.parse(process.env.WORKBENCH_LINK_CARD_FIXTURES)[url];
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

export async function fetchLinkMetadata(
	url,
	{
		fetcher = fetchWithValidatedAddresses,
		resolver = defaultResolver,
		timeoutMs = DEFAULT_TIMEOUT_MS,
		maxBytes = DEFAULT_MAX_BYTES,
		maxRedirects = DEFAULT_MAX_REDIRECTS,
		fixtureMetadata = fixtureMetadataFromEnvironment,
	} = {},
) {
	const fixture = fixtureMetadata(url);
	if (fixture) {
		return fixture;
	}
	let currentAddresses = await resolvePublicUrlAddresses(url, { resolver });
	if (!currentAddresses) {
		return {};
	}
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), timeoutMs);
	try {
		let currentUrl = url;
		let response;
		for (let redirects = 0; redirects <= maxRedirects; redirects += 1) {
			response = await fetcher(currentUrl, {
				headers: { accept: 'text/html,application/xhtml+xml', 'user-agent': USER_AGENT },
				redirect: 'manual',
				signal: controller.signal,
			}, { addresses: currentAddresses });
			if (!redirectStatuses.has(response.status)) {
				break;
			}
			const location = response.headers.get('location');
			if (!location || redirects === maxRedirects) {
				return {};
			}
			const nextUrl = absolutizeUrl(location, currentUrl);
			const nextAddresses = nextUrl ? await resolvePublicUrlAddresses(nextUrl, { resolver }) : undefined;
			if (!nextUrl || !nextAddresses) {
				return {};
			}
			currentUrl = nextUrl;
			currentAddresses = nextAddresses;
		}
		if (!response.ok) {
			return {};
		}
		const contentType = response.headers.get('content-type') ?? '';
		if (contentType && !contentType.toLowerCase().includes('html')) {
			return {};
		}
		const html = await readTextWithLimit(response, maxBytes);
		if (html === undefined) {
			return {};
		}
		const metadata = parseLinkMetadata(html, response.url || currentUrl);
		if (metadata.image) {
			// Without a controlled proxy or stored local copy, the browser would
			// perform a fresh, unconstrained image GET at render time.
			await validatePublicUrlAfterRedirects(metadata.image, {
				fetcher,
				maxRedirects,
				resolver,
				signal: controller.signal,
			});
			metadata.image = undefined;
		}
		return metadata;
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
	const budget = options.budget ?? { links: 0 };
	const maxLinksPerDocument = options.maxLinksPerDocument ?? DEFAULT_MAX_LINKS_PER_DOCUMENT;
	for (let index = 0; index < node.children.length; index += 1) {
		const child = node.children[index];
		const url = standaloneParagraphUrl(child);
		if (url) {
			budget.links += 1;
			const metadata = budget.links <= maxLinksPerDocument ? await fetchLinkMetadata(url, options) : {};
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
			await transformNode(tree, { ...options, budget: { links: 0 } });
		};
	};
}
