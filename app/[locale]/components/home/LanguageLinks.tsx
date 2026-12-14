'use client';

import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useLocale, useTranslations} from 'next-intl';
import {routing} from '@/i18n/routing';
import {cx} from './cx';
import {translatedPath} from './links';

/** Each language is named in itself, so that its speakers recognise it. */
const LANGUAGES: Record<string, string> = {pt: 'Português', en: 'English', es: 'Español'};

interface LanguageLinksProps {
  /** Class of the place it sits in. */
  look: string;
  /** Full names instead of codes. */
  names?: boolean;
  onSelect?: () => void;
}

/** Links to the current page in each language. */
export default function LanguageLinks({look, names, onSelect}: LanguageLinksProps) {
  const t = useTranslations('Home.nav');
  const current = useLocale();
  const pathname = usePathname() || '/';

  return (
    <nav className={cx(`languages ${look}`)} aria-label={t('language')}>
      {routing.locales.map(locale => (
        <Link
          key={locale}
          href={translatedPath(locale, pathname)}
          hrefLang={locale}
          lang={locale}
          aria-label={LANGUAGES[locale]}
          aria-current={locale === current ? 'true' : undefined}
          onClick={onSelect}
        >
          {names ? LANGUAGES[locale] : locale.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
