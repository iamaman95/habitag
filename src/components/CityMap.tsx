import { useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { CityId, Sector, SectorCell } from '../types';
import { LAYOUTS } from '../data/layouts';
import { useSectorData } from '../hooks/useSectorData';
import { useIsTouch } from '../hooks/useIsTouch';
import { usePanZoom } from '../hooks/usePanZoom';
import { favKey, useAppStore } from '../store/useAppStore';
import { budgetMatches } from './BudgetFilter';
import { rangeCompact } from '../utils/format';
import { rentRange, tierColor, tierMeta, tierOf } from '../utils/tiers';
import { TierIcon } from './TierIcon';

function pointsToAttr(points: [number, number][]): string {
  return points.map(([x, y]) => `${x},${y}`).join(' ');
}

function bboxWidth(points: [number, number][]): number {
  const xs = points.map((p) => p[0]);
  return Math.max(...xs) - Math.min(...xs);
}

/**
 * The reusable real-geography city map. Every cell is a Voronoi region
 * seeded at a locality's true lat/lon and clipped to the city's real
 * administrative outline (see src/data/layouts.ts) — Gurgaon's sector
 * grid, Mumbai's peninsula and Bangalore's sprawl all render from the
 * same component, driven entirely by that geometry plus the pricing data.
 */
export function CityMap({ city, skipEntrance = false }: { city: CityId; skipEntrance?: boolean }) {
  const navigate = useNavigate();
  const { sectors, byId } = useSectorData(city);
  const layout = LAYOUTS[city];
  const lens = useAppStore((s) => s.lens);
  const tierFilter = useAppStore((s) => s.tierFilter);
  const budget = useAppStore((s) => s.budget);
  const highlight = useAppStore((s) => s.highlight);
  const setHighlight = useAppStore((s) => s.setHighlight);
  const setOverlay = useAppStore((s) => s.setOverlay);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const compare = useAppStore((s) => s.compare);
  const toggleCompare = useAppStore((s) => s.toggleCompare);

  const isTouch = useIsTouch();
  const containerRef = useRef<HTMLDivElement>(null);
  const { transform, handlers, dragDistance, reset } = usePanZoom(containerRef);

  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pulseId, setPulseId] = useState<string | null>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const mounted = useRef(skipEntrance);

  useEffect(() => {
    if (skipEntrance) return;
    const t = setTimeout(() => {
      mounted.current = true;
    }, 1400);
    return () => clearTimeout(t);
  }, [skipEntrance]);

  useEffect(() => {
    setSelectedId(null);
    setHoverId(null);
    reset();
  }, [city, reset]);

  // Search jump: reset viewport, pulse the found sector (and preview it on touch).
  useEffect(() => {
    if (!highlight || highlight.city !== city) return;
    reset();
    setPulseId(highlight.id);
    if (isTouch) setSelectedId(highlight.id);
    const t = setTimeout(() => {
      setPulseId(null);
      setHighlight(null);
    }, 2600);
    return () => clearTimeout(t);
  }, [highlight, city, isTouch, reset, setHighlight]);

  const matches = useMemo(() => {
    const result: Record<string, boolean> = {};
    sectors.forEach((s) => {
      const tierOk = tierFilter === null || tierOf(s, lens) === tierFilter;
      result[s.id] = tierOk && budgetMatches(s, lens, budget);
    });
    return result;
  }, [sectors, tierFilter, lens, budget]);

  const openSector = (sector: Sector, el: Element | null) => {
    if (el) {
      const r = el.getBoundingClientRect();
      setOverlay({ x: r.left, y: r.top, w: r.width, h: r.height, color: tierColor(sector, lens) });
      setTimeout(() => navigate(`/${city}/${sector.id}`), 300);
    } else {
      navigate(`/${city}/${sector.id}`);
    }
  };

  const onShapeClick = (sector: Sector, e: ReactMouseEvent) => {
    if (dragDistance() > 8) return;
    if (isTouch && selectedId !== sector.id) {
      // Mobile: first tap previews; second tap (or "View Details") navigates.
      setSelectedId(sector.id);
      return;
    }
    openSector(sector, e.currentTarget as Element);
  };

  const selected = selectedId ? byId[selectedId] : undefined;
  const hovered = hoverId ? byId[hoverId] : undefined;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full touch-none select-none overflow-hidden bg-ink"
      {...handlers}
    >
      <svg
        className="h-full w-full pb-12 pt-2 md:pb-3 md:pl-72 md:pr-3"
        viewBox={`0 0 ${layout.viewBox.w} ${layout.viewBox.h}`}
        preserveAspectRatio="xMidYMid meet"
        onMouseMove={(e) => {
          const rect = containerRef.current?.getBoundingClientRect();
          if (rect) setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        }}
        onClick={() => {
          if (isTouch && dragDistance() <= 8) setSelectedId(null);
        }}
      >
        <g transform={`translate(${transform.x} ${transform.y}) scale(${transform.k})`}>
          {/* real city administrative outline, faint beneath the cells */}
          <polygon
            points={pointsToAttr(layout.outline)}
            fill="#0B0D11"
            stroke="#2A313D"
            strokeWidth={2}
          />

          {layout.cells.map((cell: SectorCell, i) => {
            const sector = byId[cell.id];
            if (!sector) return null;
            const color = tierColor(sector, lens);
            const isHover = hoverId === cell.id;
            const isSelected = selectedId === cell.id;
            const dim = !matches[cell.id];
            const width = bboxWidth(cell.points);
            const fontSize = Math.max(4.5, Math.min(11, width / (sector.name.length * 0.72)));
            const showLabel = width > 16;
            return (
              <motion.g
                key={cell.id}
                initial={skipEntrance ? false : { opacity: 0, scale: 0.4 }}
                animate={{ opacity: dim ? 0.14 : 1, scale: isHover ? 1.04 : 1 }}
                transition={{
                  opacity: { duration: 0.25, delay: mounted.current ? 0 : 0.4 + i * 0.006 },
                  scale: mounted.current
                    ? { type: 'spring', stiffness: 420, damping: 30 }
                    : { type: 'spring', stiffness: 120, damping: 14, delay: 0.4 + i * 0.006 },
                }}
                style={{ transformBox: 'fill-box', transformOrigin: `${cell.labelX}px ${cell.labelY}px` }}
                onMouseEnter={() => !isTouch && setHoverId(cell.id)}
                onMouseLeave={() => !isTouch && setHoverId(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onShapeClick(sector, e);
                }}
                className="cursor-pointer"
              >
                <motion.polygon
                  points={pointsToAttr(cell.points)}
                  animate={{ fill: color }}
                  transition={{ duration: 0.28 }}
                  stroke={isHover || isSelected ? '#E7EAF0' : '#0F1115'}
                  strokeWidth={isHover || isSelected ? 1.6 : 0.8}
                  strokeLinejoin="round"
                  style={{
                    filter: isHover || isSelected ? `drop-shadow(0 0 10px ${color})` : 'none',
                  }}
                />
                {pulseId === cell.id && (
                  <motion.circle
                    cx={cell.labelX}
                    cy={cell.labelY}
                    r={Math.max(10, width / 2.2)}
                    fill="none"
                    stroke="#E7EAF0"
                    strokeWidth={2}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: [0, 1, 0.2, 1, 0], scale: [0.6, 1.3, 1.1, 1.4, 1.6] }}
                    transition={{ duration: 2.4, times: [0, 0.15, 0.45, 0.7, 1] }}
                    style={{ transformBox: 'fill-box', transformOrigin: `${cell.labelX}px ${cell.labelY}px` }}
                  />
                )}
                {showLabel && (
                  <text
                    x={cell.labelX}
                    y={cell.labelY + fontSize * 0.32}
                    textAnchor="middle"
                    fontSize={fontSize}
                    className="map-sector-label"
                  >
                    {sector.name}
                  </text>
                )}
              </motion.g>
            );
          })}
        </g>

        {/* compass */}
        <g opacity={0.35} transform={`translate(${layout.viewBox.w - 34}, 40)`}>
          <circle r="16" fill="none" stroke="#2A313D" strokeWidth="1.5" />
          <path d="M0 -10 L4 6 L0 3 L-4 6 Z" fill="#8B95A5" />
          <text y="-20" textAnchor="middle" fontSize="11" fill="#8B95A5">
            N
          </text>
        </g>
      </svg>

      {/* Desktop hover tooltip */}
      <AnimatePresence>
        {!isTouch && hovered && (
          <motion.div
            key="tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute z-30 w-56 rounded-xl border border-line bg-panel/95 p-3 shadow-xl shadow-black/50 backdrop-blur-md"
            style={{
              left: Math.min(mouse.x + 16, (containerRef.current?.clientWidth ?? 400) - 240),
              top: Math.max(mouse.y - 20, 8),
            }}
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="truncate font-display text-sm font-semibold text-paper">{hovered.name}</span>
              <TierIcon tier={tierOf(hovered, lens)} size={12} />
            </div>
            <p className="text-xs text-mist">{tierMeta(tierOf(hovered, lens)).name}</p>
            <p className="mt-1.5 text-sm font-medium text-paper">
              {lens === 'rent'
                ? `2 BHK · ${rangeCompact(hovered.rent_2bhk)}/mo`
                : `${rangeCompact(hovered.buy_price_per_sqft)} / sqft`}
            </p>
            <p className="mt-1.5 text-[11px] text-mist">Click to explore →</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile tap-preview card */}
      <AnimatePresence>
        {isTouch && selected && (
          <motion.div
            key={`preview-${selected.id}`}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: 'spring', stiffness: 400, damping: 34 }}
            className="absolute inset-x-3 bottom-14 z-30 rounded-2xl border border-line bg-panel/95 p-4 shadow-2xl shadow-black/60 backdrop-blur-md md:bottom-4"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-paper">{selected.name}</h3>
                <p className="flex items-center gap-1.5 text-xs text-mist">
                  <TierIcon tier={tierOf(selected, lens)} size={10} />
                  {tierMeta(tierOf(selected, lens)).name}
                </p>
              </div>
              <button onClick={() => setSelectedId(null)} className="p-1 text-mist" aria-label="Close preview">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
            <div className="mb-3 grid grid-cols-3 gap-2 text-center">
              {(['1', '2', '3'] as const).map((b) => (
                <div key={b} className="rounded-lg bg-ink/60 px-1 py-1.5">
                  <div className="text-[10px] uppercase tracking-wide text-mist">{b} BHK</div>
                  <div className="text-xs font-medium text-paper">{rangeCompact(rentRange(selected, b))}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => openSector(selected, null)}
                className="h-9 flex-1 rounded-lg bg-tier1 text-sm font-semibold text-ink transition-transform active:scale-95"
              >
                View Details
              </button>
              <button
                onClick={() => toggleFavorite(favKey(city, selected.id))}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                  favorites.includes(favKey(city, selected.id))
                    ? 'border-[#E45C68]/60 bg-[#E45C68]/15 text-[#E45C68]'
                    : 'border-line text-mist'
                }`}
                aria-label="Toggle shortlist"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill={favorites.includes(favKey(city, selected.id)) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                  <path d="M12 21C7 16.5 3.5 13 3.5 9.2 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.5 0 4.7 1.9 4.7 4.7 0 3.8-3.5 7.3-8.5 11.8Z" />
                </svg>
              </button>
              <button
                onClick={() => toggleCompare({ city, id: selected.id })}
                className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                  compare.some((c) => c.city === city && c.id === selected.id)
                    ? 'border-tier1/60 bg-tier1/15 text-tier1'
                    : 'border-line text-mist'
                }`}
                aria-label="Toggle compare"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M8 3v18M16 3v18M3 8h10M13 16h8" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
