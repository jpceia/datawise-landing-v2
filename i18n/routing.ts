import {defineRouting} from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['pt', 'en', 'es'],
  defaultLocale: 'pt',
  localePrefix: 'as-needed',
  localeDetection: false,
  // The pages and the sitemap declare the languages (lib/seo.ts). The header would repeat them with the visited domain.
  alternateLinks: false
});
