import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {getOsContent} from '@/lib/data/datawiseOs';
import {getSectorContent, SECTORS} from '@/lib/data/sectors';
import {breadcrumbSchema, pageMetadata, searchDescription, serviceSchema} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import {localePath, sectorPath} from '../../components/home/links';
import Accent from '../../components/pages/Accent';
import InnerPage from '../../components/pages/InnerPage';
import LeadForm from '../../components/pages/LeadForm';
import {ModuleCards} from '../../components/pages/ModuleParts';
import PageHead from '../../components/pages/PageHead';
import {pageCx} from '../../components/pages/pageCx';

interface PageProps {
  params: {locale: string; sector: string};
}

export function generateStaticParams() {
  return SECTORS.map(({slug}) => ({sector: slug}));
}

export function generateMetadata({params: {locale, sector}}: PageProps): Metadata {
  const content = getSectorContent(locale, sector);
  if (!content) return {};

  return pageMetadata({
    locale,
    path: sectorPath(sector),
    title: content.searchTitle,
    description: searchDescription(content.title, content.lead)
  });
}

/** One page per sector card of the landing, with the lead form next to the title. */
export default async function SectorPage({params: {locale, sector}}: PageProps) {
  setRequestLocale(locale);
  const index = SECTORS.findIndex(({slug}) => slug === sector);
  if (index < 0) notFound();

  const t = await getTranslations({locale, namespace: 'SectorPage'});
  const home = await getTranslations({locale, namespace: 'Home'});
  const names = (home.raw('sectors.items') as {name: string}[]).map(({name}) => name);
  const {searchTitle, title, lead, examples} = getSectorContent(locale, sector);
  const {photo, modules} = SECTORS[index];
  const os = getOsContent(locale);

  return (
    <InnerPage>
      <JsonLd
        data={[
          serviceSchema(locale, {name: searchTitle, description: searchDescription(title, lead), path: sectorPath(sector)}),
          breadcrumbSchema(locale, [{name: 'DATAWISE', path: ''}, {name: names[index], path: sectorPath(sector)}])
        ]}
      />
      <PageHead
        eyebrow={<><Link href={`${localePath(locale)}#sectors`}>{home('nav.sectors')}</Link> / {names[index]}</>}
        title={title}
        aside={<LeadForm sector={names[index]} />}
      >
        <p className={pageCx('lead')}>{lead}</p>
        <div className={pageCx('sector-photo')}>
          <Image src={`/images/home/sector-${photo}.webp`} alt="" width={512} height={768} sizes="620px" priority />
        </div>
      </PageHead>

      <section className={pageCx('section')} data-theme="light">
        <div className={pageCx('wrap')}>
          <p className={pageCx('eyebrow')}>{t('examples')}</p>
          <ul className={pageCx('shared')}>
            {examples.map(example => (
              <li key={example.title} className={pageCx('reveal')}><h3>{example.title}</h3><p>{example.text}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section className={pageCx('section paper')} data-theme="light">
        <div className={pageCx('wrap')}>
          <p className={pageCx('eyebrow')}>DATAWISE OS</p>
          <h2><Accent text={os.ui.whatIsTitle} /></h2>
          <ModuleCards items={os.modules.filter(({id}) => modules.includes(id))} more={os.ui.seeModule} />
        </div>
      </section>

      <section className={pageCx('section')} data-theme="light">
        <div className={pageCx('wrap')}>
          <p className={pageCx('eyebrow')}>{t('others')}</p>
          <nav className={pageCx('sector-links')} aria-label={t('others')}>
            {SECTORS.map(({slug}, i) => i !== index && (
              <Link key={slug} href={localePath(locale, sectorPath(slug))}>{names[i]}</Link>
            ))}
          </nav>
        </div>
      </section>
    </InnerPage>
  );
}
