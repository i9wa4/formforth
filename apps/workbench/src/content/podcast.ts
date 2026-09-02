import { getCollection, type CollectionEntry } from 'astro:content';

export const podcastTitle = 'Workbench Podcast';
export const podcastDescription = 'Audio notes and experiments from the Workbench.';
export const podcastLanguage = 'en';
export const podcastAuthor = 'Workbench';
export const podcastCategory = 'Technology';
export const podcastOwnerEmail = 'podcast@formforth.com';
export const podcastArtworkPath = '/podcast/artwork.png';
export const podcastFeedPath = '/podcast/feed.xml';

const podcastIdPattern = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type PodcastEpisode = CollectionEntry<'podcast'>;

export function validatePodcastId(id: string) {
	if (id.includes('/')) {
		throw new Error(
			`Nested podcast episode sources are not supported: "${id}". Move the file directly under src/content/podcast/.`,
		);
	}

	if (!podcastIdPattern.test(id)) {
		throw new Error(
			`Invalid podcast episode ID "${id}". Use YYYY-MM-DD-lowercase-ascii-slug with no nested path.`,
		);
	}

	return id;
}

export async function getPublishedPodcastEpisodes() {
	const episodes = await getCollection('podcast', ({ data }) => import.meta.env.DEV || !data.draft);

	return episodes
		.map((episode) => ({ ...episode, id: validatePodcastId(episode.id) }))
		.sort((left, right) => right.data.pubDate.getTime() - left.data.pubDate.getTime());
}

export function podcastEpisodePath(id: string) {
	return `/podcast/${validatePodcastId(id)}/`;
}

export function formatPodcastDate(date: Date) {
	return date.toISOString().slice(0, 'YYYY-MM-DD'.length);
}

