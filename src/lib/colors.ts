export const WINTER_SWATCHES = [
  '#86efac',
  '#4ade80',
  '#67e8f9',
  '#93c5fd',
  '#60a5fa',
  '#c4b5fd',
  '#f9a8d4',
  '#fb7185',
  '#fda4af',
  '#f6c453',
  '#f0c14a',
  '#fdba74',
  '#f8fafc',
  '#e2e8f0',
] as const;

const HEX = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

export function isHexColor(value: string): boolean {
  return HEX.test(value.trim());
}

export function normalizeHex(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (!HEX.test(trimmed)) return fallback;
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return trimmed.toLowerCase();
}

function channel(hex: string, start: number): number {
  return Number.parseInt(hex.slice(start, start + 2), 16) / 255;
}

function linearize(value: number): number {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const normalized = normalizeHex(hex, '#86efac');
  const r = linearize(channel(normalized, 1));
  const g = linearize(channel(normalized, 3));
  const b = linearize(channel(normalized, 5));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function mixTowardWhite(hex: string, amount: number): string {
  const normalized = normalizeHex(hex, '#86efac');
  const mix = (start: number) => {
    const value = Number.parseInt(normalized.slice(start, start + 2), 16);
    return Math.round(value + (255 - value) * amount)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${mix(1)}${mix(3)}${mix(5)}`;
}

export function contrastInk(hex: string): string {
  return relativeLuminance(hex) > 0.45 ? '#102018' : '#ffffff';
}

/** Keep chosen colors readable as text on the dark winter glass UI. */
export function readableInk(hex: string, minLuminance = 0.42): string {
  let next = normalizeHex(hex, '#86efac');
  let guard = 0;
  while (relativeLuminance(next) < minLuminance && guard < 8) {
    next = mixTowardWhite(next, 0.28);
    guard += 1;
  }
  return next;
}
