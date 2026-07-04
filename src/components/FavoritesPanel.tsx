import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CITY_IDS, CITIES } from '../data/cities';
import { ALL_SECTORS } from '../hooks/useSectorData';
import { favKey, useAppStore } from '../store/useAppStore';
import { rangeCompact, inrCompact } from '../utils/format';
import { tierOf } from '../utils/tiers';
import { TierIcon } from './TierIcon';

/** "My Shortlist" slide-over — favorites across all three cities, stored locally. */
export function FavoritesPanel() {
  const open = useAppStore((s) => s.shortlistOpen);
  const setOpen = useAppStore((s) => s.setShortlistOpen);
  const favorites = useAppStore((s) => s.favorites);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const lens = useAppStore((s) => s.lens);
  const navigate = useNavigate();

  const groups = CITY_IDS.map((cityId) => ({
    city: CITIES[cityId],
    sectors: ALL_SECTORS[cityId].filter((s) => favorites.includes(favKey(cityId, s.id))),
  })).filter((g) => g.sectors.length > 0);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="shortlist-backdrop"
            className="fixed inset-0 z-40 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            key="shortlist-panel"
            className="fixed bottom-0 right-0 top-0 z-50 flex w-full max-w-sm flex-col border-l border-line bg-panel shadow-2xl shadow-black/60"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 40 }}
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
              <h2 className="font-display text-lg font-semibold text-paper">My Shortlist</h2>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-mist hover:bg-panel2 hover:text-paper" aria-label="Close shortlist">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {groups.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                  <svg viewBox="0 0 24 24" className="h-10 w-10 stroke-line" fill="none" strokeWidth="1.5" strokeLinejoin="round">
                    <path d="M12 21C7 16.5 3.5 13 3.5 9.2 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.5 0 4.7 1.9 4.7 4.7 0 3.8-3.5 7.3-8.5 11.8Z" />
                  </svg>
                  <p className="text-sm text-mist">
                    Nothing shortlisted yet. Tap the heart on any locality to save it here.
                  </p>
                </div>
              ) : (
                groups.map(({ city, sectors }) => (
                  <div key={city.id} className="mb-4">
                    <h3 className="mb-1.5 px-2 font-display text-xs font-semibold uppercase tracking-wider text-mist">
                      {city.name}
                    </h3>
                    <ul className="space-y-1">
                      {sectors.map((s) => (
                        <li key={s.id}>
                          <div className="group flex items-center gap-2.5 rounded-xl border border-line/60 bg-panel2/50 px-3 py-2.5 transition-colors hover:border-line hover:bg-panel2">
                            <TierIcon tier={tierOf(s, lens)} size={12} />
                            <button
                              className="min-w-0 flex-1 text-left"
                              onClick={() => {
                                setOpen(false);
                                navigate(`/${city.id}/${s.id}`);
                              }}
                            >
                              <span className="block truncate text-sm font-medium text-paper">{s.name}</span>
                              <span className="block text-xs text-mist">
                                {lens === 'rent'
                                  ? `2 BHK ${rangeCompact(s.rent_2bhk)}/mo`
                                  : `${rangeCompact(s.buy_price_per_sqft)}/sqft · ~${inrCompact(s.buy_price_per_sqft.min * 1000)}+ for 1000 sqft`}
                              </span>
                            </button>
                            <button
                              onClick={() => toggleFavorite(favKey(city.id, s.id))}
                              className="rounded-lg p-1.5 text-[#E45C68] opacity-70 transition-opacity hover:opacity-100"
                              aria-label={`Remove ${s.name} from shortlist`}
                            >
                              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                                <path d="M12 21C7 16.5 3.5 13 3.5 9.2 3.5 6.4 5.7 4.5 8.2 4.5c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.5 0 4.7 1.9 4.7 4.7 0 3.8-3.5 7.3-8.5 11.8Z" />
                              </svg>
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
