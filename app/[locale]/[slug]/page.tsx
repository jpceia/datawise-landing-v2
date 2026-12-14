import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import Article from './Article';
import {getAllPostSlugs, getFullPostBySlug, getPosts} from '@/lib/sanity/client';
import {routing} from '@/i18n/routing';
import {blogPostingSchema, breadcrumbSchema, buildAlternates, localizedUrl} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import ContactData from '@/lib/data/ContactData';

export const revalidate = 3600;

export async function generateStaticParams() {
  try {
    const posts = await getAllPostSlugs();

    return routing.locales.flatMap(locale =>
      posts.map(post => ({
        locale,
        slug: post.slug
      }))
    );
  } catch (error) {
    console.error('Error fetching post slugs:', error);
    return [];
  }
}

export async function generateMetadata({
  params
}: {
  params: {locale: string; slug: string};
}): Promise<Metadata> {
  const post = await getFullPostBySlug(params.slug);

  if (!post) {
    return {
      title: 'Artigo não encontrado'
    };
  }

  const path = `/${post.slug.current}`;

  const images = post.coverImage ? [post.coverImage] : [];

  return {
    title: post.title,
    description: post.excerpt,
    authors: [{name: ContactData.general.companyName}],
    alternates: buildAlternates(params.locale, path),
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images,
      url: localizedUrl(params.locale, path),
      type: 'article',
      publishedTime: post.publishedAt
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images
    }
  };
}

export default async function BlogPostPage({
  params
}: {
  params: {locale: string; slug: string};
}) {
  setRequestLocale(params.locale);
  const post = await getFullPostBySlug(params.slug);

  if (!post) {
    notFound();
  }

  const postSchema = blogPostingSchema({
    locale: params.locale,
    url: localizedUrl(params.locale, `/${post.slug.current}`),
    title: post.title,
    description: post.excerpt,
    image: post.coverImage,
    publishedAt: post.publishedAt
  });

  const t = await getTranslations({locale: params.locale, namespace: 'Blog'});
  const breadcrumb = breadcrumbSchema(params.locale, [
    {name: t('breadcrumbHome'), path: ''},
    {name: 'Blog', path: '/blog'},
    {name: post.title, path: `/${post.slug.current}`}
  ]);

  const others = (await getPosts()).filter(({slug}) => slug.current !== params.slug);
  const sameCategory = others.filter(({category}) => category === post.category);
  const related = sameCategory.concat(others.filter(({category}) => category !== post.category)).slice(0, 3);

  return (
    <>
      <JsonLd data={[postSchema, breadcrumb]} />
      <Article post={post} related={related} />
    </>
  );
}
