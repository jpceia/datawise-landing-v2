import Image from 'next/image';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import CookieSettingsButton from '@/components/consent/CookieSettingsButton';
import ContactData from '@/lib/data/ContactData';
import {getOsContent} from '@/lib/data/datawiseOs';
import {SECTORS} from '@/lib/data/sectors';
import {showEmpreendeXXI} from '@/lib/featureFlags';
import LanguageLinks from './LanguageLinks';
import {cx} from './cx';
import {articlePath, localePath, modulePath, OS_PATH, sectorPath} from './links';

/** `home` is the address of the landing page, empty on the landing itself. */
export default function HomeFooter({home = ''}: {home?: string}) {
  const t = useTranslations('Home.footer');
  const nav = useTranslations('Home.nav');
  const shared = useTranslations('Footer');
  const cookies = useTranslations('Cookies');
  const sectors = useTranslations('Home.sectors').raw('items') as {name: string}[];
  const locale = useLocale();
  const {email, phone} = ContactData.general;

  return (
    <footer className={cx('foot')} data-theme="dark">
      <div className={cx('wrap')}>
        <div className={cx('foot-top')}>
          <div className={cx('foot-brand')}>
            <Image src="/Datawise_Secundario.png" alt="DATAWISE" width={2664} height={341} sizes="240px" />
            <p>{t('tagline')}</p>
          </div>
          <nav className={cx('foot-col')} aria-label={t('navigate')}>
            <p className={cx('eyebrow')}>{t('navigate')}</p>
            <Link href={`${home}#about`}>{t('about')}</Link>
            <Link href={`${home}#solutions`}>{nav('solutions')}</Link>
            <Link href={`${home}#approach`}>{nav('approach')}</Link>
            <Link href={localePath(locale, '/blog')}>{shared('links.blog')}</Link>
            <a href={`mailto:${ContactData.careers.email}`}>{shared('links.careers')}</a>
          </nav>
          <nav className={cx('foot-col')} aria-label="DATAWISE OS">
            <p className={cx('eyebrow')}><Link href={localePath(locale, OS_PATH)}>DATAWISE OS</Link></p>
            {getOsContent(locale).modules.map(({id, name}) => (
              <Link key={id} href={localePath(locale, modulePath(id))}>{name}</Link>
            ))}
          </nav>
          <nav className={cx('foot-col')} aria-label={nav('sectors')}>
            <p className={cx('eyebrow')}><Link href={`${home}#sectors`}>{nav('sectors')}</Link></p>
            {SECTORS.map(({slug}, i) => (
              <Link key={slug} href={localePath(locale, sectorPath(slug))}>{sectors[i].name}</Link>
            ))}
          </nav>
          <div className={cx('foot-col')}>
            <p className={cx('eyebrow')}>{t('contact')}</p>
            <a href={`mailto:${email}`}>{email}</a>
            <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>
            <span>{t('mobileNote')}</span>
          </div>
        </div>
      </div>

      <div className={cx('foot-bar')}>
        <div className={cx('wrap')}>
          <div className={cx('foot-legal')}>
            <span>© {new Date().getFullYear()} DATAWISE. {shared('allRightsReserved')}</span>
            <nav aria-label={t('legal')}>
              <Link href={articlePath(locale, '/privacy-policy')}>{shared('links.privacyPolicy')}</Link>
              <Link href={articlePath(locale, '/cookie-policy')}>{cookies('policy')}</Link>
              <CookieSettingsButton />
              <Link href={articlePath(locale, '/terms-of-use')}>{shared('links.termsOfUse')}</Link>
              <a href="https://www.livroreclamacoes.pt/inicio" target="_blank" rel="noopener noreferrer">{shared('links.complaintsBook')}</a>
              <a href="/voucher-startups-12318.pdf" target="_blank" rel="noopener noreferrer">{shared('links.projectSheet')}</a>
            </nav>
            <LanguageLinks look="foot-languages" />
          </div>
        </div>
      </div>

      <div className={cx('foot-funding')}>
        <div className={cx('wrap')}>
          <div className={cx('funding')} role="group" aria-label={t('funding')}>
            <a href="https://recuperarportugal.gov.pt/" target="_blank" rel="noopener noreferrer">
              <Image className={cx('funding-prr')} src="/BARRA_LOGOS-02.png" alt={t('prrAlt')} width={4925} height={711} sizes="390px" />
            </a>
            {showEmpreendeXXI && (
              <a href="https://startupportugal.com/programs/empreende-xxi/" target="_blank" rel="noopener noreferrer">
                <Image src="/empreende-xxi-logo.png" alt="Empreende XXI" width={216} height={40} />
              </a>
            )}
            <a href="https://startupportugal.com/pt/" target="_blank" rel="noopener noreferrer">
              <Image className={cx('funding-startup')} src="/startup-portugal-logo.svg" alt="Startup Portugal" width={109} height={32} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
