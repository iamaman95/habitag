import type { Bhk, Lens, PriceRange, Sector, TierId } from '../types';

export interface TierMeta {
  id: TierId;
  name: string;
  color: string;
  /** percentile / meaning description shown in the legend */
  range: string;
  /** shape glyph paired with color for color-blind accessibility */
  glyph: 'diamond' | 'square' | 'circle' | 'triangle' | 'hex' | 'dash';
}

export const TIERS: TierMeta[] = [
  { id: 1, name: 'Luxury Gold', color: '#C9A227', range: 'Top ~15% pricing', glyph: 'diamond' },
  { id: 2, name: 'Premium Platinum', color: '#7C8B9A', range: '60th–85th percentile', glyph: 'square' },
  { id: 3, name: 'Corporate Blue', color: '#2C5F8A', range: '35th–60th · salaried sweet spot', glyph: 'circle' },
  { id: 4, name: 'Emerging Teal', color: '#2E9E8F', range: '15th–35th · up-and-coming', glyph: 'triangle' },
  { id: 5, name: 'Farmland Green', color: '#4C7A3B', range: 'Agricultural / low-density', glyph: 'hex' },
  { id: 0, name: 'Pending', color: '#B0B0B0', range: 'Insufficient data', glyph: 'dash' },
];

export function tierMeta(tier: TierId): TierMeta {
  return TIERS.find((t) => t.id === tier) ?? TIERS[5];
}

export function tierOf(sector: Sector, lens: Lens): TierId {
  return lens === 'rent' ? sector.tier_rent : sector.tier_buy;
}

export function tierColor(sector: Sector, lens: Lens): string {
  return tierMeta(tierOf(sector, lens)).color;
}

export function rentRange(sector: Sector, bhk: Bhk): PriceRange {
  switch (bhk) {
    case '1':
      return sector.rent_1bhk;
    case '2':
      return sector.rent_2bhk;
    case '3':
      return sector.rent_3bhk;
  }
}

export const mid = (r: PriceRange): number => Math.round((r.min + r.max) / 2);
