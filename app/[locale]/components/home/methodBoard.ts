import {mix} from './motion';

/** Method board: the hero board as a diagram, with one state per step. */

export interface BoardLabels {
  findings: string[];
  modules: string[];
  custom: string;
}

interface Cell {
  gx: number;
  gy: number;
  lift: number;
  color: number[][];
}

// Four general areas, one per corner; the centre is left for the custom module.
const MODULE_CELLS = [[0, 0], [8, 0], [0, 8], [8, 8]];
const FINDING_CELLS = [[2, 3], [7, 2], [5, 6]];

/** Starts drawing while the board is on screen. */
export function startMethodBoard(canvas: HTMLCanvasElement, labels: BoardLabels) {
  const ctx = canvas.getContext('2d')!;
  const fontFamily = getComputedStyle(canvas).fontFamily;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DARK = {
    base: [[109, 119, 155], [43, 50, 84], [58, 66, 104]],
    white: [[230, 234, 245], [147, 156, 186], [186, 194, 218]],
    blue: [[85, 186, 240], [35, 110, 157], [51, 143, 198]],
    amber: [[240, 176, 74], [156, 102, 22], [196, 132, 31]],
  };
  const inside = (gx: number, gy: number, mx: number, my: number, size = 3) => gx >= mx && gx < mx + size && gy >= my && gy < my + size;
  const cells: Cell[] = [];
  for (let gx = 0; gx < 11; gx += 1) for (let gy = 0; gy < 11; gy += 1) cells.push({ gx, gy, lift: 0, color: DARK.base.map((c) => [...c]) });
  let active = 0;
  let boardVisible = false;
  let labelAlpha = [0, 0, 0, 0];
  let width = 0, height = 0;

  function sizeBoard() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function polygon(color: string, points: number[]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fill();
  }

  const rgb = ([r, g, b]: number[]) => `rgb(${r | 0},${g | 0},${b | 0})`;

  function prism(x: number, y: number, hw: number, hh: number, depth: number, [top, left, right]: number[][]) {
    polygon(rgb(left), [x - hw, y, x, y + hh, x, y + hh + depth, x - hw, y + depth]);
    polygon(rgb(right), [x + hw, y, x, y + hh, x, y + hh + depth, x + hw, y + depth]);
    polygon(rgb(top), [x, y - hh, x + hw, y, x, y + hh, x - hw, y]);
  }

  function label(text: string, x: number, y: number, alpha: number, accent: string) {
    if (alpha <= 0.01) return;
    const size = width < 420 ? 10 : 12;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `600 ${size}px ${fontFamily}`;
    const w = ctx.measureText(text).width + 24;
    const left = Math.min(width - w - 6, Math.max(6, x - w / 2));
    ctx.fillStyle = 'rgba(14,19,44,.92)';
    ctx.beginPath();
    ctx.roundRect(left, y - size, w, size * 2, size);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(left + 9, y - 3, 6, 6);
    ctx.fillStyle = '#fff';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, left + 19, y + 0.5);
    ctx.restore();
  }

  // Target look of a cell for the active step; time drives the scan and the pulses.
  function target(cell: Cell, step: number, time: number): [number, number[][]] {
    const { gx, gy } = cell;
    const module = MODULE_CELLS.findIndex(([mx, my]) => inside(gx, gy, mx, my));
    if (step >= 2 && inside(gx, gy, 4, 4)) return [2.1, DARK.blue];
    if (step >= 1 && module >= 0) return [1.1, DARK.white];
    if (step === 0) {
      if (FINDING_CELLS.some(([fx, fy]) => fx === gx && fy === gy)) return [0.9, DARK.amber];
      const scan = ((time * 0.006) % 26) - 3;
      if (!reducedMotion && Math.abs(gx + gy - scan) < 0.9) return [0.4, DARK.blue];
    }
    if (step === 3 && (gx === 5 || gy === 5 || gx === 3 || gy === 7)) {
      const distance = Math.abs(gx - 5) + Math.abs(gy - 5);
      const wave = reducedMotion ? 4 : (time * 0.004) % 8;
      if (Math.abs(distance - wave) < 0.7) return [0.25, DARK.blue];
    }
    return [0, DARK.base];
  }

  function drawBoard(time: number, snap: boolean) {
    const unit = Math.min(width / 23, height / 14.5);
    const half = unit * 0.56;
    const cx = width / 2;
    const cy = height * 0.5 + unit * 0.6;
    const at = (gx: number, gy: number) => [cx + (gx - gy) * unit, cy + (gx + gy - 10) * half];
    const k = snap ? 1 : 0.14;
    ctx.clearRect(0, 0, width, height);
    for (const cell of cells) {
      const [lift, look] = target(cell, active, time);
      cell.lift = mix(cell.lift, lift, k);
      cell.color = cell.color.map((face, f) => face.map((c, i) => mix(c, look[f][i], k)));
    }
    const ordered = [...cells].sort((a, b) => a.gx + a.gy - (b.gx + b.gy));
    for (const cell of ordered) {
      const [x, y] = at(cell.gx, cell.gy);
      const lift = cell.lift * unit;
      prism(x, y - lift, unit * 0.9, half * 0.9, unit * 0.28 + lift, cell.color);
    }
    labelAlpha = labelAlpha.map((alpha, i) => {
      const wanted = i === 0 ? active === 0 : i === 1 ? active >= 1 : i === 2 ? active >= 2 : active === 3;
      return snap ? Number(wanted) : mix(alpha, Number(wanted), 0.12);
    });
    FINDING_CELLS.forEach(([gx, gy], i) => {
      const [x, y] = at(gx, gy);
      label(labels.findings[i], x, y - unit * 2.2, labelAlpha[0], '#f0b04a');
    });
    // Module names are long; on a small board only the custom module is named.
    if (width >= 380) {
      MODULE_CELLS.forEach(([mx, my], i) => {
        const [x, y] = at(mx + 1, my + 1);
        label(labels.modules[i], x, y - unit * 2.2, labelAlpha[1], '#3fa3db');
      });
    }
    const [x, y] = at(5, 5);
    label(labels.custom, x, y - unit * 3.4, labelAlpha[2], '#3fa3db');
  }

  let request = 0;
  function loop(time: number) {
    if (boardVisible) drawBoard(time, reducedMotion);
    request = requestAnimationFrame(loop);
  }

  const observer = new IntersectionObserver(([entry]) => {
    boardVisible = entry.isIntersecting;
  });
  const onResize = () => {
    sizeBoard();
    drawBoard(performance.now(), true);
  };

  onResize();
  observer.observe(canvas);
  window.addEventListener('resize', onResize);
  request = requestAnimationFrame(loop);

  return {
    setStep(step: number) {
      active = step;
    },
    stop() {
      cancelAnimationFrame(request);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    }
  };
}
