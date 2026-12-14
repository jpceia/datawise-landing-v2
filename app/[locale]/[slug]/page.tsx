import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import Article from './Article';
import {listArticleFiles} from '@/lib/articleFiles';
import {getArticle, getArticleLocales, getArticles} from '@/lib/articles';
import {articleFaq, blogPostingSchema, breadcrumbSchema, buildAlternates, faqSchema, localizedUrl, webPageSchema} from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import ContactData from '@/lib/data/ContactData';

interface PageProps {
  params: {locale: string; slug: string};
}

/** Only the languages each article is written in. `next.config.js` redirects the others. */
export function generateStaticParams() {
  return listArticleFiles().flatMap(({slug, locales}) => locales.map(locale => ({locale, slug})));
}

export function generateMetadata({params}: PageProps): Metadata {
  const article = getArticle(params.slug, params.locale);

  if (!article) {
    return {
      title: 'Artigo não encontrado'
    };
  }

  const {title, description, cover} = article;
  const path = `/${article.slug}`;

  return {
    title,
    description,
    authors: [{name: ContactData.general.companyName}],
    alternates: buildAlternates(params.locale, path, getArticleLocales(article.slug)),
    openGraph: {
      title,
      description,
      images: [cover],
      url: localizedUrl(params.locale, path),
      type: 'article',
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [cover]
    }
  };
}

export default async function ArticlePage({params}: PageProps) {
  setRequestLocale(params.locale);
  const article = getArticle(params.slug, params.locale);

  if (!article) {
    notFound();
  }

  const path = `/${article.slug}`;
  const url = localizedUrl(params.locale, path);
  // The legal texts live with the articles but are plain pages, not blog posts.
  const postSchema = article.category === 'Legal'
    ? webPageSchema({
      locale: params.locale,
      url,
      title: article.title,
      description: article.description,
      updatedAt: article.updatedAt ?? article.publishedAt
    })
    : blogPostingSchema({
      locale: params.locale,
      url,
      title: article.title,
      description: article.description,
      image: article.cover,
      publishedAt: article.publishedAt,
      updatedAt: article.updatedAt
    });
  const faq = articleFaq(article.body);

  const t = await getTranslations({locale: params.locale, namespace: 'Blog'});
  const breadcrumb = breadcrumbSchema(params.locale, [
    {name: t('breadcrumbHome'), path: ''},
    {name: 'Blog', path: '/blog'},
    {name: article.title, path}
  ]);

  const others = getArticles(params.locale).filter(({slug}) => slug !== article.slug);
  const sameCategory = others.filter(({category}) => category === article.category);
  const related = sameCategory.concat(others.filter(({category}) => category !== article.category)).slice(0, 3);

  return (
    <>
      <JsonLd data={faq.length ? [postSchema, breadcrumb, faqSchema(faq)] : [postSchema, breadcrumb]} />
      <Article article={article} related={related} />
    </>
  );
}
