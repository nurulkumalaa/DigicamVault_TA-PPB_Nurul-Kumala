import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CameraCard from '../../components/CameraCard';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingState from '../../components/LoadingState';
import PageIntro from '../../components/PageIntro';
import SearchBar from '../../components/SearchBar';
import { useFavorites } from '../../context/FavoritesContext';
import { useResponsive } from '../../hooks/useResponsive';
import { fetchCameras } from '../../services/cameraService';
import { colors } from '../../theme';
import { getErrorMessage } from '../../utils/errors';

export default function FavoriteScreen({ navigation }) {
  const [allCameras, setAllCameras] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const hasLoadedRef = useRef(false);
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { isPhone, gridColumns, gridGap, bottomInset, contentStyle } =
    useResponsive();

  const loadCameras = useCallback(async (mode = 'initial') => {
    if (mode === 'refresh') setIsRefreshing(true);
    else if (mode === 'initial') setIsLoading(true);

    try {
      const data = await fetchCameras();
      setAllCameras(data);
      setError(null);
      hasLoadedRef.current = true;
    } catch (requestError) {
      if (mode !== 'silent') {
        setError(getErrorMessage(requestError));
      }
    } finally {
      if (mode !== 'silent') setIsLoading(false);
      if (mode === 'refresh') setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCameras(hasLoadedRef.current ? 'silent' : 'initial');
    }, [loadCameras]),
  );

  const favoriteCameras = useMemo(() => {
    return allCameras.filter((camera) => favoriteIds.includes(camera.id));
  }, [allCameras, favoriteIds]);

  const filteredCameras = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return favoriteCameras;

    return favoriteCameras.filter((camera) => {
      return [
        camera.name,
        camera.brand,
        camera.sensor_type,
        camera.release_year,
        camera.megapixels,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }, [favoriteCameras, search]);

  const brands = useMemo(
    () => [...new Set(favoriteCameras.map((camera) => camera.brand).filter(Boolean))],
    [favoriteCameras],
  );

  const gridData = useMemo(() => {
    if (gridColumns === 1 || filteredCameras.length === 0) return filteredCameras;
    const remainder = filteredCameras.length % gridColumns;
    if (remainder === 0) return filteredCameras;

    return [
      ...filteredCameras,
      ...Array.from({ length: gridColumns - remainder }, (_, index) => ({
        id: `__spacer-${index}`,
        __spacer: true,
      })),
    ];
  }, [filteredCameras, gridColumns]);

  const hasFilter = search.trim().length > 0;

  if (isLoading && allCameras.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <LoadingState label="Memuat kamera favorit..." />
      </SafeAreaView>
    );
  }

  if (error && allCameras.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ErrorState
          title="Favorit belum bisa dimuat"
          message={error}
          onRetry={() => loadCameras('initial')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        key={`favorite-grid-${gridColumns}`}
        data={gridData}
        keyExtractor={(item) => String(item.id)}
        numColumns={gridColumns}
        initialNumToRender={6}
        maxToRenderPerBatch={4}
        windowSize={5}
        renderItem={({ item }) =>
          item.__spacer ? (
            <View style={styles.cell} />
          ) : (
            <View style={styles.cell}>
              <CameraCard
                camera={item}
                layout={isPhone ? 'row' : 'grid'}
                isFavorite
                onToggleFavorite={() => toggleFavorite(item.id)}
                style={styles.cellCard}
                onPress={() =>
                  navigation.navigate('CameraDetail', { id: item.id, camera: item })
                }
              />
            </View>
          )
        }
        columnWrapperStyle={gridColumns > 1 ? { gap: gridGap } : undefined}
        ItemSeparatorComponent={() => <View style={{ height: gridGap }} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <PageIntro
              eyebrow="Koleksi Pribadi"
              title="Favorit Kamu"
              subtitle="Semua kamera yang kamu simpan, siap dibandingkan kapan saja."
              stats={[
                { icon: 'heart-outline', value: favoriteCameras.length, label: 'kamera tersimpan' },
                { icon: 'pricetags-outline', value: brands.length, label: 'brand' },
              ]}
            />

            {favoriteCameras.length > 0 ? (
              <>
                <SearchBar
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Cari dalam kamera favorit..."
                  style={styles.searchBar}
                />

                <View style={styles.resultRow}>
                  <Text style={styles.resultText}>
                    <Text style={styles.resultCount}>{filteredCameras.length}</Text> dari{' '}
                    {favoriteCameras.length} kamera disimpan
                  </Text>
                  {hasFilter ? (
                    <Pressable onPress={() => setSearch('')} hitSlop={8} accessibilityRole="button">
                      <Text style={styles.resetText}>Reset pencarian</Text>
                    </Pressable>
                  ) : null}
                </View>
              </>
            ) : null}

            {error ? (
              <View style={styles.inlineError}>
                <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
                <Text style={styles.inlineErrorText}>{error}</Text>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          favoriteCameras.length === 0 ? (
            <EmptyState
              icon="heart-outline"
              title="Belum ada kamera favorit"
              message="Simpan kamera favoritmu dari katalog dengan mengetuk tombol hati pada halaman detail kamera."
              actionLabel="Jelajahi Katalog"
              onAction={() => navigation.navigate('CatalogTab')}
            />
          ) : (
            <EmptyState
              icon="search-outline"
              title="Kamera tidak ditemukan"
              message="Tidak ada kamera favorit yang cocok dengan kata kunci pencarian."
              actionLabel="Reset pencarian"
              onAction={() => setSearch('')}
            />
          )
        }
        contentContainerStyle={[
          styles.listContent,
          contentStyle,
          { paddingBottom: bottomInset },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadCameras('refresh')}
            tintColor={colors.amber}
            colors={[colors.amber]}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingTop: 22,
  },
  header: {
    paddingBottom: 18,
  },
  searchBar: {
    marginTop: 20,
    maxWidth: 640,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
    gap: 12,
  },
  resultText: {
    fontSize: 12.5,
    color: colors.muted,
  },
  resultCount: {
    fontWeight: '800',
    color: colors.ink,
  },
  resetText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.amberDark,
  },
  inlineError: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderRadius: 18,
    padding: 12,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: colors.danger,
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
  cellCard: {
    flex: 1,
  },
});
