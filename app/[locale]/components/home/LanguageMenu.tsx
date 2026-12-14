'use client';

import {useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import LanguageLinks from './LanguageLinks';
import {cx} from './cx';
import {useDismiss} from './useDismiss';

/** Language choice of the wide header: only the current code shows until it is opened. */
export default function LanguageMenu() {
  const t = useTranslations('Home.nav');
  const locale = useLocale();
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  useDismiss(open, close, container, button);

  return (
    <div ref={container} className={cx('language-menu')}>
      <button
        ref={button}
        type="button"
        aria-label={`${t('language')}: ${locale.toUpperCase()}`}
        aria-expanded={open}
        aria-controls="language-list"
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <circle cx="8" cy="8" r="6.4" />
          <ellipse cx="8" cy="8" rx="2.8" ry="6.4" />
          <path d="M1.6 8h12.8" />
        </svg>
        {locale.toUpperCase()}
      </button>
      <div id="language-list" className={cx('language-list')} hidden={!open}>
        <LanguageLinks look="" names onSelect={close} />
      </div>
    </div>
  );
}
