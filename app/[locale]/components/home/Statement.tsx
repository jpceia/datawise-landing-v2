'use client';

import {useEffect, useRef, useState} from 'react';
import {cx} from './cx';
import {clamp} from './motion';

/** Splits the text into words, marking those inside `<key>` tags (shown in blue). */
function parseWords(text: string) {
  return text.split(/<key>(.*?)<\/key>/).flatMap((part, i) => {
    const key = i % 2 === 1;
    // Words keep their own spacing, so the punctuation after a key run stays attached to it.
    return (part.match(/\s*\S+\s*/g) ?? []).map(word => ({text: word, key}));
  });
}

/** Statement whose words light up as it scrolls through the viewport. */
export default function Statement({text}: {text: string}) {
  const element = useRef<HTMLParagraphElement>(null);
  const [lit, setLit] = useState(0);
  const words = parseWords(text);
  const total = words.length;

  useEffect(() => {
    // Captured here: a scroll during a page change can still call `update` after the ref is cleared.
    const paragraph = element.current!;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const update = () => {
      const {top} = paragraph.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = reducedMotion ? 1 : clamp((vh * 0.95 - top) / (vh * 0.4));
      setLit(Math.round(progress * total));
    };

    update();
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [total]);

  return (
    <p ref={element} className={cx('statement')}>
      {words.map((word, i) => (
        <span key={i} className={cx(`word${word.key ? ' key' : ''}${i < lit ? ' lit' : ''}`)}>
          {word.text}
        </span>
      ))}
    </p>
  );
}
