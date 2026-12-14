'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import Dissolve from './Dissolve';
import SectionHead from './SectionHead';
import {cx} from './cx';
import {localePath, modulePath} from './links';
import {BoardLabels, startMethodBoard} from './methodBoard';

/** Module page of each chip in the DATAWISE OS step, in order. Inventory has no page yet. */
const CHIP_MODULES = ['clientes-propostas', 'concursos', 'operacoes', 'documentos', null, 'recrutamento', 'financeiro', 'assistentes'];

interface Step {
  name: string;
  eyebrow: string;
  title: string;
  text: string;
  ticks: string[];
  chips: string[];
}

/** How we work: the hero board returns as a diagram, with one state per step. */
export default function Approach() {
  const t = useTranslations('Home.approach');
  const steps = t.raw('steps') as Step[];
  const locale = useLocale();
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const board = useRef<ReturnType<typeof startMethodBoard> | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    board.current = startMethodBoard(canvas.current!, t.raw('board') as BoardLabels);
    return () => board.current?.stop();
  }, [t]);

  useEffect(() => {
    // Captured here: a scroll during a page change can still call `update` after the ref is cleared.
    const items = Array.from(list.current!.children);
    const update = () => {
      const line = window.innerHeight * (window.innerWidth <= 720 ? 0.72 : 0.55);
      let next = 0;
      items.forEach((step, i) => {
        if (step.getBoundingClientRect().top < line) next = i;
      });
      board.current?.setStep(next);
      setActive(next);
    };

    update();
    window.addEventListener('scroll', update, {passive: true});
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [t]);

  return (
    <section className={cx('section approach')} id="approach" data-theme="dark">
      <Dissolve edge="top" seed={18} />
      <div className={cx('wrap')}>
        <SectionHead section="approach" />
        <div className={cx('method')}>
          <div className={cx('method-visual')}>
            <div className={cx('board-frame')}>
              <canvas ref={canvas} className={cx('board-canvas')} aria-hidden="true" />
              <p className={cx('board-caption')} aria-hidden="true">{steps[active].name}</p>
            </div>
          </div>

          <ol ref={list} className={cx('method-steps')}>
            {steps.map((step, i) => (
              <li key={step.name} className={cx(i === active ? 'method-step is-on' : 'method-step')}>
                <span className={cx('index')}>{`0${i + 1}`}</span>
                <div>
                  {step.eyebrow && <p className={cx('eyebrow')}>{step.eyebrow}</p>}
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  {step.ticks.length > 0 && (
                    <ul className={cx('ticks')}>
                      {step.ticks.map(item => <li key={item}>{item}</li>)}
                    </ul>
                  )}
                  {step.chips.length > 0 && (
                    <ul className={cx('chips')}>
                      {step.chips.map((item, j) => {
                        const id = CHIP_MODULES[j];
                        return <li key={item}>{id ? <Link href={localePath(locale, modulePath(id))}>{item}</Link> : item}</li>;
                      })}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <Dissolve edge="bottom" seed={25} />
    </section>
  );
}
