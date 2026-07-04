# HabiTag

**Know before you go.** An interactive, map-first real estate exploration platform covering
**Gurgaon, Mumbai and Bangalore** — real localities, on each city's real geography, decoded into
five price tiers from Luxury Gold to Farmland Green.

Built with React + TypeScript + Vite, Tailwind CSS v4, Framer Motion, Recharts, React Router and
Zustand. The maps are generated from real OpenStreetMap data (see **Real geography**, below) —
this isn't a hand-drawn illustration, it's actual city boundaries and actual locality coordinates.

---

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
npm run typecheck  # tsc only
```

## Routes

| Route | What it is |
|---|---|
| `/` | Cinematic 3-city constellation homepage |
| `/gurgaon` · `/mumbai` · `/bangalore` | Full-screen stylized city map |
| `/:city/:sectorId` | Locality detail (stat cards, chart, listing links) |
| `/compare` | Side-by-side comparison (up to 3 localities, cross-city) |

## The tier system

Tiers are assigned **per lens** — a locality can be Tier 1 for rent but Tier 2 to buy
(e.g. Cyber City, where rental demand outruns resale value).

| Tier | Name | Color | Meaning |
|---|---|---|---|
| 1 | Luxury Gold | `#C9A227` | Top ~15th percentile pricing |
| 2 | Premium Platinum | `#7C8B9A` | 60th–85th percentile |
| 3 | Corporate Blue | `#2C5F8A` | 35th–60th percentile — the salaried sweet spot |
| 4 | Emerging Teal | `#2E9E8F` | 15th–35th percentile, up-and-coming |
| 5 | Farmland Green | `#4C7A3B` | Agricultural / undeveloped / low-density |
| — | Pending Grey | `#B0B0B0` | Insufficient data — sectors are never left unstyled |

Every tier is paired with a **shape glyph** (diamond, square, circle, triangle, hexagon, dashed
circle) so the map is readable without relying on color alone. The legend is interactive — click a
tier to isolate it on the map.

## Real geography — how the maps are actually built

The map you see is **not** a hand-drawn illustration. Every city's shape and every locality's
position comes from OpenStreetMap, processed by the scripts in `geo-pipeline/`:

1. **City outline** (`extract_outlines.py`, `build_mumbai_mmr_outline.py`) — pulls the real
   administrative boundary polygon for Gurugram and Bengaluru from Nominatim, and for Mumbai
   merges Mumbai City District + Mumbai Suburban District + Thane Municipal Corporation + Navi
   Mumbai (the real MMR footprint people mean when they say "Mumbai" for real estate), via
   Overpass relation geometry stitched with Shapely.
2. **Locality coordinates** (`filter_places.py`, `curate.py`, `resolve_missing.py`,
   `resolve_gurugram_named.py`) — pulls real `place=suburb/neighbourhood` nodes from Overpass
   (Gurgaon's ~150 numbered sectors came back almost completely this way), and individually
   geocodes well-known named localities that aren't tagged as OSM place nodes (Golf Course Road,
   Electronic City, Vashi, etc.) via Nominatim.
3. **Tessellation** (`tessellate.py`) — computes a **Voronoi diagram** seeded at every locality's
   real lat/lon, clipped to the real city outline (via Shapely). This is the honest answer to "real
   sector boundaries": true cadastral polygons for hundreds of localities across 3 Indian cities
   aren't available in OSM, but a Voronoi cell seeded at the real coordinate and clipped to the
   real city shape means **every point on the map belongs to exactly one real locality, with zero
   gaps** — the cell edges are computed, not surveyed, but the position and the city shape are real.
4. **Pricing** (`generate_gurgaon_pricing.py`, `generate_mumbai_pricing.py`,
   `generate_bangalore_pricing.py`) — assigns tier + price ranges. A core set of ~15 localities per
   city (the ones that shipped in the original build) carry hand-researched `high`/`medium`
   confidence figures; everything else is a `low`-confidence estimate from genuine knowledge of
   that corridor/neighbourhood's relative market position (e.g. Gurgaon sector number → which real
   corridor it's in; Mumbai/Bangalore locality → known relative tier), not fabricated from nothing,
   but **not verified against live listings either**. This is flagged in the UI via the confidence
   badge on every locality.

Output lands in `src/data/tessellation/<city>.json` (the polygon geometry, consumed by
`src/data/layouts.ts`) and `src/data/<city>.json` (the pricing, consumed by
`useSectorData(city)`).

## Adding a locality

**Pricing-only tweak** (change a number, add a note): edit `src/data/<city>.json` directly — no
other changes needed.

**Adding a brand-new locality** now touches the geo pipeline, since its shape has to be carved out
of the real map:

1. Add its real lat/lon to that city's locality list (or let `filter_places.py` /
   `resolve_missing.py` pick it up from OSM/Nominatim).
