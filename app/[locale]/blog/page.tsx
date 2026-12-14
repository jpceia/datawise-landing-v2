import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {getArticles} from '@/lib/articles';
import {organizationSchema, pageMetadata} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import BlogIndex from './BlogIndex';

export async function generateMetadata({params: {locale}}: {params: {locale: string}}): Promise<Metadata> {
  const t = await getTranslations({locale, namespace: 'Blog'});

  return pageMetadata({locale, path: '/blog', title: t('title'), description: t('description')});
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
