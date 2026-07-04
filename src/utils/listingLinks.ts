import type { CityId, Lens, ListingLink, Sector } from '../types';
import { slugify } from './slugify';

/**
 * Outbound link strategy (browser-verified on Gurgaon only — see README):
 *  - Housing.com / NoBroker: direct URL patterns, verified for Gurgaon,
 *    assumed (same national pattern) for Mumbai/Bangalore.
 *  - 99acres / Square Yards: direct patterns verified BROKEN → Google search fallback.
 *  - MagicBricks: untested (blocked during testing) → Google search fallback.
 */
const DIRECT_VERIFIED_CITIES: CityId[] = ['gurgaon'];

export function generateListingLinks(city: CityId, sector: Sector, lens: Lens): ListingLink[] {
  const slug = slugify(sector.name);
  const directKind = DIRECT_VERIFIED_CITIES.includes(city) ? 'direct-verified' : 'direct-assumed';
  const lensLabel = lens === 'rent' ? 'Rent' : 'Buy';

  return [
    {
      platform: 'Housing.com',
      label: `${lensLabel} in ${sector.name}`,
      url: `https://housing.com/in/${lens}/${city}/${slug}-gid/`,
      kind: directKind,
    },
    {
      platform: 'NoBroker',
      label: `${lensLabel} in ${sector.name}`,
      url: `https://www.nobroker.in/property/${lens}/${city}/${slug}`,
      kind: directKind,
    },
    {
      platform: '99acres',
      label: 'Search on 99acres',
      url: `https://www.google.com/search?q=99acres+${encodeURIComponent(sector.name)}+${city}+property+${lens}`,
      kind: 'search',
    },
    {
      platform: 'Square Yards',
      label: 'Search on Square Yards',
      url: `https://www.google.com/search?q=squareyards+${encodeURIComponent(sector.name)}+${city}+${lens}`,
      kind: 'search',
    },
    {
      platform: 'MagicBricks',
      label: 'Search on MagicBricks',
      url: `https://www.google.com/search?q=magicbricks+${encodeURIComponent(sector.name)}+${city}+property+${lens}`,
      kind: 'search',
    },
  ];
}
