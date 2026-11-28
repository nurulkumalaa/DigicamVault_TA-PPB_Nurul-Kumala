import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import CameraCard from '../../components/CameraCard';
import Chip from '../../components/Chip';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingState from '../../components/LoadingState';
import PageIntro from '../../components/PageIntro';
import PrimaryButton from '../../components/PrimaryButton';
import SearchBar from '../../components/SearchBar';
import SmartImage from '../../components/SmartImage';
import { useFavorites } from '../../context/FavoritesContext';
import { useResponsive } from '../../hooks/useResponsive';
import { fetchCameras } from '../../services/cameraService';
import { colors, radius, shadows, webPointer } from '../../theme';
import { getErrorMessage } from '../../utils/errors';

const ALL_BRANDS = 'Semua';

const SORT_OPTIONS = [
  { key: 'default', label: 'Terbaru' },
  { key: 'name', label: 'A–Z' },
  { key: 'year', label: 'Tahun' },
];

function DesktopCatalogHero({
  featuredCamera,
  cameraCount,
  brandCount,
  favoriteCount,
  onCreate,
  onExplore,
  onOpenFeatured,
}) {
  return (
    <LinearGradient
      colors={['#27232E', '#17151C']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.heroBanner}
    >
      <View style={styles.heroGlowPrimary} pointerEvents="none" />
      <View style={styles.heroGlowSecondary} pointerEvents="none" />

      <View style={styles.heroLeft}>
        <View style={styles.heroEyebrow}>
          <View style={styles.heroEyebrowDot} />
          <Text style={styles.heroEyebrowText}>DIGICAMVAULT</Text>
        </View>

        <Text style={styles.heroTitle}>
          Arsip Kamera Digital{'\n'}Era 2000-an & Y2K
        </Text>

        <Text style={styles.heroSubtitle}>
          Jelajahi koleksi kamera saku legendaris, bandingkan karakter sensor CCD,
          dan temukan panduan setting yang pas untuk tiap suasana foto.
        </Text>

        <View style={styles.heroActions}>
          <PrimaryButton
            title="Tambah Kamera"
            icon="add"
            onPress={onCreate}
            style={styles.heroPrimaryBtn}
          />
          <Pressable
            onPress={onExplore}
            accessibilityRole="button"
            style={({ hovered, pressed }) => [
              styles.heroSecondaryBtn,
              hovered && styles.heroSecondaryBtnHover,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="compass-outline" size={17} color={colors.amberGlow} />
            <Text style={styles.heroSecondaryBtnText}>Eksplor Mood</Text>
          </Pressable>
        </View>

        <View style={styles.heroStatsRow}>
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>{cameraCount}</Text>
            <Text style={styles.heroStatLabel}>Kamera</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>{brandCount}</Text>
            <Text style={styles.heroStatLabel}>Brand</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStatItem}>
            <Text style={styles.heroStatValue}>{favoriteCount}</Text>
            <Text style={styles.heroStatLabel}>Favorit</Text>
          </View>
        </View>
      </View>

      {featuredCamera ? (
        <Pressable
          onPress={onOpenFeatured}
          accessibilityRole="button"
          accessibilityLabel={`Lihat kamera pilihan ${featuredCamera.name}`}
          style={({ hovered, pressed }) => [
            styles.spotlightCard,
            hovered && styles.spotlightCardHover,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.spotlightImageWrap}>
            <SmartImage
              uri={featuredCamera.image_url}
              style={styles.spotlightImage}
              iconSize={34}
              accessibilityLabel={`Foto ${featuredCamera.name}`}
            />
            <View style={styles.spotlightBadge}>
              <Ionicons name="sparkles" size={11} color={colors.amberGlow} />
              <Text style={styles.spotlightBadgeText}>PILIHAN</Text>
            </View>
          </View>
          <View style={styles.spotlightBody}>
            <Text style={styles.spotlightBrand} numberOfLines={1}>
              {featuredCamera.brand || 'VINTAGE'} · {featuredCamera.release_year || '2000s'}
            </Text>
            <Text style={styles.spotlightName} numberOfLines={1}>
              {featuredCamera.name}
            </Text>
            <View style={styles.spotlightFooter}>
              <Text style={styles.spotlightMeta} numberOfLines={1}>
                {featuredCamera.sensor_type || 'CCD'}
                {featuredCamera.megapixels ? ` · ${featuredCamera.megapixels}` : ''}
              </Text>
              <Ionicons name="arrow-forward" size={14} color={colors.amberGlow} />
            </View>
          </View>
        </Pressable>
      ) : null}
    </LinearGradient>
  );
}

function FilterChips({
  brands,
  brand,
  onBrandChange,
  favoriteCount,
  favoritesOnly,
  onToggleFavorites,
  wrap,
}) {
  const chips = [
    <Chip
      key={ALL_BRANDS}
      label={ALL_BRANDS}
      active={brand === ALL_BRANDS}
      onPress={() => onBrandChange(ALL_BRANDS)}
    />,
    <Chip
      key="favorites"
      label={favoriteCount > 0 ? `Favorit (${favoriteCount})` : 'Favorit'}
      icon="heart"
      active={favoritesOnly}
      onPress={onToggleFavorites}
    />,
    ...brands.slice(1).map((item) => (
      <Chip
        key={item}
        label={item}
        active={brand === item}
        onPress={() => onBrandChange(item)}
      />
    )),
  ];

  if (wrap) {
    return <View style={styles.filterWrap}>{chips}</View>;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterRow}
    >
      {chips}
    </ScrollView>
  );
}

export default function CatalogScreen({ navigation }) {
  const [cameras, setCameras] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState(ALL_BRANDS);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('default');

  const hasLoadedRef = useRef(false);
  const { favoriteIds, favoriteCount, toggleFavorite } = useFavorites();
  const { isPhone, isDesktop, gridColumns, gridGap, bottomInset, contentStyle } =
    useResponsive();

  const loadCameras = useCallback(async (mode = 'initial') => {
    if (mode === 'refresh') setIsRefreshing(true);
    else if (mode === 'initial') setIsLoading(true);

    try {
      const data = await fetchCameras();
      setCameras(data);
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

  const brands = useMemo(() => {
    const uniqueBrands = [
      ...new Set(cameras.map((camera) => camera.brand).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b));

    return [ALL_BRANDS, ...uniqueBrands];
  }, [cameras]);

  const filteredCameras = useMemo(() => {
    const term = search.trim().toLowerCase();

    const filtered = cameras.filter((camera) => {
      if (brand !== ALL_BRANDS && camera.brand !== brand) return false;
      if (favoritesOnly && !favoriteIds.includes(camera.id)) return false;
      if (!term) return true;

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

    if (sortBy === 'name') {
      return [...filtered].sort((a, b) =>
        String(a.name ?? '').localeCompare(String(b.name ?? '')),
      );
    }

    if (sortBy === 'year') {
      return [...filtered].sort(
        (a, b) => (Number(a.release_year) || 9999) - (Number(b.release_year) || 9999),
      );
    }

    return filtered;
  }, [brand, cameras, favoriteIds, favoritesOnly, search, sortBy]);

  const featuredCamera = cameras[0] ?? null;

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

  const hasActiveFilters =
    search.trim().length > 0 ||
    brand !== ALL_BRANDS ||
    favoritesOnly ||
    sortBy !== 'default';

  const resetFilters = () => {
    setSearch('');
    setBrand(ALL_BRANDS);
    setFavoritesOnly(false);
    setSortBy('default');
  };

  if (isLoading && cameras.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <LoadingState label="Memuat katalog kamera..." />
      </SafeAreaView>
    );
  }

  if (error && cameras.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ErrorState
          title="Katalog belum bisa dimuat"
          message={error}
          onRetry={() => loadCameras('initial')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        key={`catalog-grid-${gridColumns}`}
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
                isFavorite={favoriteIds.includes(item.id)}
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
            {isDesktop ? (
              <DesktopCatalogHero
                featuredCamera={featuredCamera}
                cameraCount={cameras.length}
                brandCount={Math.max(brands.length - 1, 0)}
                favoriteCount={favoriteCount}
                onCreate={() => navigation.navigate('CreateCamera')}
                onExplore={() => navigation.navigate('ExploreTab')}
                onOpenFeatured={() =>
                  featuredCamera &&
                  navigation.navigate('CameraDetail', {
                    id: featuredCamera.id,
                    camera: featuredCamera,
                  })
                }
              />
            ) : (
              <PageIntro
                eyebrow="DigicamVault · Katalog"
                title="Koleksi Kamera"
                subtitle="Temukan digicam vintage dengan karakter warna khas era 2000-an, lalu simpan favoritmu."
                action={
                  <PrimaryButton
                    title="Tambah"
                    icon="add"
                    small
                    onPress={() => navigation.navigate('CreateCamera')}
                  />
                }
                stats={[
                  { icon: 'camera-outline', value: cameras.length, label: 'kamera' },
                  {
                    icon: 'pricetags-outline',
                    value: Math.max(brands.length - 1, 0),
                    label: 'brand',
                  },
                  { icon: 'heart-outline', value: favoriteCount, label: 'favorit' },
                ]}
              />
            )}

            <View style={!isPhone ? styles.toolbarCard : null}>
              <View style={!isPhone ? styles.toolbarTopRow : null}>
                <SearchBar
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Cari nama, brand, sensor, atau tahun..."
                  style={[styles.searchBar, !isPhone && styles.searchBarToolbar]}
                />

                {!isPhone ? (
                  <View style={styles.sortGroup}>
                    <Text style={styles.sortLabel}>Urutkan</Text>
                    <View style={styles.sortPills}>
                      {SORT_OPTIONS.map((option) => {
                        const active = sortBy === option.key;
                        return (
                          <Pressable
                            key={option.key}
                            onPress={() => setSortBy(option.key)}
                            accessibilityRole="button"
                            accessibilityState={{ selected: active }}
                            style={({ hovered }) => [
                              styles.sortPill,
                              active && styles.sortPillActive,
                              hovered && !active && styles.sortPillHover,
                            ]}
                          >
                            <Text
                              style={[
                                styles.sortPillText,
                                active && styles.sortPillTextActive,
                              ]}
                            >
                              {option.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}
              </View>

              <FilterChips
                brands={brands}
                brand={brand}
                onBrandChange={setBrand}
                favoriteCount={favoriteCount}
                favoritesOnly={favoritesOnly}
                onToggleFavorites={() => setFavoritesOnly((previous) => !previous)}
                wrap={!isPhone}
              />
            </View>

            <View style={styles.resultRow}>
              <Text style={styles.resultText}>
                Menampilkan{' '}
                <Text style={styles.resultCount}>{filteredCameras.length}</Text> dari{' '}
                {cameras.length} kamera
              </Text>
              {hasActiveFilters ? (
                <Pressable onPress={resetFilters} hitSlop={8} accessibilityRole="button">
                  <Text style={styles.resetText}>Reset filter</Text>
                </Pressable>
              ) : null}
            </View>

            {error ? (
              <View style={styles.inlineError}>
                <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
                <Text style={styles.inlineErrorText}>{error}</Text>
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          cameras.length === 0 ? (
            <EmptyState
              icon="camera-outline"
              title="Katalog masih kosong"
              message="Belum ada kamera yang tersimpan di katalog. Tambahkan kamera vintage pertamamu sekarang."
              actionLabel="Tambah Kamera"
              onAction={() => navigation.navigate('CreateCamera')}
            />
          ) : (
            <EmptyState
              icon="search-outline"
              title="Kamera tidak ditemukan"
              message="Coba kata kunci atau brand lain, atau tampilkan kembali semua koleksi."
              actionLabel="Reset filter"
              onAction={resetFilters}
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
  heroBanner: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 28,
    padding: 30,
    borderRadius: 28,
    overflow: 'hidden',
    ...shadows.floating,
  },
  heroGlowPrimary: {
    position: 'absolute',
    top: -90,
    right: 120,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(217, 119, 6, 0.18)',
  },
  heroGlowSecondary: {
    position: 'absolute',
    bottom: -110,
    left: -40,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(242, 206, 151, 0.08)',
  },
  heroLeft: {
    flex: 1.25,
    minWidth: 0,
  },
  heroEyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  heroEyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.amberBright,
  },
  heroEyebrowText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.6,
    color: colors.amberGlow,
  },
  heroTitle: {
    fontSize: 34,
    lineHeight: 41,
    fontWeight: '800',
    letterSpacing: -1,
    color: '#FBF8F1',
  },
  heroSubtitle: {
    marginTop: 10,
    maxWidth: 520,
    fontSize: 14,
    lineHeight: 22,
    color: 'rgba(251, 248, 241, 0.72)',
  },
  heroActions: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  heroPrimaryBtn: {
    minHeight: 46,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  heroSecondaryBtn: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    ...webPointer,
  },
  heroSecondaryBtnHover: {
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderColor: 'rgba(246, 199, 123, 0.5)',
    transform: [{ translateY: -1 }],
  },
  heroSecondaryBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FBF8F1',
  },
  heroStatsRow: {
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  heroStatItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  heroStatValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FBF8F1',
  },
  heroStatLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(251, 248, 241, 0.6)',
  },
  heroStatDivider: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  spotlightCard: {
    width: 280,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    ...webPointer,
  },
  spotlightCardHover: {
    borderColor: 'rgba(246, 199, 123, 0.5)',
    transform: [{ translateY: -3 }],
  },
  spotlightImageWrap: {
    position: 'relative',
    width: '100%',
    height: 170,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  spotlightImage: {
    width: '100%',
    height: '100%',
  },
  spotlightBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(20, 20, 26, 0.78)',
  },
  spotlightBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: colors.amberGlow,
  },
  spotlightBody: {
    padding: 14,
    gap: 3,
  },
  spotlightBrand: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.amberGlow,
  },
  spotlightName: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#FBF8F1',
  },
  spotlightFooter: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  spotlightMeta: {
    flex: 1,
    fontSize: 11.5,
    color: 'rgba(251, 248, 241, 0.65)',
  },
  pressed: {
    opacity: 0.85,
  },
  toolbarCard: {
    marginTop: 22,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
  },
  toolbarTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 14,
  },
  searchBar: {
    marginTop: 20,
    maxWidth: 640,
  },
  searchBarToolbar: {
    marginTop: 0,
    flex: 1,
    minWidth: 260,
    maxWidth: 520,
    backgroundColor: colors.background,
  },
  sortGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sortLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
  },
  sortPills: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    gap: 3,
  },
  sortPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    ...webPointer,
  },
  sortPillActive: {
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  sortPillHover: {
    backgroundColor: 'rgba(255, 255, 255, 0.55)',
  },
  sortPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  sortPillTextActive: {
    color: colors.ink,
    fontWeight: '800',
  },
  filterRow: {
    gap: 8,
    paddingTop: 18,
    paddingRight: 20,
  },
  filterWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 16,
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
    ...webPointer,
  },
  inlineError: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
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
