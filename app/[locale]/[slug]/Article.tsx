import Image from 'next/image';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import {articleHeadings} from '@/lib/articleHeadings';
import type {Article as ArticleData, ArticleSummary} from '@/lib/articles';
import {formatDate} from '@/lib/utils/date';
import {localePath} from '../components/home/links';
import CtaBand from '../components/pages/CtaBand';
import InnerPage from '../components/pages/InnerPage';
import PageHead from '../components/pages/PageHead';
import {PostCard, useCategoryName} from '../components/pages/PostCard';
import {pageCx} from '../components/pages/pageCx';
import ArticleBody from './ArticleBody';
import ArticleNav from './ArticleNav';

/** A blog article or service page, or a plain legal text. */
export default function Article({article, related}: {article: ArticleData; related: ArticleSummary[]}) {
  const t = useTranslations('Blog');
  const locale = useLocale();
  const categoryName = useCategoryName();

  if (article.category === 'Legal') {
    return (
      <InnerPage>
        <PageHead eyebrow={categoryName(article.category)} title={article.title} />
        <div className={pageCx('wrap document')} data-theme="light"><ArticleBody body={article.body} headings={[]} /></div>
      </InnerPage>
    );
  }

  const headings = articleHeadings(article.body);

  return (
    <InnerPage current="blog">
      <PageHead
        eyebrow={<><Link href={localePath(locale, '/blog')}>{t('eyebrow')}</Link> / {categoryName(article.category)}</>}
        title={article.title}
      >
        {article.subtitle && <p className={pageCx('subtitle')}>{article.subtitle}</p>}
        <figure className={pageCx('cover')}>
          <Image src={article.cover} alt="" width={1440} height={617} sizes="(max-width: 1440px) 100vw, 1296px" priority />
        </figure>
        <p className={pageCx('meta')}>
          <span>{formatDate(article.publishedAt, locale)}</span>
          <span>{article.readingTime} {t('readingTime')}</span>
        </p>
      </PageHead>

      <div data-theme="light">
        <div className={pageCx('wrap')}>
          <div className={pageCx('article')}>
            <ArticleNav headings={headings} />
            <ArticleBody body={article.body} headings={headings} />
          </div>
        </div>
      </div>

      <CtaBand title={t.raw('ctaTitle')} text={t('ctaDescription')} />

      <section className={pageCx('section paper related')} data-theme="light">
        <div className={pageCx('wrap')}>
          <h2>{t('related')}</h2>
          <div className={pageCx('posts')}>{related.map(item => <PostCard key={item.slug} article={item} />)}</div>
        </div>
      </section>
    </InnerPage>
  );
}
