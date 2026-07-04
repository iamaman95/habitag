import type { CityId, CityLayout, SectorCell } from '../types';
import gurgaonTess from './tessellation/gurgaon.json';
import mumbaiTess from './tessellation/mumbai.json';
import bangaloreTess from './tessellation/bangalore.json';

/**
 * Real city geometry. Each layout is generated from OpenStreetMap data:
 * the `outline` is the true (simplified) administrative boundary of the
 * city, and each `cell` is a Voronoi region seeded at a locality's real
 * lat/lon and clipped to that outline — so every point on the map belongs
 * to exactly one real locality, with no gaps and no invented rectangles.
 * See geo-raw/ (build scripts) and the README for the full pipeline.
 *
 * Adding a locality is still a two-step data task: price it in the city
 * JSON, then re-run the tessellation build so its real coordinate carves
 * out a cell here.
 */
interface RawTessellation {
  viewBox: { w: number; h: number };
  outline: [number, number][];
  cells: SectorCell[];
}

function toLayout(raw: RawTessellation): CityLayout {
  return { viewBox: raw.viewBox, outline: raw.outline, cells: raw.cells };
}

export const LAYOUTS: Record<CityId, CityLayout> = {
  gurgaon: toLayout(gurgaonTess as unknown as RawTessellation),
  mumbai: toLayout(mumbaiTess as unknown as RawTessellation),
  bangalore: toLayout(bangaloreTess as unknown as RawTessellation),
};
