import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Comic } from './types';

interface ComicStore {
  comics: Comic[];
  addComic: (comic: Comic) => void;
  removeComic: (id: string) => void;
  updateComic: (id: string, updates: Partial<Comic>) => void;
  getComicByBarcode: (barcode: string) => Comic | undefined;
  getComicById: (id: string) => Comic | undefined;
  toggleFavorite: (id: string) => void;
  clearAll: () => void;
}

export const useComicStore = create<ComicStore>()(
  persist(
    (set, get) => ({
      comics: [],

      addComic: (comic) => {
        set((state) => ({
          comics: [comic, ...state.comics],
        }));
      },

      removeComic: (id) => {
        set((state) => ({
          comics: state.comics.filter((c) => c.id !== id),
        }));
      },

      updateComic: (id, updates) => {
        set((state) => ({
          comics: state.comics.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }));
      },

      getComicByBarcode: (barcode) => {
        return get().comics.find((c) => c.barcode === barcode);
      },

      getComicById: (id) => {
        return get().comics.find((c) => c.id === id);
      },

      toggleFavorite: (id) => {
        set((state) => ({
          comics: state.comics.map((c) =>
            c.id === id ? { ...c, isFavorite: !c.isFavorite } : c
          ),
        }));
      },

      clearAll: () => {
        set({ comics: [] });
      },
    }),
    {
      name: 'comic-collection-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
