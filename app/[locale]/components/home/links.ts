import {routing} from '@/i18n/routing';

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

const isUntranslated = (address: string) => (process.env.UNTRANSLATED_ARTICLES ?? '').split(' ').includes(address);

/** Path of an article or legal text: in the visitor's language when translated, otherwise in Portuguese. */
export function articlePath(locale: string, path: string): string {
  const address = localePath(locale, path);
  return isUntranslated(address) ? path : address;
}

/** Address of the current page in another language, or that language's home page when there is no translation. */
export function translatedPath(locale: string, pathname: string): string {
  const [, first, ...rest] = pathname.split('/');
  const hasPrefix = routing.locales.some(code => code === first);
  const path = hasPrefix ? rest.map(part => `/${part}`).join('') : pathname.replace(/\/$/, '');
  const address = localePath(locale, path);
  return isUntranslated(address) ? localePath(locale) : address;
}
