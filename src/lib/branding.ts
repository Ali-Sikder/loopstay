// Harbour Grove hotel-branding guards.
// Hotels may bring one accent colour; if it can't carry white text at
// reasonable contrast we fall back to Deep Forest so guest UI stays readable.

const DEEP_FOREST = "#173D37";
const MUTED_OLIVE = "#66745B";

function parseHex(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function relativeLuminance(rgb: [number, number, number]): number {
  return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
}

export function contrastWithWhite(hex: string): number {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  const l = relativeLuminance(rgb);
  return (1 + 0.05) / (l + 0.05);
}

/** Hotel accent used behind white text; falls back to Deep Forest when the
 *  configured colour is missing, malformed, or too light for white text. */
export function safeBrandColor(hex: string | null | undefined): string {
  if (!hex) return DEEP_FOREST;
  return contrastWithWhite(hex) >= 4.5 ? hex : DEEP_FOREST;
}

export function safeSecondaryColor(hex: string | null | undefined): string {
  if (!hex) return MUTED_OLIVE;
  return contrastWithWhite(hex) >= 3 ? hex : MUTED_OLIVE;
}
