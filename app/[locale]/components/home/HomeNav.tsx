'use client';

import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import {useTranslations} from 'next-intl';
import BookingButton from './BookingButton';
import {cx} from './cx';

type NavTheme = 'clear' | 'dark' | 'light';

const THEME_CLASSES: Record<NavTheme, string> = {
  clear: 'nav',
  dark: 'nav solid on-dark',
  light: 'nav solid on-light'
};

/** Header that follows the hero, then the `data-theme` of the section beneath it. */
export default function HomeNav() {
  const t = useTranslations('Home.nav');
  const nav = useRef<HTMLElement>(null);
  const [theme, setTheme] = useState<NavTheme>('clear');

  useEffect(() => {
    const hero = document.getElementById('hero')!;
    const themed = Array.from(document.querySelectorAll<HTMLElement>('[data-theme]'));

    const update = () => {
      const probe = nav.current!.offsetHeight / 2;
      const heroBottom = hero.getBoundingClientRect().bottom;
      if (heroBottom > probe) {
        // Clear while the hero is pinned, solid ink as soon as its content starts to leave.
        setTheme(heroBottom < window.innerHeight - 4 ? 'dark' : 'clear');
        return;
      }
      const current = themed.find(element => {
        const rect = element.getBoundingClientRect();
        return rect.top <= probe && rect.bottom > probe;
      });
      setTheme(current?.dataset.theme === 'dark' ? 'dark' : 'light');
    };

    update();
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <header ref={nav} className={cx(THEME_CLASSES[theme])}>
      <a className={cx('brand')} href="#top" aria-label={t('home')}>
        <Image className={cx('brand-light')} src="/Datawise_Secundario.png" alt="" width={2664} height={341} sizes="172px" priority />
        <Image className={cx('brand-color')} src="/Datawise_Principal.png" alt="" width={2664} height={341} sizes="172px" priority />
      </a>
      <nav className={cx('nav-links')} aria-label={t('label')}>
        <a href="#solutions">{t('solutions')}</a>
        <a href="#approach">{t('approach')}</a>
        <a href="#sectors">{t('sectors')}</a>
        <a href="#faq">{t('faq')}</a>
      </nav>
      <BookingButton look="nav-cta">{t('cta')}</BookingButton>
    </header>
  );
}
