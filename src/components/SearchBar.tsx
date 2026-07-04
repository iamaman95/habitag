import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CityId } from '../types';
import { useSectorData } from '../hooks/useSectorData';
import { useAppStore } from '../store/useAppStore';
import { fuzzyScore } from '../utils/fuzzy';
import { tierOf } from '../utils/tiers';
import { TierIcon } from './TierIcon';

/** Fuzzy search across the active city's localities; selecting jumps + pulses on the map. */
export function SearchBar({ city }: { city: CityId }) {
  const { sectors } = useSectorData(city);
  const lens = useAppStore((s) => s.lens);
  const setHighlight = useAppStore((s) => s.setHighlight);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => setQuery(''), [city]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return sectors
      .map((s) => ({ sector: s, score: fuzzyScore(query, s.name) }))
      .filter((r) => r.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [query, sectors]);

  const select = (id: string) => {
    setHighlight({ city, id, ts: Date.now() });
    setQuery('');
    setOpen(false);
    inputRef.current?.blur();
  };

  return (
    <div className="relative w-36 sm:w-52 md:w-64">
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 stroke-mist"
        fill="none"
        strokeWidth="2.4"
        strokeLinecap="round"
      >
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m20 20-4.8-4.8" />
      </svg>
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results.length > 0) select(results[0].sector.id);
          if (e.key === 'Escape') setOpen(false);
        }}
        placeholder="Search locality…"
        className="w-full rounded-lg border border-line bg-panel py-1.5 pl-8 pr-2 text-sm text-paper placeholder:text-mist/60 outline-none transition-colors focus:border-tier1/60"
      />
      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-lg border border-line bg-panel shadow-xl shadow-black/50"
          >
            {results.map(({ sector }) => (
              <li key={sector.id}>
                <button
                  onMouseDown={(e) => {
                    e.preventDefault();
                    select(sector.id);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-paper transition-colors hover:bg-panel2"
                >
                  <TierIcon tier={tierOf(sector, lens)} size={10} />
                  <span className="truncate">{sector.name}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
