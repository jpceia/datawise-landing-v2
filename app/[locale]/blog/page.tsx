import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {getArticles} from '@/lib/articles';
import {buildAlternates, localizedUrl, organizationSchema} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import BlogIndex from './BlogIndex';

const OG_IMAGE = '/images/og-default.png';

export async function generateMetadata({params}: {params: {locale: string}}): Promise<Metadata> {
  const t = await getTranslations({locale: params.locale, namespace: 'Blog'});
  const title = t('title');
  const description = t('description');

  return {
    title,
    description,
    alternates: buildAlternates(params.locale, '/blog'),
    openGraph: {
      title,
      description: t('ogDescription'),
      url: localizedUrl(params.locale, '/blog'),
      images: [{url: OG_IMAGE, width: 1200, height: 630}],
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: t('ogDescription'),
      images: [OG_IMAGE]
    }
  };
}

export default function BlogIndexPage({params}: {params: {locale: string}}) {
  setRequestLocale(params.locale);

  return (
    <>
      <JsonLd data={organizationSchema()} />
      <BlogIndex articles={getArticles(params.locale)} />
    </>
  );
}
