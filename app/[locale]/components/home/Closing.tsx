import Image from 'next/image';
import {useTranslations} from 'next-intl';
import BookingButton from './BookingButton';
import Dissolve from './Dissolve';
import {cx} from './cx';

/** The board's one module, and the call to action. */
export default function Closing() {
  const t = useTranslations('Home.closing');

  return (
    <section className={cx('section contact')} id="contact" data-theme="dark">
      <Dissolve edge="top" seed={32} />
      <div className={cx('wrap closing')}>
        <div>
          <p className={cx('eyebrow')}>{t('eyebrow')}</p>
          <h2>{t.rich('title', {accent: chunks => <span>{chunks}</span>})}</h2>
          <p className={cx('lead')}>{t('lead')}</p>
          <div className={cx('actions')}>
            <BookingButton look="button button-light">{t('cta')}</BookingButton>
          </div>
        </div>
        <div className={cx('closing-art')}>
          <Image src="/images/home/closing-module.webp" alt="" width={1160} height={900} quality={92} sizes="(max-width: 720px) 84vw, 42vw" />
        </div>
      </div>
    </section>
  );
}
