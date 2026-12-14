import {useTranslations} from 'next-intl';
import BookingButton from '../home/BookingButton';
import Accent from './Accent';
import {pageCx} from './pageCx';

/** Call to action that closes an inner page. */
export default function CtaBand({title, text}: {title: string; text: string}) {
  const t = useTranslations('Home.closing');

  return (
    <section className={pageCx('band')} data-theme="dark">
      <div className={pageCx('wrap')}>
        <h2><Accent text={title} /></h2>
        <p>{text}</p>
        <BookingButton look="button button-light">{t('cta')}</BookingButton>
      </div>
    </section>
  );
}
