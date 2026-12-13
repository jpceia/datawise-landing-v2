'use client';

import {ReactNode, useEffect, useRef, useState} from 'react';
import {cx} from './cx';

interface HomeRootProps {
  fontClassName: string;
  children: ReactNode;
}

/**
 * Scope of the home stylesheet. Until it mounts everything is visible, so the page reads
 * without JavaScript; afterwards `.reveal` elements fade in as they enter the screen.
 */
export default function HomeRoot({fontClassName, children}: HomeRootProps) {
  const root = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);

    const reveals = Array.from(root.current!.querySelectorAll<HTMLElement>(`.${cx('reveal')}`));
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add(cx('is-in'));
          observer.unobserve(entry.target);
        });
      },
      {rootMargin: '0px 0px -8% 0px'}
    );
    reveals.forEach(element => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className={`${fontClassName} ${cx(ready ? 'root js' : 'root')}`}>
      {children}
    </div>
  );
}