2. Add its pricing to `src/data/<city>.json` (same schema as before — id, name, tiers, ranges,
   confidence, notes).
3. Re-run `python geo-pipeline/tessellate.py` to regenerate that city's Voronoi tessellation —
   this recarves the map so the new locality gets a real cell at its real position, and its
   neighbors' cells shrink slightly to make room.

All components consume data through the `useSectorData(city)` hook
(`src/hooks/useSectorData.ts`), so swapping the static JSON for a real API later touches exactly
one file.

## Outbound listing links — verified vs. assumed

Centralized in `generateListingLinks()` (`src/utils/listingLinks.ts`). Real browser testing was
done **on Gurgaon only**:

| Portal | Status | Pattern |
|---|---|---|
| Housing.com | ✅ Verified for Gurgaon | `https://housing.com/in/{buy\|rent}/{city}/{slug}-gid/` |
| NoBroker | ✅ Verified for Gurgaon | `https://www.nobroker.in/property/{rent\|buy}/{city}/{slug}` |
| 99acres | ❌ Broken without internal locality ID | Google search fallback |
| Square Yards | ❌ 404 on guessed patterns | Google search fallback |
| MagicBricks | ⚠️ Untested (blocked during testing) | Google search fallback |

> **⚠️ Assumption to verify before public launch:** for **Mumbai and Bangalore**, the Housing.com
> and NoBroker patterns are *assumed* to follow the same national structure with the city slug
> swapped. This is a reasonable bet but has **not** been browser-verified. Spot-check a handful of
> Mumbai/Bangalore localities the same way Gurgaon was tested (type the locality into the site's
> own search box and copy the resulting URL) before trusting it at scale. The UI flags these links
> with a **"Direct · pattern assumed"** badge; verified ones show **"Direct · verified"**.

No portal logos are used (trademark/licensing risk) — text badges only. All links open in new
tabs with `rel="noopener noreferrer"`. HabiTag never scrapes or re-hosts listing data.

## Seed data honesty

Coverage is now substantial and geographically real: **153 Gurugram sectors, 69 Mumbai
localities, 54 Bangalore localities** (276 total), each at its true coordinate. A ~15-locality
core per city carries hand-researched `high`/`medium` confidence figures (unchanged from the
original build); the rest are corridor-based `low`-confidence estimates — see **Real geography**
above for exactly how those are derived. The UI never hides this: every locality's confidence
badge is visible on its detail page and in comparison cards.

Full verified coverage (every number checked against live listings) is still a standing research
project, just a much larger head start than before. The pipeline in `geo-pipeline/` makes re-running
it against fresh research a matter of editing the pricing dicts, not re-architecting anything.

## Features

- **Real geography** — every city map is generated from actual OpenStreetMap boundaries and
  locality coordinates, tessellated with Voronoi so there are no gaps and no invented rectangles
- **Float-land-shatter city intro** — clicking into a city plays a one-time-per-session entry
  animation: the real city silhouette drops in and lands, then shatters into its actual locality
  cells at their true positions (`src/components/CityIntro.tsx`)
- **Rent/Buy lens** — animated recolor of the whole map (tiers are lens-specific)
- **Interactive legend** — click to isolate a tier; collapses to a bottom sheet on mobile
- **Fuzzy search** — jumps to and pulses the locality on the active city's map
- **Budget filter** — "what can I afford at ₹X/month?" slider (₹/sqft in buy lens), live match count
- **Shortlist** — heart any locality; persisted to `localStorage` (no backend in v1)
- **Comparison mode** — 2–3 localities side-by-side, cross-city, with grouped charts
- **Mobile** — pinch/pan/tap map; first tap previews a stat card, second tap (or "View Details") navigates
- **Shared-element transitions** — sector → detail expands from the clicked cell's screen rect

## Project layout

```
src/
  components/   Logo (HT monogram + wordmark), CityGlyph (real-silhouette icon), NavBar,
                CityMap, CityIntro, Legend, BudgetFilter, SearchBar, FavoritesPanel,
                TransitionOverlay, TierIcon
  data/         gurgaon.json · mumbai.json · bangalore.json (pricing)
                tessellation/*.json (real Voronoi geometry, generated — see geo-pipeline/)
                layouts.ts · cities.ts
  hooks/        useSectorData · usePanZoom · useCountUp · useIsTouch
  pages/        HomePage · CityPage · SectorDetailPage · ComparePage
  store/        useAppStore (Zustand: lens, filters, favorites, compare, intro-seen)
  types/        shared TypeScript types
  utils/        tiers · listingLinks · slugify · format · fuzzy
geo-pipeline/   Python scripts that turn OpenStreetMap data into the tessellation + coordinate
                files above (requires shapely, numpy, scipy — not a build dependency, run manually)
```
