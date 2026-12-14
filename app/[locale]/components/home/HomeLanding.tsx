import {useTranslations} from 'next-intl';
import ScrollDepthTracker from '../ScrollDepthTracker';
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
import {fontClassName} from './fonts';

/** New landing page, with its own header and footer (see `SiteFrame`). */
export default function HomeLanding() {
  const t = useTranslations('Home');
  const links = ['solutions', 'approach', 'sectors', 'faq'].map(id => ({href: `#${id}`, label: t(`nav.${id}`)}));

  return (
    <HomeRoot fontClassName={fontClassName}>
      <ScrollDepthTracker />
      <a className={cx('skip')} href="#about">{t('skip')}</a>
      <HomeNav home="#top" links={links} />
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
