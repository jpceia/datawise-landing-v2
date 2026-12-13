'use client';

import {useEffect, useRef, useState} from 'react';
import {cx} from './cx';

const DENSITIES = [0.9, 0.62, 0.34, 0.12];

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

interface DissolveProps {
  edge: 'top' | 'bottom';
  seed: number;
}

/** Pixel dissolve between paper and ink: the logo's checker as the edge of a dark section. */
export default function Dissolve({edge, seed}: DissolveProps) {
  const band = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const measure = () => setWidth(band.current!.clientWidth);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const size = width < 720 ? 9 : 14;
  const columns = Math.ceil(width / size);
  const height = DENSITIES.length * size;
  const random = seeded(seed);
  let path = '';
  DENSITIES.forEach((density, row) => {
    const y = edge === 'top' ? height - (row + 1) * size : row * size;
    for (let column = 0; column < columns; column += 1) {
      if (random() < density) path += `M${column * size} ${y}h${size}v${size}h-${size}z`;
    }
  });

  return (
    <div ref={band} className={cx(`dissolve dissolve-${edge}`)} style={{height}} aria-hidden="true">
      {columns > 0 && (
        <svg viewBox={`0 0 ${columns * size} ${height}`} preserveAspectRatio="xMinYMin slice" fill="#0b0f25">
          <path d={path} />
        </svg>
      )}
    </div>
  );
}
