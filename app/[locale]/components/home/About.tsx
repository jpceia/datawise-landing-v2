import Image from 'next/image';
import {useTranslations} from 'next-intl';
import Statement from './Statement';
import {cx} from './cx';

const CLIENTS = [
  {name: 'Mars Petcare', file: 'mars-petcare', width: 227, height: 128},
  {name: 'Andela', file: 'andela', width: 360, height: 94},
  {name: 'Autoridade da Concorrência', file: 'autoridade-concorrencia', width: 360, height: 120},
  {name: 'Porto de Sines', file: 'porto-de-sines', width: 338, height: 128},
  {name: 'Dingoo', file: 'dingoo', width: 360, height: 110},
  {name: 'IndieCampers', file: 'indiecampers', width: 358, height: 124},
  {name: 'SulInvest', file: 'sulinvest', width: 360, height: 74}
];

/** Second copy of the list makes the marquee loop seamless; it is hidden from assistive technology. */
function ClientList({duplicate = false}: {duplicate?: boolean}) {
  return (
    <ul aria-hidden={duplicate || undefined}>
      {CLIENTS.map(({name, file, width, height}) => (
        <li key={file} className={cx(`client-${file}`)}>
          <Image src={`/images/home/clients/${file}.png`} alt={duplicate ? '' : name} width={width} height={height} loading="eager" />
        </li>
      ))}
    </ul>
  );
}

export default function About() {
  const t = useTranslations('Home.about');

  return (
    <section className={cx('section about')} id="about" data-theme="light">
      <div className={cx('wrap')}>
        <div className={cx('statement-row')}>
          <p className={cx('eyebrow')}>{t('eyebrow')}</p>
          <Statement text={t.raw('statement') as string} />
        </div>

        <div className={cx('clients reveal')}>
          <p className={cx('eyebrow')}>{t('clients')}</p>
          <div className={cx('marquee')}>
            <div className={cx('marquee-track')}>
              <ClientList />
              <ClientList duplicate />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
