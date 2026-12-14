'use client';

import {ReactNode} from 'react';
import {useContactModal} from '@/components/providers/ContactModalProvider';
import {cx} from './cx';

/** Opens the site's contact modal (HubSpot form and Cal.com booking). */
export default function BookingButton({look, children}: {look: string; children: ReactNode}) {
  const {openModal} = useContactModal();

  return (
    <button type="button" className={cx(look)} onClick={() => openModal()}>
      {children}
    </button>
  );
}
