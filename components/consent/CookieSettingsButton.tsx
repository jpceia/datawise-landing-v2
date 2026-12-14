'use client';

import {useTranslations} from 'next-intl';
import {showPreferences} from 'vanilla-cookieconsent';

/** Reopens the cookie choices, so that changing one's mind is as easy as answering. */
export default function CookieSettingsButton({className}: {className?: string}) {
  const t = useTranslations('Cookies');

  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => showPreferences()}>
      {t('settings')}
    </button>
  );
}
