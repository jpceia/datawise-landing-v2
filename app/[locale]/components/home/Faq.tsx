import {useTranslations} from 'next-intl';
import BookingButton from './BookingButton';
import {cx} from './cx';

/** Questions an owner asks before the first call. */
export default function Faq() {
  const t = useTranslations('Home.faq');

  return (
    <section className={cx('section questions')} id="faq" data-theme="light">
      <div className={cx('wrap')}>
        <div className={cx('faq')}>
          <div className={cx('faq-head')}>
            <p className={cx('eyebrow')}>{t('eyebrow')}</p>
            <h2>{t.rich('title', {accent: chunks => <span>{chunks}</span>})}</h2>
            <p className={cx('lead')}>
              {t('lead')} <BookingButton look="inline-link">{t('leadLink')}</BookingButton>
            </p>
          </div>
          <div className={cx('faq-list')}>
            {(t.raw('items') as {question: string; answer: string}[]).map((item, i) => (
              <details key={item.question} open={i === 0}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
