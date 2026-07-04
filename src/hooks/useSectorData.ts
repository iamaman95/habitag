import { useMemo } from 'react';
import type { CityId, CityMeta, Sector } from '../types';
import { CITIES } from '../data/cities';
import gurgaonRaw from '../data/gurgaon.json';
import mumbaiRaw from '../data/mumbai.json';
import bangaloreRaw from '../data/bangalore.json';

// JSON modules widen literals (e.g. "medium" → string, 3 → number), so a
// double cast is required; the shape is guaranteed by the data schema in README.
export const ALL_SECTORS: Record<CityId, Sector[]> = {
  gurgaon: gurgaonRaw as unknown as Sector[],
  mumbai: mumbaiRaw as unknown as Sector[],
  bangalore: bangaloreRaw as unknown as Sector[],
};

export interface SectorDataResult {
  city: CityMeta;
  sectors: Sector[];
  byId: Record<string, Sector>;
}

/**
 * Data access layer. Components only ever consume this hook, so the static
 * JSON files can be swapped for a real API (fetch + cache) later without
 * touching any component code.
 */
export function useSectorData(cityId: CityId): SectorDataResult {
  return useMemo(() => {
    const sectors = ALL_SECTORS[cityId];
    return {
      city: CITIES[cityId],
      sectors,
      byId: Object.fromEntries(sectors.map((s) => [s.id, s])),
    };
  }, [cityId]);
}

export function getSector(cityId: CityId, sectorId: string): Sector | undefined {
  return ALL_SECTORS[cityId].find((s) => s.id === sectorId);
}
