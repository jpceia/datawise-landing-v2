import {IBM_Plex_Mono, Inter_Tight} from 'next/font/google';
import {useTranslations} from 'next-intl';
import About from './About';
import Approach from './Approach';
import Closing from './Closing';
import Faq from './Faq';
import HomeFooter from './HomeFooter';
import HomeHero from './HomeHero';
import HomeNav from './HomeNav';
import HomeRoot from './HomeRoot';
import Problems from './Problems';
import Sectors from './Sectors';
import {cx} from './cx';

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-inter-tight',
  display: 'swap'
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: '500',
  variable: '--font-plex-mono',
  display: 'swap'
});

/** New landing page, with its own header and footer (see `SiteFrame`). */
export default function HomeLanding() {
  const t = useTranslations('Home');

  return (
    <HomeRoot fontClassName={`${interTight.variable} ${plexMono.variable}`}>
      <a className={cx('skip')} href="#about">{t('skip')}</a>
      <HomeNav />
      <main id="top">
        <HomeHero />
        <About />
        <Problems />
        <Approach />
        <Sectors />
        <Faq />
        <Closing />
      </main>
      <HomeFooter />
    </HomeRoot>
  );
}
