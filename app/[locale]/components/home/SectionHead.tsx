import {useTranslations} from 'next-intl';
import {cx} from './cx';

/** Eyebrow, title and lead of a section, from `Home.<section>`. */
export default function SectionHead({section}: {section: 'problems' | 'approach' | 'sectors'}) {
  const t = useTranslations(`Home.${section}`);

  return (
    <div className={cx('section-head')}>
      <div>
        <p className={cx('eyebrow')}>{t('eyebrow')}</p>
        <h2>{t.rich('title', {accent: chunks => <span>{chunks}</span>})}</h2>
      </div>
      <p className={cx('lead')}>{t('lead')}</p>
    </div>
  );
}
