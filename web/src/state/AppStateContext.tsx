import React, { createContext, useContext, useEffect, useState } from 'react';
import { type Garment, initialGarments } from '../data/wardrobe';

type AppState = {
  favorites: string[];
  toggleFavorite: (outfitId: string) => void;
  isFavorite: (outfitId: string) => boolean;
  wornIds: string[];
  markWorn: (outfitId: string) => void;
  garments: Garment[];
  addGarment: (garment: Omit<Garment, 'id'>) => void;
  /** Kombin id → { kombindeki asıl parça id → yerine seçilen parça id } */
  outfitSwaps: OutfitSwaps;
  swapOutfitItem: (outfitId: string, slotId: string, garmentId: string) => void;
  resetOutfitSwaps: (outfitId: string) => void;
};

export type OutfitSwaps = Record<string, Record<string, string>>;

const AppStateContext = createContext<AppState | null>(null);

const FAV_KEY = 'gardrops_favorites_v1';
const WORN_KEY = 'gardrops_worn_v1';
const GARMENTS_KEY = 'gardrops_garments_v1';
const SWAPS_KEY = 'gardrops_outfit_swaps_v1';

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAV_KEY);
      return saved ? JSON.parse(saved) : ['o1'];
    } catch {
      return ['o1'];
    }
  });

  const [wornIds, setWornIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WORN_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [garments, setGarments] = useState<Garment[]>(() => {
    try {
      const saved = localStorage.getItem(GARMENTS_KEY);
      return saved ? JSON.parse(saved) : initialGarments;
    } catch {
      return initialGarments;
    }
  });

  const [outfitSwaps, setOutfitSwaps] = useState<OutfitSwaps>(() => {
    try {
      const saved = localStorage.getItem(SWAPS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(SWAPS_KEY, JSON.stringify(outfitSwaps));
  }, [outfitSwaps]);

  useEffect(() => {
    localStorage.setItem(WORN_KEY, JSON.stringify(wornIds));
  }, [wornIds]);

  useEffect(() => {
    localStorage.setItem(GARMENTS_KEY, JSON.stringify(garments));
  }, [garments]);

  const toggleFavorite = (outfitId: string) => {
    setFavorites((prev) =>
      prev.includes(outfitId) ? prev.filter((id) => id !== outfitId) : [...prev, outfitId]
    );
  };

  const isFavorite = (outfitId: string) => favorites.includes(outfitId);

  const markWorn = (outfitId: string) => {
    setWornIds((prev) => (prev.includes(outfitId) ? prev : [...prev, outfitId]));
  };

  const addGarment = (garment: Omit<Garment, 'id'>) => {
    const newItem: Garment = {
      ...garment,
      id: `g_${Date.now()}`,
    };
    setGarments((prev) => [newItem, ...prev]);
  };

  const swapOutfitItem = (outfitId: string, slotId: string, garmentId: string) => {
    setOutfitSwaps((prev) => {
      const slots = { ...prev[outfitId] };
      // Asıl parçaya geri dönülürse o yuvadaki değişikliği sil.
      if (garmentId === slotId) {
        delete slots[slotId];
      } else {
        slots[slotId] = garmentId;
      }
      const next = { ...prev };
      if (Object.keys(slots).length === 0) {
        delete next[outfitId];
      } else {
        next[outfitId] = slots;
      }
      return next;
    });
  };

  const resetOutfitSwaps = (outfitId: string) => {
    setOutfitSwaps((prev) => {
      const next = { ...prev };
      delete next[outfitId];
      return next;
    });
  };

  return (
    <AppStateContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite,
        wornIds,
        markWorn,
        garments,
        addGarment,
        outfitSwaps,
        swapOutfitItem,
        resetOutfitSwaps,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
