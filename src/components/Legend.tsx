import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Sector } from '../types';
import { useAppStore } from '../store/useAppStore';
import { TIERS, tierOf } from '../utils/tiers';
import { TierIcon } from './TierIcon';

/**
 * Interactive tier legend: click a tier to isolate it on the map.
 * Desktop: floating panel bottom-left. Mobile: collapsible bottom sheet.
 */
export function Legend({ sectors }: { sectors: Sector[] }) {
  const lens = useAppStore((s) => s.lens);
  const tierFilter = useAppStore((s) => s.tierFilter);
  const toggleTierFilter = useAppStore((s) => s.toggleTierFilter);
  const [mobileOpen, setMobileOpen] = useState(false);

  const counts = new Map<number, number>();
  sectors.forEach((s) => {
    const t = tierOf(s, lens);
    counts.set(t, (counts.get(t) ?? 0) + 1);
  });

  const items = (
    <ul className="space-y-0.5">
      {TIERS.map((t) => {
        const active = tierFilter === t.id;
        const dimmed = tierFilter !== null && !active;
        return (
          <li key={t.id}>
            <button
              onClick={() => toggleTierFilter(t.id)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-all ${
                active ? 'bg-panel2 ring-1 ring-line' : 'hover:bg-panel2/60'
              } ${dimmed ? 'opacity-40' : ''}`}
            >
              <TierIcon tier={t.id} size={13} />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium leading-tight text-paper">{t.name}</span>
                <span className="block text-[11px] leading-tight text-mist">{t.range}</span>
              </span>
              <span className="text-[11px] tabular-nums text-mist">{counts.get(t.id) ?? 0}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Desktop panel */}
      <div className="pointer-events-auto absolute bottom-4 left-4 z-20 hidden w-64 rounded-xl border border-line bg-panel/90 p-3 shadow-xl shadow-black/40 backdrop-blur-md md:block">
        <div className="mb-2 flex items-center justify-between px-1">
          <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-mist">
            Tier legend · {lens}
          </h3>
          {tierFilter !== null && (
            <button onClick={() => toggleTierFilter(tierFilter)} className="text-[11px] text-tier1 hover:underline">
              Clear
            </button>
          )}
        </div>
        {items}
      </div>

      {/* Mobile bottom sheet */}
      <div className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 md:hidden">
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
              className="rounded-t-2xl border-t border-line bg-panel/95 p-3 pb-5 shadow-2xl shadow-black/60 backdrop-blur-md"
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-mist">
                  Tier legend · {lens}
                </h3>
                <button onClick={() => setMobileOpen(false)} className="p-1 text-mist" aria-label="Close legend">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                    <path d="m6 15 6-6 6 6" transform="rotate(180 12 12)" />
                  </svg>
                </button>
              </div>
              {items}
            </motion.div>
          )}
        </AnimatePresence>
        {!mobileOpen && (
          <button
            onClick={() => setMobileOpen(true)}
            className="flex w-full items-center justify-center gap-2 border-t border-line bg-panel/95 py-2.5 backdrop-blur-md"
            aria-label="Open legend"
          >
            <span className="flex items-center gap-1.5">
              {TIERS.map((t) => (
                <TierIcon key={t.id} tier={t.id} size={9} />
              ))}
            </span>
            <span className="text-xs font-medium text-mist">Legend</span>
            {tierFilter !== null && <span className="h-1.5 w-1.5 rounded-full bg-tier1" />}
          </button>
        )}
      </div>
    </>
  );
}
