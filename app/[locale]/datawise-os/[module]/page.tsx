import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';
import {getOsContent, MODULE_IDS} from '@/lib/data/datawiseOs';
import {breadcrumbSchema, pageMetadata, searchDescription, serviceSchema} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import {localePath, modulePath, OS_PATH} from '../../components/home/links';
import Accent from '../../components/pages/Accent';
import CtaBand from '../../components/pages/CtaBand';
import InnerPage from '../../components/pages/InnerPage';
import {ModuleCards, ModuleFeatures, ModuleSplit, SharedList} from '../../components/pages/ModuleParts';
import PageHead from '../../components/pages/PageHead';
import {pageCx} from '../../components/pages/pageCx';

interface PageProps {
  params: {locale: string; module: string};
}

export function generateStaticParams() {
  return MODULE_IDS.map(module => ({module}));
}

export function generateMetadata({params}: PageProps): Metadata {
  const item = getOsContent(params.locale).modules.find(({id}) => id === params.module);
  if (!item) return {};

  return pageMetadata({
    locale: params.locale,
    path: modulePath(item.id),
    title: item.searchTitle,
    description: searchDescription(item.title, item.lead)
  });
}

export default function ModulePage({params: {locale, module}}: PageProps) {
  setRequestLocale(locale);
  const {ui, intro, shared, modules} = getOsContent(locale);
  const item = modules.find(({id}) => id === module);
  if (!item) notFound();

  return (
    <InnerPage current="os">
      <JsonLd
        data={[
          serviceSchema(locale, {name: `${item.name} · DATAWISE OS`, description: item.lead, path: modulePath(item.id)}),
          breadcrumbSchema(locale, [
            {name: 'DATAWISE', path: ''},
            {name: 'DATAWISE OS', path: OS_PATH},
            {name: item.name, path: modulePath(item.id)}
          ])
        ]}
      />
      <PageHead eyebrow={<><Link href={localePath(locale, OS_PATH)}>DATAWISE OS</Link> / {ui.module}</>} title={item.name}>
        <p className={pageCx('lead')}>{item.lead}</p>
        <nav className={pageCx('module-index')} aria-label={ui.modules}>
          {modules.map(({id, name}) => (
            <Link key={id} href={localePath(locale, modulePath(id))} aria-current={id === module ? 'page' : undefined}>{name}</Link>
          ))}
        </nav>
      </PageHead>

      <section className={pageCx('section paper')} data-theme="light">
        <div className={pageCx('wrap')}>
          <div className={pageCx('section-head')}>
            <div>
              <p className={pageCx('eyebrow')}>{ui.whatIs}</p>
              <h2><Accent text={ui.whatIsTitle} /></h2>
            </div>
            <p className={pageCx('lead')}>{intro.lead}</p>
          </div>
          <SharedList items={shared} />
        </div>
      </section>

      <ModuleSplit id="features" theme="light" screen={item.screen} example={ui.example}>
        <ModuleFeatures item={item} />
      </ModuleSplit>

      <ModuleSplit id="daily" theme="dark" screen={item.flow.screen} example={ui.example}>
        <p className={pageCx('eyebrow')}>{ui.daily}</p>
        <h2><Accent text={item.flow.title} /></h2>
        <ol className={pageCx('steps')}>
          {item.flow.steps.map(({title, text}) => <li key={title}><b>{title}</b><span>{text}</span></li>)}
        </ol>
      </ModuleSplit>

      <section className={pageCx('section')} data-theme="light">
        <div className={pageCx('wrap')}>
          <p className={pageCx('eyebrow')}>{ui.others}</p>
          <ModuleCards items={modules.filter(({id}) => id !== module)} more={ui.seeModule} />
        </div>
      </section>
      <CtaBand title={ui.moduleEndTitle.replace('{name}', item.name)} text={intro.endText} />
    </InnerPage>
  );
}
