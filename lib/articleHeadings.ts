interface TextBlock {
  _key: string;
  _type: string;
  style?: string;
  children?: {text?: string}[];
}

export interface ArticleHeading {
  key: string;
  id: string;
  text: string;
}

function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Headings for the table of contents: `h2`, or `h3` in articles written without `h2`. */
export function articleHeadings(body: TextBlock[]): ArticleHeading[] {
  const ofStyle = (style: string) => body.filter(block => block._type === 'block' && block.style === style);
  const main = ofStyle('h2');
  const used: Record<string, number> = {};

  return (main.length > 0 ? main : ofStyle('h3'))
    .map(block => ({block, text: (block.children ?? []).map(child => child.text ?? '').join('').trim()}))
    .filter(({text}) => text)
    .map(({block, text}) => {
      const slug = slugify(text);
      used[slug] = (used[slug] ?? 0) + 1;
      return {key: block._key, id: used[slug] > 1 ? `${slug}-${used[slug]}` : slug, text};
    });
}
