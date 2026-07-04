import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CITIES, CITY_IDS, isCityId } from '../data/cities';
import type { CityId, Lens } from '../types';
import { useAppStore } from '../store/useAppStore';
import { Monogram, Wordmark } from './Logo';

function activeCityFromPath(pathname: string): CityId | null {
  const seg = pathname.split('/')[1];
  return isCityId(seg) ? seg : null;
}

const LENSES: Lens[] = ['rent', 'buy'];

export function NavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeCity = activeCityFromPath(location.pathname);
  const onHome = location.pathname === '/';

  const lens = useAppStore((s) => s.lens);
  const setLens = useAppStore((s) => s.setLens);
  const compare = useAppStore((s) => s.compare);
  const favorites = useAppStore((s) => s.favorites);
  const setShortlistOpen = useAppStore((s) => s.setShortlistOpen);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 h-14 border-b backdrop-blur-md transition-colors ${
        onHome ? 'border-transparent bg-ink/30' : 'border-line bg-ink/85'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1600px] items-center gap-1 overflow-x-auto px-1.5 [scrollbar-width:none] sm:gap-3 sm:overflow-visible sm:px-5">
        <Link to="/" className="group flex shrink-0 items-center gap-2" aria-label="HabiTag home">
          <Monogram size={30} />
          <Wordmark className="hidden text-lg lg:block" />
        </Link>

        {/* City switcher */}
        <nav className="flex items-center gap-0.5 rounded-full border border-line bg-panel/70 p-0.5 sm:ml-4">
          {CITY_IDS.map((id) => {
            const active = activeCity === id;
            return (
              <button
                key={id}
                onClick={() => navigate(`/${id}`)}
                className={`relative rounded-full px-1.5 py-1 text-[11px] font-medium transition-colors sm:px-3.5 sm:text-sm ${
                  active ? 'text-ink' : 'text-mist hover:text-paper'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="city-pill"
                    className="absolute inset-0 rounded-full bg-paper"
                    transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                  />
                )}
                <span className="relative hidden md:inline">{CITIES[id].name}</span>
                <span className="relative md:hidden">{CITIES[id].short}</span>
              </button>
            );
          })}
        </nav>

        {/* Rent / Buy lens toggle */}
        {!onHome && (
          <div className="flex items-center gap-0.5 rounded-full border border-line bg-panel/70 p-0.5">
            {LENSES.map((l) => {
              const active = lens === l;
              return (
                <button
                  key={l}
                  onClick={() => setLens(l)}
                  className={`relative rounded-full px-1.5 py-1 text-[11px] font-medium capitalize transition-colors sm:px-3.5 sm:text-sm ${
                    active ? 'text-ink' : 'text-mist hover:text-paper'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lens-pill"
                      className="absolute inset-0 rounded-full bg-tier1"
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                    />
                  )}
                  <span className="relative">{l}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {/* Compare */}
          <Link
            to="/compare"
            className={`relative flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-1.5 text-xs font-medium transition-colors sm:px-2.5 sm:text-sm ${
              location.pathname === '/compare'
                ? 'border-tier1/60 bg-tier1/10 text-tier1'
                : 'border-line bg-panel/70 text-mist hover:text-paper'
            }`}
            aria-label="Comparison mode"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M8 3v18M16 3v18M3 8h10M13 16h8" />
            </svg>
            <span className="hidden lg:inline">Compare</span>
            {compare.length > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-tier1 px-1 text-[10px] font-bold text-ink">
                {compare.length}
              </span>
            )}
          </Link>

          {/* Shortlist */}
          <button
            onClick={() => setShortlistOpen(true)}
            className="relative flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-panel/70 px-1.5 text-xs font-medium text-mist transition-colors hover:text-paper sm:px-2.5 sm:text-sm"
            aria-label="My shortlist"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <path d="M12 21C7 16.5 3.5 13 3.5 9.2 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.5 0 4.7 1.9 4.7 4.7 0 3.8-3.5 7.3-8.5 11.8Z" />
            </svg>
            <span className="hidden lg:inline">Shortlist</span>
            {favorites.length > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E45C68] px-1 text-[10px] font-bold text-ink">
                {favorites.length}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
