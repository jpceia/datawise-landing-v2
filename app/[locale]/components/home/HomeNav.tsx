'use client';

import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {useTranslations} from 'next-intl';
import BookingButton from './BookingButton';
import {cx} from './cx';

type NavTheme = 'clear' | 'dark' | 'light';

const THEME_CLASSES: Record<NavTheme, string> = {
  clear: 'nav',
  dark: 'nav solid on-dark',
  light: 'nav solid on-light'
};

interface HomeNavProps {
  home: string;
  links: {href: string; label: string; current?: boolean}[];
}

/** Header that follows the landing hero, if there is one, then the `data-theme` of the section beneath it. */
export default function HomeNav({home, links}: HomeNavProps) {
  const t = useTranslations('Home.nav');
  const nav = useRef<HTMLElement>(null);
  const [theme, setTheme] = useState<NavTheme>('clear');

  useEffect(() => {
    // Captured here: a scroll during a page change can still call `update` after the ref is cleared.
    const header = nav.current!;
    const hero = document.getElementById('hero');
    const themed = Array.from(document.querySelectorAll<HTMLElement>('[data-theme]'));

    const update = () => {
      const probe = header.offsetHeight / 2;
      const heroBottom = hero?.getBoundingClientRect().bottom ?? 0;
      if (heroBottom > probe) {
        // Clear while the hero is pinned, solid ink as soon as its content starts to leave.
        setTheme(heroBottom < window.innerHeight - 4 ? 'dark' : 'clear');
        return;
      }
      if (!hero && window.scrollY <= 8) {
        setTheme('clear');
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
      <Link className={cx('brand')} href={home} aria-label={t('home')}>
        <Image className={cx('brand-light')} src="/Datawise_Secundario.png" alt="" width={2664} height={341} sizes="172px" priority />
        <Image className={cx('brand-color')} src="/Datawise_Principal.png" alt="" width={2664} height={341} sizes="172px" priority />
      </Link>
      <nav className={cx('nav-links')} aria-label={t('label')}>
        {links.map(({href, label, current}) => (
          <Link key={href} href={href} aria-current={current ? 'page' : undefined}>{label}</Link>
        ))}
      </nav>
      <BookingButton look="nav-cta">{t('cta')}</BookingButton>
    </header>
  );
}
