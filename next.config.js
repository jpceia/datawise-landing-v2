const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin('./i18n/request.ts');
const {listArticleFiles} = require('./lib/articleFiles');

/** Retired campaign pages and the page that now covers each subject. */
const RETIRED_PAGES = {
  '/automacao-financeira': '/datawise-os/financeiro',
  '/landing-cvs': '/datawise-os/recrutamento',
  '/landing-emails': '/workflow-automation',
  '/landing-lex': '/datawise-os/assistentes',
};

/** Earlier addresses of the legal texts. */
const RENAMED_PAGES = {
  '/privacy': '/privacy-policy',
  '/termsofuse': '/terms-of-use',
};

const TRANSLATIONS = ['en', 'es'];

/**
 * Articles lived under `/blog/` until 2026. A language without its own text goes to the Portuguese article;
 * that one is temporary, because the translation can be written later.
 */
function articleRedirects() {
  return listArticleFiles().flatMap(({slug, locales}) => [
    {source: `/blog/${slug}`, destination: `/${slug}`, permanent: true},
    ...TRANSLATIONS.flatMap(locale => {
      const translated = locales.includes(locale);
      const destination = translated ? `/${locale}/${slug}` : `/${slug}`;
      return [
        {source: `/${locale}/blog/${slug}`, destination, permanent: translated},
        ...(translated ? [] : [{source: `/${locale}/${slug}`, destination, permanent: false}]),
      ];
    }),
  ]);
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep a single `env`: a second one would silently replace this one.
  env: {
    SITE_URL: 'https://www.datawise.pt',
    // Addresses articles would have in the languages they are not written in, for `links.ts`
    // (client components cannot read the files).
    UNTRANSLATED_ARTICLES: listArticleFiles()
      .flatMap(({slug, locales}) => TRANSLATIONS.filter(locale => !locales.includes(locale)).map(locale => `/${locale}/${slug}`))
      .join(' '),
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      // One domain only: without this, search engines index both as separate sites.
      {
        source: '/:path*',
        has: [{type: 'host', value: 'datawise.pt'}],
        destination: 'https://www.datawise.pt/:path*',
        permanent: true,
      },
      ...articleRedirects(),
      // Preview address of the current home page.
      {source: '/nova-home', destination: '/', permanent: true},
      {source: '/:locale(en|es)/nova-home', destination: '/:locale', permanent: true},
      ...Object.entries(RENAMED_PAGES).map(([source, destination]) => ({source, destination, permanent: true})),
      ...Object.entries(RETIRED_PAGES).flatMap(([source, destination]) => [
        {source, destination, permanent: false},
        {source: `/:locale(en|es)${source}`, destination: `/:locale${destination}`, permanent: false},
      ]),
    ];
  },
};

module.exports = withNextIntl(nextConfig);
