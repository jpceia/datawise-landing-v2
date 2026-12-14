'use client';

import {useState} from 'react';
import {useTranslations} from 'next-intl';
import type {BlogEntry} from '@/types/sanity';
import {PostCard, useCategoryName} from '../components/pages/PostCard';
import {pageCx} from '../components/pages/pageCx';

/** Articles with a filter by category. */
export default function PostGrid({posts}: {posts: BlogEntry[]}) {
  const t = useTranslations('Blog');
  const categoryName = useCategoryName();
  const [wanted, setWanted] = useState('');
  const categories = posts
    .map(post => post.category ?? '')
    .filter((name, i, all) => name && all.indexOf(name) === i)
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
        {posts.filter(post => !wanted || post.category === wanted).map(post => <PostCard key={post._id} post={post} />)}
      </div>
    </>
  );
}
