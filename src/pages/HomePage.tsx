import { useMemo, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CITIES, CITY_IDS } from '../data/cities';
import { ALL_SECTORS } from '../hooks/useSectorData';
import type { CityId } from '../types';
import { inrCompact } from '../utils/format';
import { TIERS } from '../utils/tiers';
import { TierIcon } from '../components/TierIcon';
import { Wordmark } from '../components/Logo';
import { CityGlyph } from '../components/CityGlyph';

/** Very stylized low-poly India silhouette for the constellation hero. */
const INDIA_PATH =
  'M38 6 L44 12 L48 22 L56 26 L64 30 L74 26 L86 30 L78 34 L68 36 L60 40 L56 50 L50 62 L44 78 L41 92 L36 76 L30 62 L22 48 L14 42 L18 34 L26 24 L32 14 Z';

const FEATURES = [
  {
    title: 'Fuzzy search',
    desc: 'Type any locality — jumps to and pulses it on the live map.',
    icon: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM20 20l-4.8-4.8',
  },
  {
    title: 'Budget filter',
    desc: 'Set what you can afford; matching localities light up instantly.',
    icon: 'M12 3v18M8 7.5h5.5a2.5 2.5 0 1 1 0 5H8m0 0h6.5a2.5 2.5 0 1 1 0 5H8',
  },
  {
    title: 'Shortlist',
    desc: 'Heart any locality across all three cities, saved to this device.',
    icon: 'M12 21C7 16.5 3.5 13 3.5 9.2 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.5 0 4.7 1.9 4.7 4.7 0 3.8-3.5 7.3-8.5 11.8Z',
  },
  {
    title: 'Compare mode',
    desc: 'Line up 2–3 localities side by side, even across cities.',
    icon: 'M8 3v18M16 3v18M3 8h10M13 16h8',
  },
];

interface Star {
  x: number;
  y: number;
  size: number;
  delay: number;
}

function cityTeasers(cityId: CityId): string[] {
  const sectors = ALL_SECTORS[cityId];
  const tier3 = sectors.filter((s) => s.tier_rent === 3);
  const teasers = [`${sectors.length} localities mapped · more coming`];
  if (tier3.length > 0) {
    const min = Math.min(...tier3.map((s) => s.rent_2bhk.min));
    const max = Math.max(...tier3.map((s) => s.rent_2bhk.max));
    teasers.push(`Corporate Blue 2 BHK sweet spot: ${inrCompact(min)}–${inrCompact(max)}/mo`);
  }
  const buyMin = Math.min(...sectors.map((s) => s.buy_price_per_sqft.min));
  const buyMax = Math.max(...sectors.map((s) => s.buy_price_per_sqft.max));
  teasers.push(`Buy spectrum: ${inrCompact(buyMin)}–${inrCompact(buyMax)} / sqft`);
  return teasers;
}

