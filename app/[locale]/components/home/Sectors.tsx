'use client';

import {useEffect, useRef, useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import {SECTORS} from '@/lib/data/sectors';
import BookingButton from './BookingButton';
import SectionHead from './SectionHead';
import {cx} from './cx';
import {localePath, sectorPath} from './links';

/** Examples of use by sector, not a list of past projects. Each card opens the page of its sector. */
export default function Sectors() {
  const t = useTranslations('Home.sectors');
  const locale = useLocale();
  const track = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateArrows = () => {
    const {scrollLeft, scrollWidth, clientWidth} = track.current!;
    setAtStart(scrollLeft <= 4);
    setAtEnd(scrollLeft >= scrollWidth - clientWidth - 4);
  };

  useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, []);

  const move = (direction: number) => {
    const list = track.current!;
    const step = list.firstElementChild!.getBoundingClientRect().width + parseFloat(getComputedStyle(list).columnGap);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    list.scrollBy({left: direction * step, behavior: reducedMotion ? 'auto' : 'smooth'});
  };

  return (
    <section className={cx('section')} id="sectors" data-theme="light">
      <div className={cx('wrap')}>
        <SectionHead section="sectors" />
        <div className={cx('reveal')}>
          <ul ref={track} id="sectors-track" className={cx('sectors')} tabIndex={0} aria-label={t('label')} onScroll={updateArrows}>
            {(t.raw('items') as {name: string; text: string}[]).map((sector, i) => (
              <li key={SECTORS[i].slug} className={cx('sector-item')}>
                <Link className={cx('sector-card')} href={localePath(locale, sectorPath(SECTORS[i].slug))}>
                  <Image src={`/images/home/sector-${SECTORS[i].photo}.webp`} alt="" width={512} height={768} sizes="312px" />
                  <div className={cx('sector-body')}>
                    <h3>{sector.name}</h3>
                    <p>{sector.text}</p>
                    <span className={cx('more')}>{t('open')}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <div className={cx('carousel-foot')}>
            <p className={cx('sectors-more')}>
              {t('more')} <BookingButton look="inline-link">{t('moreLink')}</BookingButton>
            </p>
            <div className={cx('carousel-nav')}>
              <button type="button" onClick={() => move(-1)} disabled={atStart} aria-controls="sectors-track" aria-label={t('previous')}>←</button>
              <button type="button" onClick={() => move(1)} disabled={atEnd} aria-controls="sectors-track" aria-label={t('next')}>→</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
