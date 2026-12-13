export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const range = (value: number, [from, to]: number[]) => clamp((value - from) / (to - from));
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
