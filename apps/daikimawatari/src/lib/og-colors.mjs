// Colours of the OG title card (articles and slides use the same template).
// check-og-card-contrast.test.mjs imports this file, so a colour change is checked for contrast.
export const OG_COLORS = {
  background: '#f3f4f6',
  title: '#1b1b1b',
  siteName: '#444444',
  // The small description under the title (about 8:1 on the card grey).
  description: '#4a4a4a',
  // Used only over a front matter background image: light veil, so the dark text stays readable.
  overlay: 'rgba(243,244,246,0.8)',
};
