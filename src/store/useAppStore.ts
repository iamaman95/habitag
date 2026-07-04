import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Bhk, CityId, Lens, TierId } from '../types';

export interface CompareItem {
  city: CityId;
  id: string;
}

/** Screen-space rect of a clicked sector, used for the shared-element expand overlay. */
export interface OverlayRect {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

export interface Highlight {
  city: CityId;
  id: string;
  ts: number;
}

export interface BudgetState {
  enabled: boolean;
  bhk: Bhk;
  rentMax: number;
  buyMax: number;
}

interface AppState {
  lens: Lens;
  setLens: (lens: Lens) => void;

  tierFilter: TierId | null;
  toggleTierFilter: (tier: TierId) => void;
  clearTierFilter: () => void;

  budget: BudgetState;
  setBudget: (patch: Partial<BudgetState>) => void;

  favorites: string[];
  toggleFavorite: (key: string) => void;

  compare: CompareItem[];
  toggleCompare: (item: CompareItem) => void;
  clearCompare: () => void;

  shortlistOpen: boolean;
  setShortlistOpen: (open: boolean) => void;

  highlight: Highlight | null;
  setHighlight: (h: Highlight | null) => void;

  overlay: OverlayRect | null;
  setOverlay: (o: OverlayRect | null) => void;

  /** cities that have already played the float-land-shatter entry this session (not persisted) */
  introSeen: Partial<Record<CityId, boolean>>;
  markIntroSeen: (city: CityId) => void;
}

export const favKey = (city: CityId, id: string): string => `${city}:${id}`;

export const MAX_COMPARE = 3;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      lens: 'rent',
      setLens: (lens) => set({ lens }),

      tierFilter: null,
      toggleTierFilter: (tier) => set({ tierFilter: get().tierFilter === tier ? null : tier }),
      clearTierFilter: () => set({ tierFilter: null }),

      budget: { enabled: false, bhk: '2', rentMax: 30000, buyMax: 10000 },
      setBudget: (patch) => set({ budget: { ...get().budget, ...patch } }),

      favorites: [],
      toggleFavorite: (key) =>
        set({
          favorites: get().favorites.includes(key)
            ? get().favorites.filter((f) => f !== key)
            : [...get().favorites, key],
        }),

      compare: [],
      toggleCompare: (item) => {
        const cur = get().compare;
        const exists = cur.some((c) => c.city === item.city && c.id === item.id);
        if (exists) {
          set({ compare: cur.filter((c) => !(c.city === item.city && c.id === item.id)) });
        } else if (cur.length < MAX_COMPARE) {
          set({ compare: [...cur, item] });
        }
      },
      clearCompare: () => set({ compare: [] }),

      shortlistOpen: false,
      setShortlistOpen: (open) => set({ shortlistOpen: open }),

      highlight: null,
      setHighlight: (h) => set({ highlight: h }),

      overlay: null,
      setOverlay: (o) => set({ overlay: o }),

      introSeen: {},
      markIntroSeen: (city) => set({ introSeen: { ...get().introSeen, [city]: true } }),
    }),
    {
      name: 'habitag-v1',
      partialize: (s) => ({ favorites: s.favorites, compare: s.compare, lens: s.lens }),
    },
  ),
);
