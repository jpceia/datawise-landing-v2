import Image from 'next/image';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import {formatDate} from '@/lib/utils/date';
import type {BlogEntry} from '@/types/sanity';
import {localePath} from '../home/links';
import {pageCx} from './pageCx';

export const FALLBACK_COVER = '/images/photo-1515876305430-f06edab8282a.jpeg';

/** Category name in the visitor's language; Sanity stores it in Portuguese. */
export function useCategoryName() {
  const names = useTranslations('Blog').raw('categories') as Record<string, string>;
  return (category?: string) => (category ? names[category] ?? category : '');
}

function PostMeta({post}: {post: BlogEntry}) {
  const locale = useLocale();
  const categoryName = useCategoryName();

  return (
    <p className={pageCx('meta')}>
      {post.category && <b>{categoryName(post.category)}</b>}
      <span>{formatDate(post.publishedAt, locale)}</span>
      <span>{post.readingTime || 5} min</span>
    </p>
  );
}

export function PostCard({post}: {post: BlogEntry}) {
  const locale = useLocale();

  return (
    <Link className={pageCx('post')} href={localePath(locale, `/${post.slug.current}`)}>
      <figure><Image src={post.coverImage || FALLBACK_COVER} alt="" width={720} height={480} sizes="(max-width: 720px) 100vw, 420px" /></figure>
      <PostMeta post={post} />
      <h3>{post.title}</h3>
      <p>{post.excerpt}</p>
    </Link>
  );
}

export function FeaturedPost({post}: {post: BlogEntry}) {
  const t = useTranslations('Blog');
  const locale = useLocale();

  return (
    <Link className={pageCx('featured')} href={localePath(locale, `/${post.slug.current}`)}>
      <figure><Image src={post.coverImage || FALLBACK_COVER} alt="" width={1200} height={750} sizes="(max-width: 1000px) 100vw, 58vw" priority /></figure>
      <div>
        <PostMeta post={post} />
        <h2>{post.title}</h2>
        <p className={pageCx('lead')}>{post.excerpt}</p>
        <span className={pageCx('text-link')}>{t('readMore')}</span>
      </div>
    </Link>
  );
}
