'use client';

import {ReactNode, useEffect, useRef} from 'react';
import {useTranslations} from 'next-intl';
import BookingButton from './BookingButton';
import Dissolve from './Dissolve';
import {cx} from './cx';
import {HeroLabel, startHeroScene} from './heroScene';

const accent = (chunks: ReactNode) => <span>{chunks}</span>;

/** Two moments driven by scroll: scattered information becomes organised information. */
export default function HomeHero() {
  const t = useTranslations('Home.hero');
  const hero = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const opening = useRef<HTMLDivElement>(null);
  const outcome = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      startHeroScene({
        hero: hero.current!,
        canvas: canvas.current!,
        copies: [
          {element: opening.current!, stops: [-1, 0, 0.08, 0.3]},
          {element: outcome.current!, stops: [0.66, 0.8, 1.1, 1.2]}
        ],
        labels: t.raw('labels') as HeroLabel[]
      }),
    [t]
  );

  return (
    <section ref={hero} className={cx('hero')} id="hero" aria-label={t('label')}>
      <div className={cx('stage')}>
        <canvas ref={canvas} className={cx('hero-canvas')} aria-hidden="true" />
        <div className={cx('veil')} />

        <div ref={opening} className={cx('copy chapter opening')}>
          <h1>{t.rich('title', {accent})}</h1>
          <p>{t('text')}</p>
          <div className={cx('actions')}>
            <BookingButton look="button">{t('cta')}</BookingButton>
            <a className={cx('text-link')} href="#approach">{t('secondary')}</a>
          </div>
        </div>

        <div ref={outcome} className={cx('copy chapter outcome')}>
          <h2>{t.rich('outcomeTitle', {accent})}</h2>
          <p>{t('outcomeText')}</p>
          <div className={cx('actions')}>
            <BookingButton look="button">{t('cta')}</BookingButton>
          </div>
        </div>
      </div>
      <Dissolve edge="bottom" seed={11} />
    </section>
  );
}
