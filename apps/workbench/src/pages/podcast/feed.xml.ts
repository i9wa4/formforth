import {
	getPublishedPodcastEpisodes,
	podcastArtworkPath,
	podcastAuthor,
	podcastCategory,
	podcastDescription,
	podcastEpisodePath,
	podcastFeedPath,
	podcastLanguage,
	podcastOwnerEmail,
	podcastTitle,
} from '../../content/podcast';

export const prerender = true;

function escapeXml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

function absoluteUrl(pathOrUrl: string, site: URL) {
	return new URL(pathOrUrl, site).toString();
}

export async function GET({ site }: { site: URL }) {
	const episodes = await getPublishedPodcastEpisodes();
	const channelUrl = absoluteUrl('/podcast/', site);
	const feedUrl = absoluteUrl(podcastFeedPath, site);
	const artworkUrl = absoluteUrl(podcastArtworkPath, site);
	const latestPubDate = episodes[0]?.data.pubDate ?? new Date('2026-08-30T09:00:00.000Z');

	const items = episodes
		.map((episode) => {
			const episodeUrl = absoluteUrl(podcastEpisodePath(episode.id), site);
			const guid = episode.data.guid ?? episodeUrl;

			return `
		<item>
			<title>${escapeXml(episode.data.title)}</title>
			<description>${escapeXml(episode.data.description)}</description>
			<itunes:summary>${escapeXml(episode.data.description)}</itunes:summary>
			<link>${escapeXml(episodeUrl)}</link>
			<guid isPermaLink="${guid === episodeUrl ? 'true' : 'false'}">${escapeXml(guid)}</guid>
			<pubDate>${episode.data.pubDate.toUTCString()}</pubDate>
			<enclosure url="${escapeXml(episode.data.audio.url)}" length="${episode.data.audio.bytes}" type="${escapeXml(episode.data.audio.mimeType)}" />
			<itunes:duration>${escapeXml(episode.data.duration)}</itunes:duration>
			<itunes:explicit>false</itunes:explicit>
		</item>`;
		})
		.join('');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">
	<channel>
		<title>${escapeXml(podcastTitle)}</title>
		<description>${escapeXml(podcastDescription)}</description>
		<link>${escapeXml(channelUrl)}</link>
		<language>${escapeXml(podcastLanguage)}</language>
		<lastBuildDate>${latestPubDate.toUTCString()}</lastBuildDate>
		<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
		<image>
			<url>${escapeXml(artworkUrl)}</url>
			<title>${escapeXml(podcastTitle)}</title>
			<link>${escapeXml(channelUrl)}</link>
		</image>
		<itunes:image href="${escapeXml(artworkUrl)}" />
		<itunes:author>${escapeXml(podcastAuthor)}</itunes:author>
		<itunes:owner>
			<itunes:name>${escapeXml(podcastAuthor)}</itunes:name>
			<itunes:email>${escapeXml(podcastOwnerEmail)}</itunes:email>
		</itunes:owner>
		<itunes:category text="${escapeXml(podcastCategory)}" />
		<itunes:type>episodic</itunes:type>
		<itunes:explicit>false</itunes:explicit>${items}
	</channel>
</rss>
`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
		},
	});
}
