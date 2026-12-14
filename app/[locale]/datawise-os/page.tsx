import type {Metadata} from 'next';
import Link from 'next/link';
import {setRequestLocale} from 'next-intl/server';
import {getOsContent} from '@/lib/data/datawiseOs';
import {pageMetadata, searchDescription} from '@/lib/seo';
import {localePath, modulePath, OS_PATH} from '../components/home/links';
import CtaBand from '../components/pages/CtaBand';
import InnerPage from '../components/pages/InnerPage';
import {ModuleFeatures, ModuleSplit, SharedList} from '../components/pages/ModuleParts';
import PageHead from '../components/pages/PageHead';
import {pageCx} from '../components/pages/pageCx';

interface PageProps {
  params: {locale: string};
}

export function generateMetadata({params: {locale}}: PageProps): Metadata {
  const {searchTitle, title, lead} = getOsContent(locale).intro;

  return pageMetadata({locale, path: OS_PATH, title: searchTitle, description: searchDescription(title, lead)});
}

export default function OsPage({params: {locale}}: PageProps) {
  setRequestLocale(locale);
  const {ui, intro, shared, modules} = getOsContent(locale);

  return (
    <InnerPage current="os">
      <PageHead eyebrow="DATAWISE OS" title={intro.title}>
        <p className={pageCx('lead')}>{intro.lead}</p>
        <nav className={pageCx('module-index')} aria-label={ui.modules}>
          {modules.map(item => <a key={item.id} href={`#${item.id}`}>{item.name}</a>)}
        </nav>
      </PageHead>
      {modules.map((item, i) => (
        <ModuleSplit key={item.id} id={item.id} theme={i % 2 ? 'dark' : 'light'} screen={item.screen} example={ui.example}>
          <ModuleFeatures item={item} />
          <Link className={pageCx('button')} href={localePath(locale, modulePath(item.id))}>{ui.seeModule}</Link>
        </ModuleSplit>
      ))}
      <section className={pageCx('section paper')} data-theme="light">
        <div className={pageCx('wrap')}>
          <p className={pageCx('eyebrow')}>{ui.shared}</p>
          <SharedList items={shared} />
        </div>
      </section>
      <CtaBand title={intro.endTitle} text={intro.endText} />
    </InnerPage>
  );
}
