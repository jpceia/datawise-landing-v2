import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {faqSchema, organizationSchema, pageMetadata, serviceSchema, websiteSchema} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import HomeLanding from './components/home/HomeLanding';

interface PageProps {
  params: {locale: string};
}

export async function generateMetadata({params: {locale}}: PageProps): Promise<Metadata> {
  const t = await getTranslations({locale, namespace: 'Home.metadata'});

  return pageMetadata({locale, title: t('title'), description: t('description')});
}

export default async function HomePage({params: {locale}}: PageProps) {
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Home'});
  const services = t.raw('problems.items') as {service: string; text: string}[];
  const faq = t.raw('faq.items') as {question: string; answer: string}[];

  return (
    <>
      <JsonLd
        data={[
          organizationSchema(t('metadata.description')),
          websiteSchema(locale),
          ...services.map(({service, text}) => serviceSchema(locale, {name: service, description: text})),
          faqSchema(faq)
        ]}
      />
      <HomeLanding />
    </>
  );
}
