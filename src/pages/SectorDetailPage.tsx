import { useEffect, useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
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
import { isCityId } from '../data/cities';
import { useSectorData } from '../hooks/useSectorData';
import { useCountUp } from '../hooks/useCountUp';
import { favKey, useAppStore, MAX_COMPARE } from '../store/useAppStore';
import { generateListingLinks } from '../utils/listingLinks';
import { inr, inrCompact } from '../utils/format';
import { mid, rentRange, tierColor, tierMeta, tierOf } from '../utils/tiers';
import { TierIcon } from '../components/TierIcon';
import type { Bhk, PriceRange, Sector } from '../types';

const CONFIDENCE_STYLE: Record<Sector['data_confidence'], string> = {
  high: 'border-tier4/50 bg-tier4/10 text-tier4',
  medium: 'border-tier1/50 bg-tier1/10 text-tier1',
  low: 'border-mist/40 bg-mist/10 text-mist',
};

const LINK_BADGE: Record<string, { label: string; cls: string }> = {
  'direct-verified': { label: 'Direct · verified', cls: 'border-tier4/50 bg-tier4/10 text-tier4' },
  'direct-assumed': { label: 'Direct · pattern assumed', cls: 'border-tier1/50 bg-tier1/10 text-tier1' },
  search: { label: 'Google search fallback', cls: 'border-line bg-panel2 text-mist' },
};

function RangeStat({ label, range, suffix, delay }: { label: string; range: PriceRange; suffix: string; delay: number }) {
  const min = useCountUp(range.min);
  const max = useCountUp(range.max);
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className="rounded-2xl border border-line bg-panel p-4"
    >
      <div className="text-xs font-medium uppercase tracking-wider text-mist">{label}</div>
      <div className="mt-1.5 font-display text-lg font-semibold text-paper sm:text-xl">
        {inr(min)} <span className="text-mist">–</span> {inr(max)}
      </div>
      <div className="text-[11px] text-mist">{suffix}</div>
    </motion.div>
  );
}

const BHKS: Bhk[] = ['1', '2', '3'];

