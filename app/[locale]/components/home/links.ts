import {routing} from '@/i18n/routing';

/** Address of the new landing page. Becomes '' when it replaces the current home. */
export const HOME_PATH = '/nova-home';

export const OS_PATH = '/datawise-os';

export const modulePath = (id: string) => `${OS_PATH}/${id}`;

export const sectorPath = (slug: string) => `/setores/${slug}`;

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

/** Path of an article or legal text: in the visitor's language when translated, otherwise in Portuguese. */
export function articlePath(locale: string, path: string): string {
  const translated = (process.env.TRANSLATED_ARTICLES ?? '').split(' ');
  return translated.includes(`/${locale}${path}`) ? localePath(locale, path) : path;
}
