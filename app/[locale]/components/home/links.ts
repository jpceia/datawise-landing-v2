import {routing} from '@/i18n/routing';

/** Service pages, in the order of `Home.problems.items`. */
export const SERVICE_PATHS = [
  '/workflow-automation',
  '/document-classification',
  '/information-normalization',
  '/predictive-models',
  '/operational-optimization',
  '/competitive-intelligence'
];

/** Site path for a locale: the default locale has no prefix. */
export function localePath(locale: string, path = ''): string {
  return locale === routing.defaultLocale ? path || '/' : `/${locale}${path}`;
}
