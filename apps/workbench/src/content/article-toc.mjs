/**
 * Build an accessible heading tree for article navigation.
 *
 * A skipped level attaches to the nearest preceding shallower heading. For
 * example, an H4 after an H2 becomes that H2's child; a first H3 is a root.
 */
export function buildArticleToc(headings) {
	const items = [];
	const ancestors = [];

	for (const heading of headings) {
		const text = heading.text?.trim();
		const slug = heading.slug?.trim();

		if (!text || !slug || heading.depth < 2 || heading.depth > 4) {
			continue;
		}

		const item = { depth: heading.depth, slug, text, children: [] };

		while (ancestors.length > 0 && ancestors.at(-1).depth >= item.depth) {
			ancestors.pop();
		}

		const parent = ancestors.at(-1);
		(parent?.children ?? items).push(item);
		ancestors.push(item);
	}

	return items;
}
