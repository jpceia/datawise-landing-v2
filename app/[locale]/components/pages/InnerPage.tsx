import {ReactNode} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import HomeFooter from '../home/HomeFooter';
import HomeNav from '../home/HomeNav';
import HomeRoot from '../home/HomeRoot';
import {fontClassName} from '../home/fonts';
import {HOME_PATH, localePath, OS_PATH} from '../home/links';
import styles from './pages.module.css';

interface InnerPageProps {
  /** Header entry to mark as the current one. */
  current?: 'os' | 'blog';
  children: ReactNode;
}

/** Frame of every page other than the landing: header, footer and the shared styles. */
export default function InnerPage({current, children}: InnerPageProps) {
  const t = useTranslations('Home.nav');
  const shared = useTranslations('Footer.links');
  const locale = useLocale();
  const home = localePath(locale, HOME_PATH);
  const links = [
    {href: localePath(locale, OS_PATH), label: 'DATAWISE OS', current: current === 'os'},
    {href: `${home}#approach`, label: t('approach')},
    {href: `${home}#sectors`, label: t('sectors')},
    {href: localePath(locale, '/blog'), label: shared('blog'), current: current === 'blog'}
  ];

  return (
    <HomeRoot fontClassName={`${fontClassName} ${styles.scope}`}>
      <HomeNav home={home} links={links} />
      <main id="top">{children}</main>
      <HomeFooter home={home} />
    </HomeRoot>
  );
}
