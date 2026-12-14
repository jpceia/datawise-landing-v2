import Image from 'next/image';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import type {ArticleSummary} from '@/lib/articles';
import {formatDate} from '@/lib/utils/date';
import {localePath} from '../home/links';
import {pageCx} from './pageCx';

/** Category name in the visitor's language; the articles store it in Portuguese. */
export function useCategoryName() {
  const names = useTranslations('Blog').raw('categories') as Record<string, string>;
  return (category: string) => names[category] ?? category;
}

function PostMeta({article}: {article: ArticleSummary}) {
  const t = useTranslations('Blog');
  const locale = useLocale();
  const categoryName = useCategoryName();

  return (
    <p className={pageCx('meta')}>
      <b>{categoryName(article.category)}</b>
      <span>{formatDate(article.publishedAt, locale)}</span>
      <span>{article.readingTime} min</span>
      {article.locale !== locale && <span>{t('inPortuguese')}</span>}
    </p>
  );
}

export function PostCard({article}: {article: ArticleSummary}) {
  return (
    <Link className={pageCx('post')} href={localePath(article.locale, `/${article.slug}`)}>
      <figure><Image src={article.cover} alt="" width={720} height={480} sizes="(max-width: 720px) 100vw, 420px" /></figure>
      <PostMeta article={article} />
      <h3 lang={article.locale}>{article.title}</h3>
      <p lang={article.locale}>{article.description}</p>
    </Link>
  );
}

export function FeaturedPost({article}: {article: ArticleSummary}) {
  const t = useTranslations('Blog');

  return (
    <Link className={pageCx('featured')} href={localePath(article.locale, `/${article.slug}`)}>
      <figure><Image src={article.cover} alt="" width={1200} height={750} sizes="(max-width: 1000px) 100vw, 58vw" priority /></figure>
      <div>
        <PostMeta article={article} />
        <h2 lang={article.locale}>{article.title}</h2>
        <p className={pageCx('lead')} lang={article.locale}>{article.description}</p>
        <span className={pageCx('text-link')}>{t('readMore')}</span>
      </div>
    </Link>
  );
}
