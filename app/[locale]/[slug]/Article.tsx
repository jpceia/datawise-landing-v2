import Image from 'next/image';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import {routing} from '@/i18n/routing';
import {articleHeadings} from '@/lib/articleHeadings';
import {formatDate} from '@/lib/utils/date';
import type {BlogEntry, BlogPost} from '@/types/sanity';
import {localePath} from '../components/home/links';
import CtaBand from '../components/pages/CtaBand';
import InnerPage from '../components/pages/InnerPage';
import PageHead from '../components/pages/PageHead';
import {FALLBACK_COVER, PostCard, useCategoryName} from '../components/pages/PostCard';
import {pageCx} from '../components/pages/pageCx';
import ArticleBody from './ArticleBody';
import ArticleNav from './ArticleNav';

/** A Sanity document: blog article or service page, or a plain legal text. */
export default function Article({post, related}: {post: BlogPost; related: BlogEntry[]}) {
  const t = useTranslations('Blog');
  const locale = useLocale();
  const categoryName = useCategoryName();
  const body = post.body ?? [];
  const note = locale !== routing.defaultLocale && <p className={pageCx('article-note')}>{t('portugueseOnly')}</p>;

  if (post.category === 'Legal') {
    return (
      <InnerPage>
        <PageHead eyebrow={categoryName(post.category)} title={post.title}>{note}</PageHead>
        <div className={pageCx('wrap document')} data-theme="light"><ArticleBody content={body} headings={[]} /></div>
      </InnerPage>
    );
  }

  const headings = articleHeadings(body);

  return (
    <InnerPage current="blog">
      <PageHead
        eyebrow={<><Link href={localePath(locale, '/blog')}>{t('eyebrow')}</Link> / {categoryName(post.category)}</>}
        title={post.title}
      >
        {post.subtitle && <p className={pageCx('subtitle')}>{post.subtitle}</p>}
        <p className={pageCx('meta')}>
          <span>{formatDate(post.publishedAt, locale)}</span>
          <span>{post.readingTime || 5} {t('readingTime')}</span>
        </p>
        {note}
      </PageHead>

      <div data-theme="light">
        <div className={pageCx('wrap')}>
          <figure className={pageCx('cover')}>
            <Image src={post.coverImage || FALLBACK_COVER} alt="" width={1440} height={617} sizes="(max-width: 1440px) 100vw, 1296px" priority />
          </figure>
          <div className={pageCx('article')}>
            <ArticleNav headings={headings} />
            <ArticleBody content={body} headings={headings} />
          </div>
        </div>
      </div>

      <CtaBand title={t.raw('ctaTitle')} text={t('ctaDescription')} />

      <section className={pageCx('section paper related')} data-theme="light">
        <div className={pageCx('wrap')}>
          <h2>{t('related')}</h2>
          <div className={pageCx('posts')}>{related.map(item => <PostCard key={item._id} post={item} />)}</div>
        </div>
      </section>
    </InnerPage>
  );
}
