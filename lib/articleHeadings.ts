export interface ArticleHeading {
  /** Line of the heading in the Markdown body, counted from 1. */
  line: number;
  id: string;
  text: string;
}

function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Text of a heading without links, emphasis or escapes. */
function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(^|[^\\])[*`]+/g, '$1')
    .replace(/\\(.)/g, '$1')
    .trim();
}

/** Headings for the table of contents: `##`, or `###` in articles written without `##`. */
export function articleHeadings(body: string): ArticleHeading[] {
  let inCode = false;
  const all = body.split(/\r?\n/).flatMap((content, i) => {
    if (content.startsWith('```')) inCode = !inCode;
    const match = inCode ? null : content.match(/^(#{2,3})\s+(.+)$/);
    return match ? [{line: i + 1, level: match[1].length, text: plainText(match[2])}] : [];
  });
  const main = all.filter(({level}) => level === 2);
  const used: Record<string, number> = {};

  return (main.length > 0 ? main : all).map(({line, text}) => {
    const slug = slugify(text);
    used[slug] = (used[slug] ?? 0) + 1;
    return {line, id: used[slug] > 1 ? `${slug}-${used[slug]}` : slug, text};
  });
}
