/** Small colour helpers (also used by OG images, where CSS color-mix is unavailable). */

function toRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

function toHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

/** Mix a colour with white. whiteShare 0.35 = 35% white. */
export function tint(hex: string, whiteShare: number): string {
  const [r, g, b] = toRgb(hex);
  return toHex([r + (255 - r) * whiteShare, g + (255 - g) * whiteShare, b + (255 - b) * whiteShare]);
}

/** Darker shade of the same colour (for toy-style outlines). */
export function shade(hex: string, amount = 0.3): string {
  const [r, g, b] = toRgb(hex);
  return toHex([r * (1 - amount), g * (1 - amount), b * (1 - amount)]);
}

/** The three sky stops for a book page: story colour mixed with 35% / 60% / 82% white. */
export function storySky(hex: string): [string, string, string] {
  return [tint(hex, 0.35), tint(hex, 0.6), tint(hex, 0.82)];
}
