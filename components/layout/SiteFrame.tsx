'use client';

import {usePathname} from 'next/navigation';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import TopBanner from '@/components/layout/TopBanner';
import CallMeButton from '@/components/layout/CallMeButton';
import {routing} from '@/i18n/routing';

interface SiteFrameProps {
  children: React.ReactNode;
}

/** Path segments without the locale prefix. */
function pageSegments(pathname: string): string[] {
  const parts = pathname.split('/').filter(Boolean);

  return routing.locales.some(locale => locale === parts[0]) ? parts.slice(1) : parts;
}

function isLandingPath(pathname: string): boolean {
  return pageSegments(pathname).length === 0;
}

/** Pages still in the previous design. All the others bring their own header and footer. */
const PREVIOUS_DESIGN = ['automacao-financeira', 'landing-cvs', 'landing-emails', 'landing-lex', 'lp', 'proposta-topo'];

function hasOwnFrame(pathname: string): boolean {
  const [first] = pageSegments(pathname);

  return first !== undefined && PREVIOUS_DESIGN.indexOf(first) < 0;
}

export default function SiteFrame({children}: SiteFrameProps) {
  const pathname = usePathname();
  const isLandingPage = isLandingPath(pathname || '/');

  if (hasOwnFrame(pathname || '/')) {
    return <>{children}</>;
  }

  return (
    <>
      {isLandingPage && <TopBanner />}
      <Navbar hasTopBanner={isLandingPage} variant={isLandingPage ? 'dark' : 'light'} />
      {isLandingPage && <CallMeButton />}
      {children}
      <Footer />
    </>
  );
}
