// The words of the pages that are not content (tops, lists), per language. Titles and labels follow the page language.
export const LANGS = ['ja', 'en'];

export const sectionText = {
  ja: {
    articles: { title: '記事一覧', description: 'Daiki Mawatari の記事の一覧です。' },
    slides: { title: 'スライド一覧', description: 'Daiki Mawatari のスライドの一覧です。' },
    empty: '準備中です。',
  },
  en: {
    articles: { title: 'Articles', description: 'Articles by Daiki Mawatari.' },
    slides: { title: 'Slides', description: 'Slides by Daiki Mawatari.' },
    empty: 'Coming soon.',
  },
};

// The section name on a row of a tag page (articles and slides are listed together).
export const rowLabel = { ja: { articles: '記事', slides: 'スライド' }, en: { articles: 'Article', slides: 'Slide' } };

// The links on a language top, in order: label and path.
export const topNav = {
  ja: [['職務経歴書', '/ja/resume/'], ['記事', '/ja/articles/'], ['スライド', '/ja/slides/']],
  en: [['Resume', '/en/resume/'], ['Articles', '/en/articles/'], ['Slides', '/en/slides/']],
};