export function SectorDetailPage() {
  const { city, sectorId } = useParams();
  const valid = isCityId(city);
  const { sectors, byId, city: cityMeta } = useSectorData(valid ? city : 'gurgaon');
  const sector = sectorId ? byId[sectorId] : undefined;

  const lens = useAppStore((s) => s.lens);
  const setOverlay = useAppStore((s) => s.setOverlay);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const compare = useAppStore((s) => s.compare);
  const toggleCompare = useAppStore((s) => s.toggleCompare);

  // Let the shared-element overlay settle over the hero, then fade it out.
  useEffect(() => {
    const t = setTimeout(() => setOverlay(null), 120);
    return () => clearTimeout(t);
  }, [setOverlay]);

  useEffect(() => {
    if (sector) document.title = `${sector.name} · ${cityMeta.name} · HabiTag`;
  }, [sector, cityMeta.name]);

  const chartData = useMemo(() => {
    if (!sector) return [];
    return BHKS.map((b) => {
      const cityAvg = Math.round(sectors.reduce((acc, s) => acc + mid(rentRange(s, b)), 0) / sectors.length);
      return { bhk: `${b} BHK`, [sector.name]: mid(rentRange(sector, b)), 'City average': cityAvg };
    });
  }, [sector, sectors]);

  if (!valid) return <Navigate to="/" replace />;
  if (!sector) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3 pt-14">
        <p className="text-mist">That locality isn't in the {cityMeta.name} dataset yet.</p>
        <Link to={`/${city}`} className="text-tier1 hover:underline">
          ← Back to the {cityMeta.name} map
        </Link>
      </div>
    );
  }

  const tier = tierOf(sector, lens);
  const color = tierColor(sector, lens);
  const fav = favorites.includes(favKey(city, sector.id));
  const inCompare = compare.some((c) => c.city === city && c.id === sector.id);
  const compareFull = !inCompare && compare.length >= MAX_COMPARE;
  const links = generateListingLinks(city, sector, lens);
  const buyAvg = Math.round(sectors.reduce((acc, s) => acc + mid(s.buy_price_per_sqft), 0) / sectors.length);
  const buyDelta = Math.round(((mid(sector.buy_price_per_sqft) - buyAvg) / buyAvg) * 100);

  return (
    <motion.div
      className="min-h-full pb-16 pt-14"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* hero band in tier color */}
      <div
        className="border-b border-line"
        style={{ background: `linear-gradient(180deg, ${color}33 0%, ${color}14 55%, transparent 100%)` }}
      >
        <div className="mx-auto max-w-5xl px-5 pb-8 pt-6">
          <Link to={`/${city}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-mist transition-colors hover:text-paper">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M15 6l-6 6 6 6" />
            </svg>
            {cityMeta.name} map
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <motion.h1
                className="font-display text-3xl font-bold text-paper sm:text-4xl"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                {sector.name}
              </motion.h1>
              <motion.div
                className="mt-2.5 flex flex-wrap items-center gap-2"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.18 }}
              >
                <span
                  className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
                  style={{ borderColor: `${color}80`, backgroundColor: `${color}22`, color }}
                >
                  <TierIcon tier={tier} size={10} />
                  Tier {tier || '–'} · {tierMeta(tier).name}
                </span>
                <span className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${CONFIDENCE_STYLE[sector.data_confidence]}`}>
                  {sector.data_confidence} confidence
                </span>
                <span className="text-xs text-mist">{sector.notes}</span>
              </motion.div>
            </div>

            <motion.div
              className="flex items-center gap-2"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.24 }}
            >
              <button
                onClick={() => toggleFavorite(favKey(city, sector.id))}
                className={`flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-all active:scale-95 ${
                  fav ? 'border-[#E45C68]/60 bg-[#E45C68]/15 text-[#E45C68]' : 'border-line bg-panel text-mist hover:text-paper'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill={fav ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                  <path d="M12 21C7 16.5 3.5 13 3.5 9.2 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.5 0 4.7 1.9 4.7 4.7 0 3.8-3.5 7.3-8.5 11.8Z" />
                </svg>
                {fav ? 'Shortlisted' : 'Shortlist'}
              </button>
              <button
                onClick={() => toggleCompare({ city, id: sector.id })}
                disabled={compareFull}
                className={`flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-all active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${
                  inCompare ? 'border-tier1/60 bg-tier1/15 text-tier1' : 'border-line bg-panel text-mist hover:text-paper'
                }`}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M8 3v18M16 3v18M3 8h10M13 16h8" />
                </svg>
                {inCompare ? 'In comparison' : compareFull ? 'Compare full' : 'Add to Compare'}
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-5">
        {/* stat cards */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <RangeStat label="1 BHK rent" range={sector.rent_1bhk} suffix="per month" delay={0.05} />
          <RangeStat label="2 BHK rent" range={sector.rent_2bhk} suffix="per month" delay={0.12} />
          <RangeStat label="3 BHK rent" range={sector.rent_3bhk} suffix="per month" delay={0.19} />
          <RangeStat
            label="Buy price"
            range={sector.buy_price_per_sqft}
            suffix={`per sq ft · ${buyDelta >= 0 ? `${buyDelta}% above` : `${Math.abs(buyDelta)}% below`} city average`}
            delay={0.26}
          />
        </div>

        {/* chart */}
        <motion.section
          className="mt-10 rounded-2xl border border-line bg-panel p-5"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="mb-1 font-display text-lg font-semibold text-paper">
            Rent vs the {cityMeta.name} average
          </h2>
          <p className="mb-4 text-xs text-mist">Midpoint of each range, across all mapped localities.</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A313D" vertical={false} />
                <XAxis dataKey="bhk" stroke="#8B95A5" fontSize={12} tickLine={false} axisLine={{ stroke: '#2A313D' }} />
                <YAxis stroke="#8B95A5" fontSize={12} tickFormatter={(v: number) => inrCompact(v)} tickLine={false} axisLine={false} width={56} />
                <ChartTooltip
                  cursor={{ fill: 'rgba(231,234,240,0.04)' }}
                  formatter={(value) => inr(Number(value))}
                  contentStyle={{ background: '#161A21', border: '1px solid #2A313D', borderRadius: 10, color: '#E7EAF0', fontSize: 13 }}
                />
                <ChartLegend wrapperStyle={{ fontSize: 12, color: '#8B95A5' }} />
                <Bar dataKey={sector.name} fill={color} radius={[6, 6, 0, 0]} />
                <Bar dataKey="City average" fill="#3A4350" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        {/* listing links */}
        <motion.section
          className="mt-10"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="mb-1 font-display text-lg font-semibold text-paper">
            Browse live listings <span className="capitalize text-mist">· {lens}</span>
          </h2>
          <p className="mb-4 text-xs text-mist">
            Direct links verified for Gurgaon; Mumbai/Bangalore patterns are assumed and flagged. Others fall back to
            a Google search. Links open on the platform — HabiTag hosts no listings.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((link, i) => (
              <motion.a
                key={link.platform}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.06 }}
                whileHover={{ y: -4 }}
                className="group rounded-xl border border-line bg-panel p-4 shadow-transparent transition-shadow hover:shadow-lg hover:shadow-black/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-paper">{link.platform}</span>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 stroke-mist transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" fill="none" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </div>
                <p className="mt-1 truncate text-xs text-mist">{link.label}</p>
                <span className={`mt-3 inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${LINK_BADGE[link.kind].cls}`}>
                  {LINK_BADGE[link.kind].label}
                </span>
              </motion.a>
            ))}
          </div>
        </motion.section>
      </div>
    </motion.div>
  );
}
