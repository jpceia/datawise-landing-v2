import type {Metadata} from 'next';
import {routing} from '@/i18n/routing';
import ContactData from '@/lib/data/ContactData';

/**
 * Canonical site origin. Single source of truth — every absolute URL used for
 * SEO (canonical, hreflang, Open Graph) must derive from this constant to avoid
 * the www / non-www inconsistencies that fragment ranking signals.
 */
export const SITE_URL = 'https://www.datawise.pt';

/** Maps each app locale to its BCP-47 hreflang value. */
const HREFLANG_BY_LOCALE: Record<string, string> = {
  pt: 'pt-PT',
  en: 'en',
  es: 'es'
};

/**
 * Builds an absolute URL for a given locale and path.
 *
 * The routing uses `localePrefix: 'as-needed'`, so the default locale (pt) is
 * served without a prefix while other locales are prefixed (e.g. `/en/blog`).
 */
export function localizedUrl(locale: string, path = ''): string {
  const normalizedPath = path && !path.startsWith('/') ? `/${path}` : path;
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`;
  return `${SITE_URL}${prefix}${normalizedPath}`;
}

/** hreflang languages + x-default for a path, in the locales where the page exists. */
export function languageAlternates(path = '', locales: readonly string[] = routing.locales) {
  const languages: Record<string, string> = {};

  for (const locale of locales) {
    languages[HREFLANG_BY_LOCALE[locale] ?? locale] = localizedUrl(locale, path);
  }

  // x-default points search engines to the default-locale version.
  languages['x-default'] = localizedUrl(routing.defaultLocale, path);

  return languages;
}

/** Produces the `alternates` block (canonical + languages) for a page in the given locale. */
export function buildAlternates(currentLocale: string, path = '', locales?: readonly string[]) {
  return {
    canonical: localizedUrl(currentLocale, path),
    languages: languageAlternates(path, locales)
  };
}

const OG_IMAGE = {url: '/images/og-default.png', width: 1200, height: 630};

/** Metadata of every page except the articles, which have their own image and dates. */
export function pageMetadata({locale, path = '', title, description}: {
  locale: string;
  path?: string;
  title: string;
  description: string;
}): Metadata {
  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    // Next.js replaces this whole block of the root layout, so the site name is repeated.
    openGraph: {title, description, url: localizedUrl(locale, path), siteName: ContactData.general.companyName, images: [OG_IMAGE], type: 'website'},
    twitter: {card: 'summary_large_image', title, description, images: [OG_IMAGE.url]}
  };
}

/** Description for search results: the visible headline, without its markup, and the text under it. */
export function searchDescription(headline: string, lead: string): string {
  return `${headline.replace(/<[^>]+>/g, '')} ${lead}`;
}

/** Absolute URL of the brand logo used in structured data. */
const LOGO_URL = `${SITE_URL}/images/web-app-manifest-512x512.png`;

/**
 * Organization schema for the brand. Reused across the site (one node is enough;
 * search engines deduplicate by `@id`).
 */
export function organizationSchema(description?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: ContactData.general.companyName,
    // Other companies are called Datawise: the legal name, tax number and town tell them apart.
    legalName: ContactData.general.legalName,
    alternateName: ['DATAWISE Portugal', 'datawise.pt'],
    taxID: ContactData.general.nipc,
    vatID: `PT${ContactData.general.nipc}`,
    description,
    url: SITE_URL,
    logo: LOGO_URL,
    email: ContactData.general.email,
    telephone: ContactData.general.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: ContactData.general.addressLine1,
      addressLocality: 'Elvas',
      addressRegion: 'Portalegre',
      postalCode: '7350-100',
      addressCountry: 'PT'
    },
    areaServed: ['PT', 'ES'],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email: ContactData.general.email,
      telephone: ContactData.general.phone,
      availableLanguage: ['pt', 'en', 'es']
    },
    sameAs: [ContactData.social.facebook, ContactData.social.linkedin]
  };
}

/** FAQPage schema from question/answer pairs in plain text. */
export function faqSchema(items: {question: string; answer: string}[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({question, answer}) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {'@type': 'Answer', text: answer}
    }))
  };
}

const FAQ_HEADINGS = ['Perguntas frequentes', 'Frequently asked questions', 'Preguntas frecuentes'];

/** Removes Markdown links and emphasis, keeping the text. */
function plainText(markdown: string): string {
  return markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Questions of an article's FAQ section: the `###` headings under "## Perguntas frequentes"
 * (or its translation), each answered by the text up to the next heading.
 */
export function articleFaq(body: string): {question: string; answer: string}[] {
  const section = body.split(/^## /m).find(part => FAQ_HEADINGS.some(heading => part.startsWith(heading)));
  if (!section) return [];

  return section
    .split(/^### /m)
    .slice(1)
    .map(part => {
      const [question, ...rest] = part.split('\n');
      return {question: plainText(question), answer: plainText(rest.join('\n'))};
    })
    .filter(({question, answer}) => question && answer);
}

/** WebPage schema for pages that are not articles, such as the legal texts. */
export function webPageSchema(params: {locale: string; url: string; title: string; description?: string; updatedAt?: string}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': params.url,
    url: params.url,
    name: params.title,
    description: params.description,
    inLanguage: HREFLANG_BY_LOCALE[params.locale] ?? params.locale,
    dateModified: params.updatedAt,
    publisher: {'@id': `${SITE_URL}/#organization`}
  };
}

/** WebSite schema for the home page. */
export function websiteSchema(locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: ContactData.general.companyName,
    inLanguage: HREFLANG_BY_LOCALE[locale] ?? locale,
    publisher: {'@id': `${SITE_URL}/#organization`}
  };
}

/**
 * BlogPosting schema for an article. The organization is used as both author
 * and publisher.
 */
export function blogPostingSchema(params: {
  locale: string;
  url: string;
  title: string;
  description?: string;
  /** Site path of the image. */
  image?: string;
  publishedAt: string;
  updatedAt?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: {'@type': 'WebPage', '@id': params.url},
    headline: params.title,
    description: params.description,
    image: params.image ? [`${SITE_URL}${params.image}`] : undefined,
    datePublished: params.publishedAt,
    dateModified: params.updatedAt ?? params.publishedAt,
    inLanguage: HREFLANG_BY_LOCALE[params.locale] ?? params.locale,
    author: {'@id': `${SITE_URL}/#organization`},
    publisher: {'@id': `${SITE_URL}/#organization`}
  };
}

/** Service schema for one offering, with its page when it has one. */
export function serviceSchema(locale: string, service: {name: string; description: string; path?: string}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    url: service.path && localizedUrl(locale, service.path),
    provider: {'@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: ContactData.general.companyName, url: SITE_URL},
    areaServed: 'PT'
  };
}

/**
 * BreadcrumbList schema. `items` are ordered from root to current page; each
 * item's `path` is locale-resolved into an absolute URL.
 */
export function breadcrumbSchema(locale: string, items: {name: string; path: string}[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: localizedUrl(locale, item.path)
    }))
  };
}
