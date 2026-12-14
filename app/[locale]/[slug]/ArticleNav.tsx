'use client';

import {useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import type {ArticleHeading} from '@/lib/articleHeadings';
import {pageCx} from '../components/pages/pageCx';

/** Table of contents that follows the reading, with the progress bar at the top of the window. */
export default function ArticleNav({headings}: {headings: ArticleHeading[]}) {
  const t = useTranslations('Blog');
  const bar = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');

  useEffect(() => {
    // Captured here: a scroll during a page change can still call `update` after the ref is cleared.
    const article = document.getElementById('article')!;
    const progress = bar.current!;
    const targets = headings.map(({id}) => document.getElementById(id)!);
    const update = () => {
      const rect = article.getBoundingClientRect();
      const done = (window.innerHeight * 0.6 - rect.top) / rect.height;
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, done))})`;
      let current = 0;
      targets.forEach((target, i) => {
        if (target.getBoundingClientRect().top < window.innerHeight * 0.35) current = i;
      });
      setActive(current);
    };

    update();
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [headings]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied('done');
    } catch {
      setCopied('failed');
    }
  };
  const copyLabel = {idle: t('copyLink'), done: t('linkCopied'), failed: t('copyFailed')}[copied];

  return (
    <>
      <div ref={bar} className={pageCx('progress')} aria-hidden="true" />
      <nav className={pageCx('toc')} aria-label={t('inThisArticle')}>
        {headings.length > 0 && <p className={pageCx('eyebrow')}>{t('inThisArticle')}</p>}
        {headings.map(({id, text}, i) => (
          <a key={id} href={`#${id}`} className={i === active ? pageCx('is-on') : undefined}>{text}</a>
        ))}
        <button type="button" onClick={copy}>{copyLabel}</button>
      </nav>
    </>
  );
}
