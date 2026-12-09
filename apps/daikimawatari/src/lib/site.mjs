// The one loader of src/site.yaml. Plain JavaScript on purpose: the Astro pages and the node scripts both import it.
// The file is found from the working directory (the app root, where the build and the scripts run, like og-version.mjs);
// when a script runs in another folder (a test fixture), from this file's own place.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as yaml from 'js-yaml';
import { icons } from './icons.mjs';

const LANGS = ['ja', 'en'];
const cache = new Map();

const requireString = (value, where) => {
	if (typeof value !== 'string' || value.trim() === '') throw new Error(`src/site.yaml: ${where} must be a non-empty string`);
	return value;
};

// Validates the shape, so a typo fails the build with a message that names the key.
export const parseSite = (text) => {
	const data = yaml.load(text);
	if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('src/site.yaml: the top level must be a mapping');
	requireString(data.name, 'name');
	if (!/^https:\/\/[^/]+$/.test(requireString(data.origin, 'origin'))) throw new Error('src/site.yaml: origin must be https://<host> with no trailing slash');
	requireString(data.description, 'description');
	if (!Number.isInteger(data.latestCount) || data.latestCount < 1) throw new Error('src/site.yaml: latestCount must be a whole number of at least 1');
	if (!Array.isArray(data.links) || data.links.length === 0) throw new Error('src/site.yaml: links must be a non-empty list');
	for (const [i, link] of data.links.entries()) for (const key of ['id', 'label', 'url']) requireString(link?.[key], `links[${i}].${key}`);
	for (const [i, link] of data.links.entries()) {
		if ((link.icon === undefined) === (link.image === undefined)) throw new Error(`src/site.yaml: links[${i}] needs exactly one of icon and image`);
		if (link.icon !== undefined && !(link.icon in icons)) throw new Error(`src/site.yaml: links[${i}].icon must be one of ${Object.keys(icons).join(', ')}`);
		if (link.image !== undefined) {
			for (const key of ['light', 'dark']) if (!/^\/[^/\s]\S*\.png$/.test(requireString(link.image[key], `links[${i}].image.${key}`))) throw new Error(`src/site.yaml: links[${i}].image.${key} must be a site path to a .png file`);
			for (const key of ['width', 'height']) if (!Number.isInteger(link.image[key]) || link.image[key] < 1) throw new Error(`src/site.yaml: links[${i}].image.${key} must be a whole number of pixels`);
		}
	}
	requireString(data.profile?.rss?.label, 'profile.rss.label');
	if (!(requireString(data.profile?.rss?.icon, 'profile.rss.icon') in icons)) throw new Error(`src/site.yaml: profile.rss.icon must be one of ${Object.keys(icons).join(', ')}`);
	for (const key of ['articles', 'slides', 'tags']) requireString(data.descriptions?.[key], `descriptions.${key}`);
	if (!requireString(data.descriptions?.tag, 'descriptions.tag').includes('{tag}')) throw new Error('src/site.yaml: descriptions.tag must contain {tag}');
	for (const lang of LANGS) {
		requireString(data.language?.[lang]?.short, `language.${lang}.short`);
		requireString(data.language?.[lang]?.name, `language.${lang}.name`);
		const ui = data.ui?.[lang];
		for (const section of ['articles', 'slides', 'tags']) {
			requireString(ui?.sections?.[section]?.title, `ui.${lang}.sections.${section}.title`);
		}
		requireString(ui?.empty, `ui.${lang}.empty`);
		if (!Array.isArray(ui?.nav) || ui.nav.length === 0) throw new Error(`src/site.yaml: ui.${lang}.nav must be a non-empty list`);
		for (const [i, item] of ui.nav.entries()) { requireString(item?.label, `ui.${lang}.nav[${i}].label`); requireString(item?.path, `ui.${lang}.nav[${i}].path`); }
	}
	if (!Array.isArray(data.feeds?.feedTags) || data.feeds.feedTags.some((tag) => typeof tag !== 'string' || tag === '')) throw new Error('src/site.yaml: feeds.feedTags must be a list of tag names');
	return data;
};

const siteFile = (root) => {
	const here = join(root, 'src', 'site.yaml');
	return existsSync(here) ? here : fileURLToPath(new URL('../site.yaml', import.meta.url));
};

export const loadSite = (root = process.cwd()) => {
	if (!cache.has(root)) cache.set(root, parseSite(readFileSync(siteFile(root), 'utf8')));
	return cache.get(root);
};

export const site = loadSite();

// The English description of a tag page (the one template in descriptions.tag).
export const tagDescription = (tag) => site.descriptions.tag.replace('{tag}', tag);
