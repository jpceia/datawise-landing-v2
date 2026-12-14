import {useTranslations} from 'next-intl';
import type {ArticleSummary} from '@/lib/articles';
import CtaBand from '../components/pages/CtaBand';
import InnerPage from '../components/pages/InnerPage';
import PageHead from '../components/pages/PageHead';
import {FeaturedPost} from '../components/pages/PostCard';
import {pageCx} from '../components/pages/pageCx';
import PostGrid from './PostGrid';

/** The newest article large, then the others. */
export default function BlogIndex({articles}: {articles: ArticleSummary[]}) {
  const t = useTranslations('Blog');
  const [lead, ...others] = articles;

  return (
    <InnerPage current="blog">
      <PageHead eyebrow={t('eyebrow')} title={t.raw('heading')}>
        <p className={pageCx('lead')}>{t('intro')}</p>
      </PageHead>
      <section className={pageCx('section')} data-theme="light">
        <div className={pageCx('wrap')}>
          <FeaturedPost article={lead} />
          <PostGrid articles={others} />
        </div>
      </section>
      <CtaBand title={t.raw('indexCtaTitle')} text={t('indexCtaText')} />
    </InnerPage>
  );
}
