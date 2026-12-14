import {ReactNode} from 'react';
import Dissolve from '../home/Dissolve';
import Accent from './Accent';
import {pageCx} from './pageCx';

interface PageHeadProps {
  eyebrow: ReactNode;
  title: string;
  children?: ReactNode;
  /** Second column, next to the title. */
  aside?: ReactNode;
}

/** Ink band at the top of every inner page. */
export default function PageHead({eyebrow, title, children, aside}: PageHeadProps) {
  const copy = (
    <>
      <p className={pageCx('eyebrow')}><span>{eyebrow}</span></p>
      <h1><Accent text={title} /></h1>
      {children}
    </>
  );

  return (
    <section className={pageCx('page-head')} data-theme="dark">
      <div className={pageCx('wrap')}>
        {aside ? <div className={pageCx('sector-head')}><div>{copy}</div>{aside}</div> : copy}
      </div>
      <Dissolve edge="bottom" seed={11} />
    </section>
  );
}
