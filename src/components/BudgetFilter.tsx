import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Bhk, Sector } from '../types';
import { useAppStore } from '../store/useAppStore';
import { inrCompact } from '../utils/format';
import { rentRange } from '../utils/tiers';

const BHKS: Bhk[] = ['1', '2', '3'];

export function budgetMatches(
  sector: Sector,
  lens: 'rent' | 'buy',
  budget: { enabled: boolean; bhk: Bhk; rentMax: number; buyMax: number },
): boolean {
  if (!budget.enabled) return true;
  if (lens === 'rent') return rentRange(sector, budget.bhk).min <= budget.rentMax;
  return sector.buy_price_per_sqft.min <= budget.buyMax;
}

/** "Show me what I can afford" — slider that dims out-of-budget sectors live. */
export function BudgetFilter({ sectors }: { sectors: Sector[] }) {
  const lens = useAppStore((s) => s.lens);
  const budget = useAppStore((s) => s.budget);
  const setBudget = useAppStore((s) => s.setBudget);
  const [open, setOpen] = useState(false);

  const matching = sectors.filter((s) => budgetMatches(s, lens, budget)).length;
  const isRent = lens === 'rent';
  const value = isRent ? budget.rentMax : budget.buyMax;
  const min = isRent ? 5000 : 2000;
  const max = isRent ? 200000 : 80000;
  const step = isRent ? 1000 : 500;

  return (
    <div className="pointer-events-auto absolute right-3 top-3 z-20 flex flex-col items-end">
      <button
        onClick={() => setOpen(!open)}
        className={`flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium shadow-lg shadow-black/30 backdrop-blur-md transition-colors ${
          budget.enabled
            ? 'border-tier1/60 bg-tier1/15 text-tier1'
            : 'border-line bg-panel/90 text-mist hover:text-paper'
        }`}
      >
        <span className="font-display">₹</span>
        Budget
        {budget.enabled && (
          <span className="rounded-full bg-tier1/20 px-1.5 text-[11px] tabular-nums">
            {matching}/{sectors.length}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="mt-2 w-72 rounded-xl border border-line bg-panel/95 p-4 shadow-xl shadow-black/50 backdrop-blur-md"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-paper">
                {isRent ? 'Max monthly rent' : 'Max price / sq ft'}
              </span>
              <button
                role="switch"
                aria-checked={budget.enabled}
                onClick={() => setBudget({ enabled: !budget.enabled })}
                className={`relative h-5 w-9 rounded-full transition-colors ${budget.enabled ? 'bg-tier1' : 'bg-line'}`}
              >
                <span
                  className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-paper transition-transform"
                  style={{ transform: budget.enabled ? 'translateX(16px)' : 'translateX(0)' }}
                />
              </button>
            </div>

            {isRent && (
              <div className="mb-3 flex gap-1 rounded-lg border border-line bg-ink/50 p-0.5">
                {BHKS.map((b) => (
                  <button
                    key={b}
                    onClick={() => setBudget({ bhk: b })}
                    className={`flex-1 rounded-md py-1 text-xs font-medium transition-colors ${
                      budget.bhk === b ? 'bg-panel2 text-paper' : 'text-mist hover:text-paper'
                    }`}
                  >
                    {b} BHK
                  </button>
                ))}
              </div>
            )}

            <input
              type="range"
              className="ht-slider"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBudget(isRent ? { rentMax: v, enabled: true } : { buyMax: v, enabled: true });
              }}
              aria-label={isRent ? 'Maximum monthly rent' : 'Maximum price per square foot'}
            />
            <div className="mt-2 flex items-center justify-between text-xs text-mist">
              <span>{inrCompact(min)}</span>
              <span className="font-display text-base font-semibold text-tier1">
                {inrCompact(value)}
                <span className="ml-0.5 text-[10px] font-normal text-mist">{isRent ? '/mo' : '/sqft'}</span>
              </span>
              <span>{inrCompact(max)}</span>
            </div>
            {budget.enabled && (
              <p className="mt-2 text-center text-xs text-mist">
                <span className="font-semibold text-paper">{matching}</span> of {sectors.length} localities within
                budget{isRent ? ` for a ${budget.bhk} BHK` : ''}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