export function HomePage() {
  const navigate = useNavigate();
  const [hoveredCity, setHoveredCity] = useState<CityId | null>(null);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  const stars = useMemo<Star[]>(
    () =>
      Array.from({ length: 70 }, () => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 1,
        delay: Math.random() * 3,
      })),
    [],
  );

  const enterCity = (cityId: CityId, e: ReactMouseEvent) => {
    setZoom({ x: e.clientX, y: e.clientY });
    setTimeout(() => navigate(`/${cityId}`), 480);
  };

  const teasers = useMemo(
    () => Object.fromEntries(CITY_IDS.map((c) => [c, cityTeasers(c)])) as Record<CityId, string[]>,
    [],
  );

  return (
    <div className="min-h-full bg-ink">
      {/* ---- Cinematic constellation hero ---- */}
      <section className="relative flex h-svh flex-col overflow-hidden">
        {/* starfield */}
        <div className="absolute inset-0" aria-hidden="true">
          {stars.map((s, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-paper animate-twinkle"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.size,
                height: s.size,
                animationDelay: `${s.delay}s`,
              }}
            />
          ))}
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 55% at 62% 45%, rgba(44,95,138,0.16), transparent 60%), radial-gradient(ellipse 45% 40% at 30% 70%, rgba(46,158,143,0.10), transparent 65%), radial-gradient(ellipse 40% 35% at 78% 20%, rgba(201,162,39,0.08), transparent 65%)',
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0"
          style={{ boxShadow: 'inset 0 0 180px 40px rgba(0,0,0,0.55)' }}
          aria-hidden="true"
        />

        {/* headline */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-start px-6 pt-24 text-center lg:justify-center lg:items-start lg:pl-[8%] lg:pr-[46%] lg:pt-20 lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <Wordmark className="text-5xl sm:text-6xl lg:text-7xl" />
          </motion.div>
          <motion.h1
            className="mt-4 font-display text-2xl font-medium text-paper sm:text-3xl lg:text-4xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            Know before you go.
          </motion.h1>
          <motion.p
            className="mt-3 max-w-md text-sm text-mist sm:text-base"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            Every locality in Gurgaon, Mumbai and Bangalore, decoded into five price tiers — from
            Luxury Gold to Farmland Green. Pick a city to open its map.
          </motion.p>
          <motion.div
            className="mt-6 flex flex-wrap items-center justify-center gap-2 lg:justify-start"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {TIERS.slice(0, 5).map((t) => (
              <span
                key={t.id}
                className="flex items-center gap-1.5 rounded-full border border-line bg-panel/60 px-2.5 py-1 text-[11px] text-mist"
              >
                <TierIcon tier={t.id} size={9} />
                {t.name}
              </span>
            ))}
          </motion.div>
        </div>

        {/* constellation canvas — sits below the headline on mobile, fills the right half on desktop */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] lg:inset-0 lg:left-auto lg:h-full lg:w-[52%]">
          <svg
            className="h-full w-full"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.path
              d={INDIA_PATH}
              fill="rgba(124,139,154,0.05)"
              stroke="rgba(124,139,154,0.35)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 2, ease: 'easeInOut', delay: 0.3 }}
            />
            {/* constellation links between the three cities */}
            {[
              [CITIES.gurgaon.node, CITIES.mumbai.node],
              [CITIES.mumbai.node, CITIES.bangalore.node],
              [CITIES.bangalore.node, CITIES.gurgaon.node],
            ].map(([a, b], i) => (
              <motion.line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="rgba(201,162,39,0.35)"
                strokeWidth="1"
                strokeDasharray="3 4"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.2, delay: 1 + i * 0.3 }}
              />
            ))}
          </svg>

          {/* city portals */}
          {CITY_IDS.map((cityId, i) => {
            const meta = CITIES[cityId];
            return (
              <div
                key={cityId}
                className="pointer-events-auto absolute"
                style={{ left: `${meta.node.x}%`, top: `${meta.node.y}%`, transform: 'translate(-50%, -50%)' }}
              >
                <motion.button
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.2 + i * 0.25, type: 'spring', stiffness: 300, damping: 20 }}
                  onMouseEnter={() => setHoveredCity(cityId)}
                  onMouseLeave={() => setHoveredCity(null)}
                  onClick={(e) => enterCity(cityId, e)}
                  className="group relative flex flex-col items-center"
                  aria-label={`Explore ${meta.name}`}
                >
                  <span
                    className="absolute h-16 w-16 rounded-full animate-pulse-slow"
                    style={{ backgroundColor: meta.accent, filter: 'blur(14px)' }}
                  />
                  <CityGlyph
                    city={cityId}
                    className="relative h-9 w-9 transition-transform duration-300 group-hover:scale-125 sm:h-11 sm:w-11"
                    style={{ color: meta.accent, filter: `drop-shadow(0 0 10px ${meta.accent})` }}
                  />
                  <span className="relative mt-2.5 font-display text-sm font-semibold tracking-wide text-paper drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:text-base">
                    {meta.name}
                  </span>
                </motion.button>

                {/* hover snapshot */}
                <AnimatePresence>
                  {hoveredCity === cityId && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.18 }}
                      className="pointer-events-none absolute left-1/2 top-full z-20 mt-3 w-60 -translate-x-1/2 rounded-xl border border-line bg-panel/95 p-3 text-left shadow-xl shadow-black/50 backdrop-blur-md"
                    >
                      <p className="mb-1.5 text-xs text-mist">{meta.blurb}</p>
                      <ul className="space-y-1">
                        {teasers[cityId].map((t, j) => (
                          <li key={j} className="flex items-start gap-1.5 text-[11px] text-paper">
                            <span className="mt-1 h-1 w-1 shrink-0 rounded-full" style={{ backgroundColor: meta.accent }} />
                            {t}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* scroll hint */}
        <motion.div
          className="relative z-10 flex justify-center pb-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2 }}
        >
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.8 }}
            className="text-xs text-mist"
          >
            ↓ or browse the cities
          </motion.span>
        </motion.div>
      </section>

      {/* ---- City cards ---- */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="mb-8 text-center font-display text-2xl font-semibold text-paper sm:text-3xl">
          Every sector, <span className="text-tier1">decoded.</span>
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {CITY_IDS.map((cityId, i) => {
            const meta = CITIES[cityId];
            return (
              <motion.button
                key={cityId}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                onClick={(e) => enterCity(cityId, e)}
                className="group relative overflow-hidden rounded-2xl border border-line bg-panel p-6 text-left transition-colors hover:border-mist/40"
              >
                <span
                  className="absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-15 blur-2xl transition-opacity duration-300 group-hover:opacity-35"
                  style={{ backgroundColor: meta.accent }}
                />
                <CityGlyph
                  city={cityId}
                  className="pointer-events-none absolute -right-6 bottom-0 h-40 w-40 opacity-[0.08] transition-all duration-300 group-hover:opacity-[0.16]"
                  style={{ color: meta.accent }}
                />
                <span
                  className="relative mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl font-display text-sm font-bold text-ink"
                  style={{ backgroundColor: meta.accent }}
                >
                  {meta.short}
                </span>
                <h3 className="relative font-display text-xl font-semibold text-paper">{meta.name}</h3>
                <p className="relative mt-1 text-sm text-mist">{meta.blurb}</p>
                <ul className="relative mt-4 space-y-1.5 border-t border-line pt-4">
                  {teasers[cityId].map((t, j) => (
                    <li key={j} className="flex items-start gap-2 text-xs text-mist">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full" style={{ backgroundColor: meta.accent }} />
                      {t}
                    </li>
                  ))}
                </ul>
                <span className="relative mt-5 inline-flex items-center gap-1 text-sm font-medium transition-transform group-hover:translate-x-1" style={{ color: meta.accent }}>
                  Open the map →
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ---- Feature strip ---- */}
      <section className="border-t border-line bg-panel/30 py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="mb-10 text-center font-display text-2xl font-semibold text-paper sm:text-3xl">
            Built for the <span className="text-tier3">house hunt</span>, not just the map.
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.45, delay: i * 0.1 }}
                className="rounded-2xl border border-line bg-panel p-5"
              >
                <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-tier1/12 text-tier1">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d={f.icon} />
                  </svg>
                </span>
                <h3 className="font-display text-base font-semibold text-paper">{f.title}</h3>
                <p className="mt-1.5 text-sm text-mist">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* footer */}
      <footer className="border-t border-line py-8 text-center">
        <Wordmark className="text-xl" />
        <p className="mt-2 text-xs text-mist">
          Seed pricing is indicative, not verified market data. See each locality's confidence badge.
        </p>
      </footer>

      {/* click-to-enter zoom overlay */}
      <AnimatePresence>
        {zoom && (
          <motion.div
            key="city-zoom"
            className="fixed z-50 rounded-full bg-ink"
            style={{ left: zoom.x, top: zoom.y, width: 10, height: 10, x: '-50%', y: '-50%' }}
            initial={{ scale: 0, opacity: 0.6 }}
            animate={{ scale: 320, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.32, 0.72, 0, 1] }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
