import {IBM_Plex_Mono, Inter_Tight} from 'next/font/google';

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

/** Display and mono fonts of the new design, as CSS variables. */
export const fontClassName = `${interTight.variable} ${plexMono.variable}`;
