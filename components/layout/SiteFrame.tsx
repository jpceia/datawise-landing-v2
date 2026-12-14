'use client';

import {usePathname} from 'next/navigation';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import {routing} from '@/i18n/routing';

interface SiteFrameProps {
  children: React.ReactNode;
}

/** Pages still in the previous design. All the others bring their own header and footer. */
const PREVIOUS_DESIGN = ['lp', 'proposta-topo'];

function hasPreviousDesign(pathname: string): boolean {
  const parts = pathname.split('/').filter(Boolean);
  const first = routing.locales.some(locale => locale === parts[0]) ? parts[1] : parts[0];

  return PREVIOUS_DESIGN.includes(first);
}

export default function SiteFrame({children}: SiteFrameProps) {
  const pathname = usePathname();

  if (!hasPreviousDesign(pathname || '/')) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar hasTopBanner={false} variant="light" />
      {children}
      <Footer />
    </>
  );
}
