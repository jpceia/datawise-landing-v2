const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

/** Retired campaign pages and the page that now covers each subject. */
const RETIRED_PAGES = {
  '/automacao-financeira': '/datawise-os/financeiro',
  '/landing-cvs': '/datawise-os/recrutamento',
  '/landing-emails': '/workflow-automation',
  '/landing-lex': '/datawise-os/assistentes',
};

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
  },
  async redirects() {
    return Object.entries(RETIRED_PAGES).flatMap(([source, destination]) => [
      {source, destination, permanent: false},
      {source: `/:locale(en|es)${source}`, destination: `/:locale${destination}`, permanent: false},
    ]);
  },
  env: {
    SITE_URL: 'https://www.datawise.pt',
  },
};

module.exports = withNextIntl(nextConfig);
