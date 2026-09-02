import { Resvg } from '@resvg/resvg-js';
import { podcastTitle } from '../../content/podcast';

export const prerender = true;

const artworkSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1400" viewBox="0 0 1400 1400">
	<rect width="1400" height="1400" fill="#faf8f2"/>
	<circle cx="1110" cy="330" r="170" fill="#d96c47"/>
	<rect x="180" y="210" width="1040" height="980" rx="32" fill="#1e2a28"/>
	<path d="M340 760c115-150 230-150 345 0s230 150 345 0" fill="none" stroke="#faf8f2" stroke-width="56" stroke-linecap="round"/>
	<path d="M340 880c115-150 230-150 345 0s230 150 345 0" fill="none" stroke="#cad1c8" stroke-width="40" stroke-linecap="round"/>
	<text x="700" y="565" text-anchor="middle" fill="#faf8f2" font-family="Georgia, serif" font-size="132" font-weight="700">Workbench</text>
	<text x="700" y="1045" text-anchor="middle" fill="#faf8f2" font-family="system-ui, sans-serif" font-size="96" font-weight="700">Podcast</text>
</svg>`;

export async function GET() {
	const image = new Resvg(artworkSvg, {
		fitTo: {
			mode: 'width',
			value: 1400,
		},
		font: {
			loadSystemFonts: true,
		},
	}).render();

	return new Response(image.asPng(), {
		headers: {
			'Content-Disposition': `inline; filename="${podcastTitle.toLowerCase().replaceAll(' ', '-')}.png"`,
			'Content-Type': 'image/png',
		},
	});
}
