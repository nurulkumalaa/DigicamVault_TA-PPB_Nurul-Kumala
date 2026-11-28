import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

const STORAGE_KEY = '@digicamvault/favorite_camera_ids';
const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadFavorites() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = stored ? JSON.parse(stored) : [];
        if (active && Array.isArray(parsed)) {
          setFavoriteIds(parsed.filter((id) => typeof id === 'string'));
        }
      } catch (error) {
        console.warn('[DigicamVault] Gagal membaca favorit:', error.message);
      } finally {
        if (active) setHydrated(true);
      }
    }

    loadFavorites();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds)).catch((error) => {
      console.warn('[DigicamVault] Gagal menyimpan favorit:', error.message);
    });
  }, [favoriteIds, hydrated]);

  const toggleFavorite = useCallback((cameraId) => {
    if (!cameraId) return;

    setFavoriteIds((previous) =>
      previous.includes(cameraId)
        ? previous.filter((id) => id !== cameraId)
        : [...previous, cameraId],
    );
  }, []);

  const isFavorite = useCallback(
    (cameraId) => favoriteIds.includes(cameraId),
    [favoriteIds],
  );

  const value = useMemo(
    () => ({
      favoriteIds,
      favoriteCount: favoriteIds.length,
      hydrated,
      isFavorite,
      toggleFavorite,
    }),
    [favoriteIds, hydrated, isFavorite, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error('useFavorites harus dipakai di dalam FavoritesProvider.');
  }

  return context;
}
