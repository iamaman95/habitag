/** Tier 1–5 as defined by the HabiTag color system; 0 = pending / insufficient data. */
export type TierId = 0 | 1 | 2 | 3 | 4 | 5;

export type Lens = 'rent' | 'buy';

export type Bhk = '1' | '2' | '3';

export type CityId = 'gurgaon' | 'mumbai' | 'bangalore';

export type DataConfidence = 'high' | 'medium' | 'low';

export interface PriceRange {
  min: number;
  max: number;
}

export interface Sector {
  id: string;
  name: string;
  tier_rent: TierId;
  tier_buy: TierId;
  rent_1bhk: PriceRange;
  rent_2bhk: PriceRange;
  rent_3bhk: PriceRange;
  buy_price_per_sqft: PriceRange;
  data_confidence: DataConfidence;
  notes: string;
}

/**
 * A real Voronoi cell for one locality, clipped to the city's true
 * administrative outline and projected to SVG space. Every point on the
 * map belongs to exactly one cell — there are no gaps between localities.
 */
export interface SectorCell {
  id: string;
  /** polygon outline in viewBox units */
  points: [number, number][];
  /** representative point for the label / click-target centroid, guaranteed inside the polygon */
  labelX: number;
  labelY: number;
  /** cell area in real-world units (deg^2 pre-projection) — used to size labels */
  area: number;
}

export interface CityLayout {
  viewBox: { w: number; h: number };
  /** the real (simplified) city administrative boundary, in viewBox units */
  outline: [number, number][];
  cells: SectorCell[];
}

export interface CityMeta {
  id: CityId;
  name: string;
  short: string;
  blurb: string;
  accent: string;
  /** homepage constellation node position, in % of the hero canvas */
  node: { x: number; y: number };
}

export interface ListingLink {
  platform: string;
  label: string;
  url: string;
  /** direct-verified: browser-tested pattern; direct-assumed: same pattern, untested city; search: Google fallback */
  kind: 'direct-verified' | 'direct-assumed' | 'search';
}
