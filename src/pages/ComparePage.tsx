import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend as ChartLegend,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CITIES, CITY_IDS } from '../data/cities';
import { getSector } from '../hooks/useSectorData';
import { useAppStore } from '../store/useAppStore';
import { inr, inrCompact, rangeCompact } from '../utils/format';
import { mid, rentRange, tierMeta, tierOf } from '../utils/tiers';
import { TierIcon } from '../components/TierIcon';
import type { Bhk } from '../types';

const PALETTE = ['#C9A227', '#2C5F8A', '#2E9E8F'];
const BHKS: Bhk[] = ['1', '2', '3'];

export function ComparePage() {
  const compare = useAppStore((s) => s.compare);
  const toggleCompare = useAppStore((s) => s.toggleCompare);
  const clearCompare = useAppStore((s) => s.clearCompare);
  const lens = useAppStore((s) => s.lens);

  useEffect(() => {
    document.title = 'Compare · HabiTag';
  }, []);

  const entries = useMemo(
    () =>
      compare
        .map((c) => {
          const sector = getSector(c.city, c.id);
          return sector ? { ...c, sector } : null;
        })
        .filter((e): e is NonNullable<typeof e> => e !== null),
    [compare],
  );

  const rentChart = useMemo(
    () =>
      BHKS.map((b) => {
        const row: Record<string, number | string> = { bhk: `${b} BHK` };
        entries.forEach((e) => {
          row[e.sector.name] = mid(rentRange(e.sector, b));
        });
        return row;
      }),
    [entries],
  );

  const buyChart = useMemo(() => {
    const row: Record<string, number | string> = { metric: 'Buy ₹/sqft' };
    entries.forEach((e) => {
      row[e.sector.name] = mid(e.sector.buy_price_per_sqft);
    });
    return [row];
  }, [entries]);

  const chartTooltipStyle = {
    background: '#161A21',
    border: '1px solid #2A313D',
    borderRadius: 10,
    color: '#E7EAF0',
    fontSize: 13,
  } as const;

  return (
    <motion.div
      className="mx-auto min-h-full max-w-6xl px-5 pb-16 pt-20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-paper sm:text-3xl">Comparison mode</h1>
          <p className="mt-1 text-sm text-mist">
            Side-by-side across cities · {entries.length}/3 selected
          </p>
        </div>
        {entries.length > 0 && (
          <button onClick={clearCompare} className="rounded-lg border border-line bg-panel px-3 py-1.5 text-sm text-mist transition-colors hover:text-paper">
            Clear all
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line py-20 text-center">
          <svg viewBox="0 0 24 24" className="mb-3 h-10 w-10 stroke-line" fill="none" strokeWidth="1.5" strokeLinecap="round">
            <path d="M8 3v18M16 3v18M3 8h10M13 16h8" />
          </svg>
          <p className="max-w-sm text-sm text-mist">
            Nothing to compare yet. Open any locality and hit <span className="text-paper">"Add to Compare"</span> —
            you can line up two or three, even across cities.
          </p>
          <div className="mt-5 flex gap-2">
            {CITY_IDS.map((c) => (
              <Link key={c} to={`/${c}`} className="rounded-lg border border-line bg-panel px-3.5 py-1.5 text-sm text-mist transition-colors hover:border-mist/50 hover:text-paper">
                {CITIES[c].name} →
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* comparison cards */}
          <div className={`grid gap-4 ${entries.length === 1 ? 'md:grid-cols-1 md:max-w-sm' : entries.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
            {entries.map((e, i) => {
              const tier = tierOf(e.sector, lens);
              const meta = tierMeta(tier);
              return (
                <motion.div
                  key={`${e.city}:${e.id}`}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                  className="relative overflow-hidden rounded-2xl border border-line bg-panel p-5"
                >
                  <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: PALETTE[i] }} />
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-mist">{CITIES[e.city].name}</span>
                      <Link to={`/${e.city}/${e.id}`} className="block font-display text-lg font-semibold text-paper hover:underline">
                        {e.sector.name}
                      </Link>
                    </div>
                    <button
                      onClick={() => toggleCompare({ city: e.city, id: e.id })}
                      className="rounded-lg p-1.5 text-mist transition-colors hover:bg-panel2 hover:text-paper"
                      aria-label={`Remove ${e.sector.name}`}
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                        <path d="M6 6l12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </div>

                  <div className="mt-2 flex items-center gap-1.5 text-xs" style={{ color: meta.color }}>
                    <TierIcon tier={tier} size={11} />
                    {meta.name}
                    <span className="text-mist">· {e.sector.data_confidence} confidence</span>
                  </div>

                  <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                    {BHKS.map((b) => (
                      <div key={b} className="flex justify-between">
                        <dt className="text-mist">{b} BHK rent</dt>
                        <dd className="font-medium text-paper">{rangeCompact(rentRange(e.sector, b))}/mo</dd>
                      </div>
                    ))}
                    <div className="flex justify-between">
                      <dt className="text-mist">Buy ₹/sqft</dt>
                      <dd className="font-medium text-paper">{rangeCompact(e.sector.buy_price_per_sqft)}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-mist">{e.sector.notes}</p>
                </motion.div>
              );
            })}
          </div>

          {/* charts */}
          <motion.div
            className="mt-8 grid gap-4 lg:grid-cols-[2fr_1fr]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="rounded-2xl border border-line bg-panel p-5">
              <h2 className="mb-4 font-display text-base font-semibold text-paper">Monthly rent (range midpoints)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rentChart} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2A313D" vertical={false} />
                    <XAxis dataKey="bhk" stroke="#8B95A5" fontSize={12} tickLine={false} axisLine={{ stroke: '#2A313D' }} />
                    <YAxis stroke="#8B95A5" fontSize={12} tickFormatter={(v: number) => inrCompact(v)} tickLine={false} axisLine={false} width={56} />
                    <ChartTooltip cursor={{ fill: 'rgba(231,234,240,0.04)' }} formatter={(value) => inr(Number(value))} contentStyle={chartTooltipStyle} />
                    <ChartLegend wrapperStyle={{ fontSize: 12 }} />
                    {entries.map((e, i) => (
                      <Bar key={e.id} dataKey={e.sector.name} fill={PALETTE[i]} radius={[6, 6, 0, 0]} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-panel p-5">
              <h2 className="mb-4 font-display text-base font-semibold text-paper">Buy price / sqft</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={buyChart} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2A313D" vertical={false} />
                    <XAxis dataKey="metric" stroke="#8B95A5" fontSize={12} tickLine={false} axisLine={{ stroke: '#2A313D' }} />
                    <YAxis stroke="#8B95A5" fontSize={12} tickFormatter={(v: number) => inrCompact(v)} tickLine={false} axisLine={false} width={56} />
                    <ChartTooltip cursor={{ fill: 'rgba(231,234,240,0.04)' }} formatter={(value) => inr(Number(value))} contentStyle={chartTooltipStyle} />
                    {entries.map((e, i) => (
                      <Bar key={e.id} dataKey={e.sector.name} fill={PALETTE[i]} radius={[6, 6, 0, 0]} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
