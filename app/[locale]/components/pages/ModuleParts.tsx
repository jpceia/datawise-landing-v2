import {ReactNode} from 'react';
import Link from 'next/link';
import {useLocale} from 'next-intl';
import type {ModuleScreen, OsContent, OsModule} from '@/lib/data/datawiseOs';
import {localePath, modulePath} from '../home/links';
import Accent from './Accent';
import Screen from './Screen';
import {pageCx} from './pageCx';

interface ModuleSplitProps {
  id: string;
  theme: 'light' | 'dark';
  screen: ModuleScreen;
  example: string;
  children: ReactNode;
}

/** Text on one side and a screen on the other; the sides alternate by position. */
export function ModuleSplit({id, theme, screen, example, children}: ModuleSplitProps) {
  return (
    <section className={pageCx('module')} id={id} data-theme={theme}>
      <div className={pageCx('wrap module-grid')}>
        <div className={pageCx('module-copy reveal')}>{children}</div>
        <Screen screen={screen} example={example} />
      </div>
    </section>
  );
}

export function ModuleFeatures({item}: {item: OsModule}) {
  return (
    <>
      <p className={pageCx('eyebrow')}>{item.name}</p>
      <h2><Accent text={item.title} /></h2>
      <p className={pageCx('lead')}>{item.lead}</p>
      <ul className={pageCx('checks')}>{item.checks.map(text => <li key={text}>{text}</li>)}</ul>
    </>
  );
}

export function SharedList({items}: {items: OsContent['shared']}) {
  return (
    <ul className={pageCx('shared')}>
      {items.map(({title, text}) => (
        <li key={title} className={pageCx('reveal')}><h3>{title}</h3><p>{text}</p></li>
      ))}
    </ul>
  );
}

export function ModuleCards({items, more}: {items: OsModule[]; more: string}) {
  const locale = useLocale();

  return (
    <div className={pageCx('others')}>
      {items.map(item => (
        <Link key={item.id} className={pageCx('other reveal')} href={localePath(locale, modulePath(item.id))}>
          <h3>{item.name}</h3>
          <p>{item.lead}</p>
          <span className={pageCx('text-link')}>{more}</span>
        </Link>
      ))}
    </div>
  );
}
