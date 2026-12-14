import {useTranslations} from 'next-intl';
import type {BlogEntry} from '@/types/sanity';
import CtaBand from '../components/pages/CtaBand';
import InnerPage from '../components/pages/InnerPage';
import PageHead from '../components/pages/PageHead';
import {FeaturedPost} from '../components/pages/PostCard';
import {pageCx} from '../components/pages/pageCx';
import PostGrid from './PostGrid';

/** The newest article large, then the others. */
export default function BlogIndex({posts}: {posts: BlogEntry[]}) {
  const t = useTranslations('Blog');
  const [lead, ...others] = posts;

  return (
    <InnerPage current="blog">
      <PageHead eyebrow={t('eyebrow')} title={t.raw('heading')}>
        <p className={pageCx('lead')}>{t('intro')}</p>
      </PageHead>
      <section className={pageCx('section')} data-theme="light">
        <div className={pageCx('wrap')}>
          {lead ? (
            <>
              <FeaturedPost post={lead} />
              <PostGrid posts={others} />
            </>
          ) : (
            <div className={pageCx('empty')}>
              <h2>{t('noResults')}</h2>
              <p>{t('noResultsDescription')}</p>
            </div>
          )}
        </div>
      </section>
      <CtaBand title={t.raw('indexCtaTitle')} text={t('indexCtaText')} />
    </InnerPage>
  );
}
