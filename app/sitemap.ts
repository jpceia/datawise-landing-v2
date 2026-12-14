import type {MetadataRoute} from 'next';
import {routing} from '@/i18n/routing';
import {getArticleLocales, getArticles} from '@/lib/articles';
import {MODULE_IDS} from '@/lib/data/datawiseOs';
import {SECTORS} from '@/lib/data/sectors';
import {languageAlternates, localizedUrl} from '@/lib/seo';

interface SitemapEntry {
  path: string;
  /** Locales the page exists in. */
  locales?: readonly string[];
  /** Only when known: a date that always says "now" teaches search engines to ignore it. */
  lastModified?: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: SitemapEntry[] = [
    {path: '', changeFrequency: 'weekly', priority: 1.0},
    {path: '/blog', changeFrequency: 'weekly', priority: 0.9},
    ...['/datawise-os', ...MODULE_IDS.map(id => `/datawise-os/${id}`), ...SECTORS.map(({slug}) => `/setores/${slug}`)].map(path => ({
      path,
      changeFrequency: 'monthly' as const,
      priority: 0.8
    })),
    ...getArticles(routing.defaultLocale, {legal: true}).map(article => ({
      path: `/${article.slug}`,
      locales: getArticleLocales(article.slug),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      lastModified: article.updatedAt ?? article.publishedAt
    }))
  ];

  // One entry per (entry, locale), each carrying full hreflang alternates.
  return entries.flatMap(({path, locales = routing.locales, ...entry}) =>
    locales.map(locale => ({
      ...entry,
      url: localizedUrl(locale, path),
      alternates: {languages: languageAlternates(path, locales)}
    }))
  );
}
