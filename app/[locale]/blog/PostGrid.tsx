'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import type {ArticleSummary} from '@/lib/articles';
import {PostCard, useCategoryName} from '../components/pages/PostCard';
import {pageCx} from '../components/pages/pageCx';

/** Articles with a filter by category. */
export default function PostGrid({articles}: {articles: ArticleSummary[]}) {
  const t = useTranslations('Blog');
  const categoryName = useCategoryName();
  const [wanted, setWanted] = useState('');
  const categories = articles
    .map(({category}) => category)
    .filter((name, i, all) => all.indexOf(name) === i)
    .sort();

  return (
    <>
      <div className={pageCx('filters')} role="group" aria-label={t('filterLabel')}>
        {['', ...categories].map(name => (
          <button key={name} type="button" aria-pressed={name === wanted} onClick={() => setWanted(name)}>
            {name ? categoryName(name) : t('all')}
          </button>
        ))}
      </div>
      <div className={pageCx('posts')}>
        {articles.filter(({category}) => !wanted || category === wanted).map(article => <PostCard key={article.slug} article={article} />)}
      </div>
    </>
  );
}
