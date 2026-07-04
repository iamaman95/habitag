import type { CityId, CityMeta } from '../types';

export const CITY_IDS: CityId[] = ['gurgaon', 'mumbai', 'bangalore'];

export const CITIES: Record<CityId, CityMeta> = {
  gurgaon: {
    id: 'gurgaon',
    name: 'Gurgaon',
    short: 'GGN',
    blurb: 'The sector grid — planned corporate corridors',
    accent: '#C9A227',
    node: { x: 41, y: 27 },
  },
  mumbai: {
    id: 'mumbai',
    name: 'Mumbai',
    short: 'BOM',
    blurb: 'The island city — a north–south peninsula',
    accent: '#2C5F8A',
    node: { x: 26, y: 54 },
  },
  bangalore: {
    id: 'bangalore',
    name: 'Bangalore',
    short: 'BLR',
    blurb: 'The garden sprawl — rings of tech corridors',
    accent: '#2E9E8F',
    node: { x: 40, y: 79 },
  },
};

export function isCityId(value: string | undefined): value is CityId {
  return value === 'gurgaon' || value === 'mumbai' || value === 'bangalore';
}
