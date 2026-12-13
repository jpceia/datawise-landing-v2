import {clamp, ease, mix, range} from './motion';

/**
 * Hero scene, driven by scroll: scattered company information, then the same information
 * organised and working. Everything is drawn in code, so it stays sharp at any size: one set
 * of blocks floats scattered and settles, piece by piece, into a board with bars and a rising line.
 */

export interface HeroLabel {
  from: string;
  /** Empty when the label simply fades out. */
  to: string;
}

export interface HeroCopy {
  element: HTMLElement;
  /** Progress at which the copy starts and ends fading in, then starts and ends fading out. */
  stops: number[];
}

interface HeroSceneOptions {
  hero: HTMLElement;
  canvas: HTMLCanvasElement;
  copies: HeroCopy[];
  labels: HeroLabel[];
}

interface SettledBlock {
  at: [number, number, number];
  size: number[];
  color: number[];
}

interface Block extends SettledBlock {
  sheet: boolean;
  end: number[];
  start: number[];
  angles: number[];
  startSize: number[];
  scatter: number;
  delay: number;
  swirl: number;
}

// One entry per translated label, in the same order.
// `scattered` is a fraction of the screen; `settled` is a point on the board (x, height, z).
const LABEL_POSITIONS: {scattered: number[]; settled: [number, number, number]}[] = [
  {scattered: [0.58, 0.62], settled: [5.5, 1.6, 14]},
  {scattered: [0.87, 0.52], settled: [19, 1.4, 14]},
  {scattered: [0.66, 0.82], settled: [13, 6.4, 13]},
  {scattered: [0.8, 0.14], settled: [5, 1.8, 6]},
  {scattered: [0.66, 0.34], settled: [15.5, 8, 3.5]},
  {scattered: [0.52, 0.2], settled: [8, 1, 10]},
];

