import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import {ARTICLES_DIR, SOURCE_LOCALE, listArticleFiles} from './articleFiles';

/** Categories in Portuguese; `Blog.categories` in the messages translates them. */
const CATEGORIES = ['Serviços', 'Setores', 'Casos de Sucesso', 'Legal'];

const CHARACTERS_PER_MINUTE = 500;

export interface ArticleSummary {
  slug: string;
  /** Language of the text, which can differ from the language of the page that lists it. */
  locale: string;
  title: string;
  subtitle?: string;
  description: string;
  category: string;
  publishedAt: string;
  updatedAt?: string;
  cover: string;
  tags: string[];
  readingTime: number;
}

export interface Article extends ArticleSummary {
  /** Markdown, without the header. */
  body: string;
}

/** Reads one file. A wrong header stops the build instead of reaching the site. */
function readArticle(slug: string, locale: string): Article {
  const file = path.join(ARTICLES_DIR, slug, `${locale}.md`);
  const {data, content} = matter(fs.readFileSync(file, 'utf8'));

  const fail = (problem: string): never => {
    throw new Error(`content/blog/${slug}/${locale}.md: ${problem}`);
  };
  const text = (key: string): string => {
    const value = data[key];
    return typeof value === 'string' && value.trim() ? value : fail(`"${key}" is missing`);
  };
  const date = (key: string): string => {
    const value = new Date(data[key]);
    return data[key] && !isNaN(value.getTime()) ? value.toISOString() : fail(`"${key}" is not a date`);
  };

  const category = text('category');
  if (!CATEGORIES.includes(category)) fail(`"${category}" is not one of: ${CATEGORIES.join(', ')}`);

  const cover = text('cover');
  if (!fs.existsSync(path.join(process.cwd(), 'public', cover))) fail(`cover ${cover} does not exist in public/`);

  return {
    slug,
    locale,
    title: text('title'),
    subtitle: data.subtitle,
    description: text('description'),
    category,
    publishedAt: date('publishedAt'),
    updatedAt: data.updatedAt ? date('updatedAt') : undefined,
    cover,
    tags: data.tags ?? [],
    readingTime: Math.max(1, Math.round(content.length / CHARACTERS_PER_MINUTE)),
    body: content
  };
}

/** Every article once, newest first, in the given language or in Portuguese when it has no translation. */
export function getArticles(locale: string, {legal = false} = {}): ArticleSummary[] {
  return listArticleFiles()
    .map(({slug, locales}) => {
      const {body, ...summary} = readArticle(slug, locales.includes(locale) ? locale : SOURCE_LOCALE);
      return summary;
    })
    .filter(({category}) => legal || category !== 'Legal')
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** The article in exactly that language, or null. */
export function getArticle(slug: string, locale: string): Article | null {
  return getArticleLocales(slug).includes(locale) ? readArticle(slug, locale) : null;
}

/** Languages an article is written in. Empty when there is no such article. */
export function getArticleLocales(slug: string): string[] {
  return listArticleFiles().find(article => article.slug === slug)?.locales ?? [];
}
