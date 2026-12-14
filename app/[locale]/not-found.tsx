import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import {HOME_PATH, localePath} from './components/home/links';
import InnerPage from './components/pages/InnerPage';
import {pageCx} from './components/pages/pageCx';

export default function NotFoundPage() {
  const t = useTranslations('Error404');
  const shared = useTranslations('Footer.links');
  const locale = useLocale();

  return (
    <InnerPage>
      <section className={pageCx('page-head missing')} data-theme="dark">
        <div className={pageCx('wrap')}>
          <p className={pageCx('eyebrow')}>404</p>
          <h1>{t('pageTitle')}</h1>
          <p className={pageCx('lead')}>{t('pageDescription')}</p>
          <div className={pageCx('actions')}>
            <Link className={pageCx('button button-light')} href={localePath(locale, HOME_PATH)}>{t('homeButton')}</Link>
            <Link className={pageCx('text-link')} href={localePath(locale, '/blog')}>{shared('blog')}</Link>
          </div>
        </div>
      </section>
    </InnerPage>
  );
}