/** Starts the scene and returns the function that stops it. */
export function startHeroScene({hero, canvas, copies, labels}: HeroSceneOptions): () => void {
  const DARK = '#0b0f25';
  const WHITE = [230, 234, 246];
  const GRID = [164, 174, 205];
  const BLUE = [63, 163, 219];
  const GRID_SIZE = 22;

  const TO_ORDER = [0.16, 0.74];
  const LABELS_SWAP = [0.44, 0.58];
  const CHAOS_LABELS_OUT = [0.18, 0.36];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const context = canvas.getContext('2d')!;
  const fontFamily = getComputedStyle(canvas).fontFamily;

  let seed = 11;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const gauss = () => (random() + random() + random() - 1.5) / 1.5;

  // Fixed isometric camera. View coordinates: x to the right, y up, z towards the viewer.
  const YAW = Math.PI / 4;
  const PITCH = Math.atan(1 / Math.SQRT2);
  const [cosY, sinY, cosP, sinP] = [Math.cos(YAW), Math.sin(YAW), Math.cos(PITCH), Math.sin(PITCH)];
  const toView = ([x, y, z]: number[]) => {
    const xr = x * cosY - z * sinY;
    const zr = x * sinY + z * cosY;
    return [xr, y * cosP - zr * sinP, y * sinP + zr * cosP];
  };
  const LIGHT = (() => {
    const v = [-0.35, 0.75, 0.55];
    const length = Math.hypot(...v);
    return v.map((c) => c / length);
  })();

  let blocks: Block[] = [];
  let width = 0;
  let height = 0;
  let unit = 1;
  let origin = [0, 0];
  let progress = 0;

  // Where a point of the board (grid coordinates) sits in view space.
  const board = (x: number, y: number, z: number) => toView([x - (GRID_SIZE - 1) / 2, y, z - (GRID_SIZE - 1) / 2]);
  const toScreen = ([x, y]: number[]) => [origin[0] + x * unit, origin[1] - y * unit];

  function settledBlocks() {
    const list: SettledBlock[] = [];
    for (let x = 0; x < GRID_SIZE; x += 1) {
      for (let z = 0; z < GRID_SIZE; z += 1) {
        const accent = random() < 0.035;
        list.push({ at: [x, 0, z], size: [0.78, 0.2, 0.78], color: accent ? BLUE : GRID });
      }
    }
    // Bars: seven stacks, one slab taller each time, along a line that reads left to right.
    for (let bar = 0; bar < 7; bar += 1) {
      const [x, z] = [7 + bar * 2, 19 - bar * 2];
      for (let level = 0; level <= bar; level += 1) {
        list.push({ at: [x, 0.55 + level * 0.82, z], size: [1.5, 0.64, 1.5], color: WHITE });
      }
    }
    // The rising line, behind the bars.
    for (let i = 0; i < 19; i += 1) {
      const t = i / 18;
      const along = mix(-15, 15, t);
      list.push({ at: [(19 + along) / 2, 0.7 + 10 * t ** 2.2, (19 - along) / 2], size: [0.9, 0.32, 0.9], color: BLUE });
    }
    return list;
  }

  function build() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const portrait = width < height;
    const phone = portrait && width <= 720;
    // On portrait screens the board is also capped by height, so it clears the header and the copy.
    unit = portrait ? Math.min((width * 1.2) / 31, (height * 0.42) / 18) : Math.min((width * 0.6) / 31, (height * 0.98) / 22);
    origin = portrait ? [width * 0.5, height * 0.36] : [width * 0.69, height * 0.56];

    seed = 11;
    const settled = settledBlocks();
    const centre = [(width * (portrait ? 0.54 : 0.71) - origin[0]) / unit, (origin[1] - height * (phone ? 0.3 : portrait ? 0.32 : 0.47)) / unit];
    const spread = portrait ? [width * 0.55, height * (phone ? 0.21 : 0.24)] : [width * 0.29, height * 0.44];
    // Where the few document sheets float, as offsets within that spread.
    const sheets = [[-0.55, 0.3], [0.2, 0.52], [0.62, -0.28], [-0.3, -0.46], [0.08, 0.02]];
    blocks = settled.map((block, i) => {
      // A few blocks start as document sheets, the rest as tiles of many sizes.
      const sheetIndex = i % 97 === 5 ? (i - 5) / 97 : -1;
      const sheet = sheetIndex >= 0 && sheetIndex < sheets.length;
      const scatter = sheet ? 1 : 0.45 + random() ** 2 * 1.5;
      const jitter = [gauss(), gauss()];
      const [sx, sy] = sheet ? sheets[sheetIndex] : jitter;
      return {
        ...block,
        sheet,
        end: board(...block.at),
        start: [centre[0] + (sx * spread[0]) / unit, centre[1] + (sy * spread[1]) / unit, gauss() * 14 + (sheet ? 14 : 0)],
        angles: sheet ? [0.9 + gauss() * 0.3, gauss() * 0.7, gauss() * 0.35] : [gauss() * 2.6, gauss() * 3, gauss() * 2.6],
        startSize: sheet ? [3, 0.08, 3.9] : [0.82, 0.22, 0.82],
        scatter,
        delay: random() * 0.26,
        swirl: gauss(),
      };
    });
  }

  // The eight corners of a box, rotated by its own angles and then seen by the camera.
  function corners(centre: number[], [sx, sy, sz]: number[], [rx, ry, rz]: number[]) {
    const [ca, sa, cb, sb, cc, sc] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
    const points: number[][] = [];
    for (let i = 0; i < 8; i += 1) {
      let x = (i & 1 ? 0.5 : -0.5) * sx;
      let y = (i & 2 ? 0.5 : -0.5) * sy;
      let z = (i & 4 ? 0.5 : -0.5) * sz;
      [y, z] = [y * ca - z * sa, y * sa + z * ca];
      [x, z] = [x * cb + z * sb, -x * sb + z * cb];
      [x, y] = [x * cc - y * sc, x * sc + y * cc];
      const [vx, vy, vz] = toView([x, y, z]);
      points.push([centre[0] + vx, centre[1] + vy, centre[2] + vz]);
    }
    return points;
  }

  // Faces as corner indexes, wound so that the normal points outwards.
  const FACES = [[2, 6, 7, 3], [0, 1, 5, 4], [1, 3, 7, 5], [0, 4, 6, 2], [4, 5, 7, 6], [0, 2, 3, 1]];

  function face(points: number[][], color: number[], shade: number, edge: number) {
    context.beginPath();
    points.forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
    context.closePath();
    context.fillStyle = `rgb(${(color[0] * shade) | 0},${(color[1] * shade) | 0},${(color[2] * shade) | 0})`;
    context.fill();
    if (edge) {
      context.strokeStyle = `rgba(255,255,255,${edge})`;
      context.stroke();
    }
  }

  // Ruled lines and a small bar chart, drawn on the plane of a sheet.
  function print(quad: number[][], alpha: number) {
    const [a, b, , d] = quad;
    const point = (u: number, v: number) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
    const shape = (u0: number, v0: number, u1: number, v1: number) => {
      context.beginPath();
      [point(u0, v0), point(u1, v0), point(u1, v1), point(u0, v1)].forEach(([x, y], i) => (i ? context.lineTo(x, y) : context.moveTo(x, y)));
      context.fill();
    };
    context.fillStyle = `rgba(44,92,150,${alpha})`;
    for (let line = 0; line < 3; line += 1) shape(0.12, 0.12 + line * 0.1, 0.88 - line * 0.14, 0.155 + line * 0.1);
    [0.14, 0.24, 0.2, 0.34, 0.42].forEach((size, bar) => shape(0.14 + bar * 0.15, 0.9 - size, 0.23 + bar * 0.15, 0.9));
  }

  function drawBlocks(p: number) {
    const t = range(p, TO_ORDER);
    const zoom = 1 + (1 - ease(range(p, [0, 0.3]))) * 0.04;
    const scene = blocks.map((block) => {
      const local = ease(clamp((t - block.delay) / 0.72));
      const arc = Math.sin(local * Math.PI) * block.swirl;
      const centre = [
        mix(block.start[0], block.end[0], local) + arc * 2.2,
        mix(block.start[1], block.end[1], local) + Math.abs(arc) * 2.6,
        mix(block.start[2], block.end[2], local),
      ];
      const size = block.size.map((side, i) => mix(block.startSize[i] * block.scatter, side, local));
      const angles = block.angles.map((angle) => angle * (1 - local));
      return { block, local, centre, size, angles };
    });
    scene.sort((a, b) => a.centre[2] - b.centre[2]);

    context.lineWidth = 1;
    context.lineJoin = 'round';
    for (const { block, local, centre, size, angles } of scene) {
      const points = corners(centre, size, angles);
      const screen = points.map(([x, y]) => toScreen([(x - centre[0]) * zoom + centre[0] * zoom, (y - centre[1]) * zoom + centre[1] * zoom]));
      // Scattered blocks are white or blue; the board tiles cool down as they settle.
      const base = block.color === BLUE ? BLUE : WHITE;
      const color = base.map((c, i) => mix(c, block.color[i], range(local, [0.4, 1])));
      FACES.forEach((indexes) => {
        const [a, b, , d] = indexes.map((i) => points[i]);
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
        const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const length = Math.hypot(...normal) || 1;
        if (normal[2] <= 0) return;
        const lit = Math.max(0, (normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]) / length);
        const quad = indexes.map((i) => screen[i]);
        face(quad, color, 0.34 + lit * 0.7, lit > 0.6 ? 0.34 : 0.08);
        if (block.sheet && local < 0.5 && (indexes === FACES[0] || indexes === FACES[1])) print(quad, 0.85 * (1 - local * 2));
      });
    }
  }

  function label(text: string, x: number, y: number, alpha: number) {
    if (alpha <= 0.01) return;
    const size = width < 720 ? 11 : 14;
    context.save();
    context.globalAlpha = alpha;
    context.font = `600 ${size}px ${fontFamily}`;
    const w = context.measureText(text).width + 26;
    const left = Math.min(width - w - 8, Math.max(8, x - w / 2));
    context.fillStyle = 'rgb(14,19,44)';
    context.strokeStyle = 'rgba(255,255,255,.22)';
    context.beginPath();
    context.roundRect(left, y - size, w, size * 2, size);
    context.fill();
    context.stroke();
    context.fillStyle = '#3fa3db';
    context.fillRect(left + 10, y - 3, 6, 6);
    context.fillStyle = '#fff';
    context.textBaseline = 'middle';
    context.fillText(text, left + 20, y + 0.5);
    context.restore();
  }

  function drawLabels(p: number) {
    const move = ease(range(p, [0.2, 0.72]));
    const swap = range(p, LABELS_SWAP);
    labels.slice(0, LABEL_POSITIONS.length).forEach(({ from, to }, i) => {
      const { scattered, settled } = LABEL_POSITIONS[i];
      // On portrait screens the scattered labels stay in the top half, above the copy.
      const start = [width * scattered[0], Math.min(height * scattered[1] * (width < height ? (width <= 720 ? 0.58 : 0.62) : 1),
        width < height && width <= 720 ? height - 390 : height)];
      const end = toScreen(board(...settled));
      const x = mix(start[0], to ? end[0] : start[0], move);
      const y = mix(start[1], to ? end[1] : start[1], move);
      if (!to) {
        label(from, x, y, 1 - range(p, CHAOS_LABELS_OUT));
        return;
      }
      label(from, x, y, 1 - clamp(swap * 2));
      label(to, x, y, clamp(swap * 2 - 1));
    });
  }

  function render(p: number) {
    context.fillStyle = DARK;
    context.fillRect(0, 0, width, height);
    drawBlocks(p);
    drawLabels(p);

    for (const { element, stops: [inStart, inEnd, outStart, outEnd] } of copies) {
      const fadeIn = inEnd > inStart ? range(p, [inStart, inEnd]) : 1;
      const opacity = Math.min(fadeIn, 1 - range(p, [outStart, outEnd]));
      element.style.opacity = String(opacity);
      element.style.setProperty("--dy", `${(1 - opacity) * 18}px`);
      element.style.pointerEvents = opacity > 0.6 ? 'auto' : 'none';
    }
  }

  function scrollProgress() {
    const distance = hero.offsetHeight - window.innerHeight;
    return distance > 0 ? clamp(-hero.getBoundingClientRect().top / distance) : 0;
  }

  let drawn = -1;
  let request = 0;
  function frame() {
    const target = reducedMotion ? 0 : scrollProgress();
    progress += (target - progress) * 0.12;
    if (Math.abs(target - progress) < 0.0005) progress = target;
    const visible = hero.getBoundingClientRect().bottom > 0;
    if (visible && progress !== drawn) {
      render(progress);
      drawn = progress;
    }
    request = requestAnimationFrame(frame);
  }

  build();
  const onResize = () => {
    build();
    drawn = -1;
  };
  window.addEventListener('resize', onResize);
  progress = reducedMotion ? 0 : scrollProgress();
  request = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(request);
    window.removeEventListener('resize', onResize);
  };
}
