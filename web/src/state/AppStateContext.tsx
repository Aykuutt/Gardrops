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
};

const AppStateContext = createContext<AppState | null>(null);

const FAV_KEY = 'gardrops_favorites_v1';
const WORN_KEY = 'gardrops_worn_v1';
const GARMENTS_KEY = 'gardrops_garments_v1';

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

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites]);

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

  return (
    <AppStateContext.Provider
      value={{ favorites, toggleFavorite, isFavorite, wornIds, markWorn, garments, addGarment }}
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
