/** Isometric tile art as SVG, with the same projection as the hero board. */

type Look = 'base' | 'paper' | 'ink' | 'blue';
/** Board x, board y, height in tile units (0 = flat board tile), palette, animation group. */
type Tile = [number, number, number, Look, 'lift'?];

const LIGHT: Record<Look, string[]> = {
  base: ['#e4e7ef', '#c7cddb', '#d6dbe6'],
  paper: ['#d9dee9', '#a9b1c6', '#c1c8d8'],
  ink: ['#2b3254', '#0b0f25', '#161c40'],
  blue: ['#55baf0', '#236e9d', '#338fc6'],
};

function isoSVG(tiles: Tile[], liftClass: string): string {
  const unit = 10;
  const pad = 4;
  const half = unit * 0.56;
  const thick = unit * 0.28;
  const ordered = [...tiles].sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[2] - b[2]);
  const groups: Record<string, string> = {};
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const point = (x: number, y: number) => {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };
  for (const [gx, gy, h, look, group = 'base'] of ordered) {
    const x = (gx - gy) * unit;
    const lift = h * unit * 0.9;
    const y = (gx + gy) * half - lift;
    const depth = thick + lift;
    const hw = unit * 0.9;
    const hh = half * 0.9;
    const [top, left, right] = LIGHT[look];
    let shapes = '';
    shapes += `<polygon fill="${left}" points="${point(x - hw, y)} ${point(x, y + hh)} ${point(x, y + hh + depth)} ${point(x - hw, y + depth)}"/>`;
    shapes += `<polygon fill="${right}" points="${point(x + hw, y)} ${point(x, y + hh)} ${point(x, y + hh + depth)} ${point(x + hw, y + depth)}"/>`;
    shapes += `<polygon fill="${top}" points="${point(x, y - hh)} ${point(x + hw, y)} ${point(x, y + hh)} ${point(x - hw, y)}"/>`;
    groups[group] = (groups[group] ?? '') + shapes;
  }
  // Groups are emitted in first-appearance order so the painter's order holds between them.
  const order = Object.keys(groups);
  const body = order.map((name) => (name === "base" ? groups[name] : `<g class="${liftClass}">${groups[name]}</g>`)).join('');
  const w = maxX - minX + pad * 2;
  const h = maxY - minY + pad * 2;
  return `<svg viewBox="${(minX - pad).toFixed(1)} ${(minY - pad).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
}

const board = (w: number, h: number, skip: (gx: number, gy: number) => boolean = () => false) => {
  const tiles: Tile[] = [];
  for (let gx = 0; gx < w; gx += 1) for (let gy = 0; gy < h; gy += 1) if (!skip(gx, gy)) tiles.push([gx, gy, 0, 'base']);
  return tiles;
};

const GLYPHS = {
  // Two departments linked by a path that work now travels along.
  flow: (): Tile[] => [
    ...board(6, 3),
    [0, 1, 1.6, 'ink', 'lift'], [5, 1, 1.6, 'ink', 'lift'],
    [1, 1, 0.25, 'blue'], [2, 1, 0.25, 'blue'], [3, 1, 0.25, 'blue'], [4, 1, 0.25, 'blue'],
    [3, 1, 0.9, 'blue', 'lift'],
  ],
  // Mixed items sorted into three stacks.
  sort: (): Tile[] => [
    ...board(5, 3),
    [0, 1, 0.6, 'paper', 'lift'], [0, 1, 1.2, 'paper', 'lift'],
    [2, 1, 0.6, 'blue', 'lift'], [2, 1, 1.2, 'blue', 'lift'], [2, 1, 1.8, 'blue', 'lift'],
    [4, 1, 0.6, 'ink', 'lift'],
  ],
  // One consistent base: every tile level, one highlighted.
  grid: (): Tile[] => {
    const tiles: Tile[] = [];
    for (let gx = 0; gx < 4; gx += 1) for (let gy = 0; gy < 4; gy += 1) tiles.push([gx, gy, 0.35, gx === 2 && gy === 1 ? 'blue' : 'paper', 'lift']);
    return tiles;
  },
  // Columns rising towards a forecast.
  rise: (): Tile[] => [
    ...board(5, 2),
    [0, 1, 0.5, 'paper', 'lift'], [1, 1, 1.0, 'paper', 'lift'], [2, 1, 1.5, 'paper', 'lift'],
    [3, 1, 2.1, 'paper', 'lift'], [4, 1, 2.8, 'blue', 'lift'],
  ],
  // A route across the board between two points.
  route: (): Tile[] => {
    const path: [number, number][] = [[0, 3], [1, 3], [1, 2], [2, 2], [3, 2], [3, 1], [4, 1], [4, 0]];
    return [
      ...board(5, 4, (gx, gy) => path.some(([x, y]) => x === gx && y === gy)),
      ...path.map(([x, y]): Tile => [x, y, 0.15, 'blue']),
      [0, 3, 1.1, 'ink', 'lift'], [4, 0, 1.1, 'ink', 'lift'],
    ];
  },
  // Watching the field: competitors and one tall observation point.
  watch: (): Tile[] => [
    ...board(5, 3),
    [0, 0, 1.0, 'ink', 'lift'], [2, 0, 1.6, 'ink', 'lift'], [4, 0, 0.7, 'ink', 'lift'],
    [2, 2, 2.4, 'blue', 'lift'],
  ],
};

export type GlyphName = keyof typeof GLYPHS;

/** SVG markup of a glyph; `liftClass` is the class of the pieces that rise on hover. */
export const glyphSVG = (name: GlyphName, liftClass: string) => isoSVG(GLYPHS[name](), liftClass);
