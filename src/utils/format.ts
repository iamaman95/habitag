import type { PriceRange } from '../types';

const trim = (x: number): string => (Math.round(x * 10) / 10).toString().replace(/\.0$/, '');

/** Full Indian-grouped rupee figure: ₹1,20,000 */
export const inr = (n: number): string => `₹${n.toLocaleString('en-IN')}`;

/** Compact rupee figure: ₹1.2L / ₹28k */
export function inrCompact(n: number): string {
  if (n >= 10000000) return `₹${trim(n / 10000000)}Cr`;
  if (n >= 100000) return `₹${trim(n / 100000)}L`;
  if (n >= 1000) return `₹${trim(n / 1000)}k`;
  return `₹${n}`;
}

export const rangeCompact = (r: PriceRange): string => `${inrCompact(r.min)}–${inrCompact(r.max)}`;

export const rangeFull = (r: PriceRange): string => `${inr(r.min)} – ${inr(r.max)}`;
