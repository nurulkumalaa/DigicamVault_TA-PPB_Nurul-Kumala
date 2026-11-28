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
import Chip from '../../components/Chip';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingState from '../../components/LoadingState';
import PageIntro from '../../components/PageIntro';
import PresetCard from '../../components/PresetCard';
import PrimaryButton from '../../components/PrimaryButton';
import SearchBar from '../../components/SearchBar';
import { ALL_VIBES, VIBE_CATEGORIES, getVibeStyle } from '../../constants/vibes';
import { useResponsive } from '../../hooks/useResponsive';
import { fetchPresets } from '../../services/presetService';
import { colors, radius, shadows } from '../../theme';
import { getErrorMessage } from '../../utils/errors';

function VibeChips({ vibes, activeVibe, onVibeChange, wrap }) {
  const chips = vibes.map((vibe, index) => (
    <Chip
      key={typeof vibe === 'string' && vibe ? vibe : `vibe-${index}`}
      label={vibe === ALL_VIBES ? 'Semua Vibe' : vibe}
      dotColor={vibe === ALL_VIBES ? undefined : getVibeStyle(vibe).dot}
      active={activeVibe === vibe}
      onPress={() => onVibeChange(vibe)}
    />
  ));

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

export default function PresetListScreen({ navigation }) {
  const [presets, setPresets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [activeVibe, setActiveVibe] = useState(ALL_VIBES);
  const [search, setSearch] = useState('');

  const hasLoadedRef = useRef(false);
  const { isPhone, isDesktop, presetColumns, gridGap, bottomInset, contentStyle } =
    useResponsive();

  const loadPresets = useCallback(async (mode = 'initial') => {
    if (mode === 'refresh') setIsRefreshing(true);
    else if (mode === 'initial') setIsLoading(true);

    try {
      const data = await fetchPresets();
      setPresets(data);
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
      loadPresets(hasLoadedRef.current ? 'silent' : 'initial');
    }, [loadPresets]),
  );

  const vibes = useMemo(() => {
    const available = [...new Set(presets.map((preset) => preset.vibe_category).filter(Boolean))];
    const ordered = VIBE_CATEGORIES.filter((vibe) => available.includes(vibe));
    const extras = available
      .filter((vibe) => !VIBE_CATEGORIES.includes(vibe))
      .sort((a, b) => a.localeCompare(b));

    return [ALL_VIBES, ...ordered, ...extras];
  }, [presets]);

  const filteredPresets = useMemo(() => {
    const term = search.trim().toLowerCase();

    return presets.filter((preset) => {
      if (activeVibe !== ALL_VIBES && preset.vibe_category !== activeVibe) {
        return false;
      }
      if (!term) return true;

      return [
        preset.title,
        preset.vibe_category,
        preset.camera_name,
        preset.iso,
        preset.white_balance,
        preset.color_mode,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }, [activeVibe, presets, search]);

  const hasActiveFilter = activeVibe !== ALL_VIBES || search.trim().length > 0;
  const resetFilters = () => {
    setActiveVibe(ALL_VIBES);
    setSearch('');
  };

  const gridData = useMemo(() => {
    if (presetColumns === 1 || filteredPresets.length === 0) return filteredPresets;
    const remainder = filteredPresets.length % presetColumns;
    if (remainder === 0) return filteredPresets;

    return [
      ...filteredPresets,
      ...Array.from({ length: presetColumns - remainder }, (_, index) => ({
        id: `__spacer-${index}`,
        __spacer: true,
      })),
    ];
  }, [filteredPresets, presetColumns]);

  if (isLoading && presets.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <LoadingState label="Memuat panduan setting..." />
      </SafeAreaView>
    );
  }

  if (error && presets.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ErrorState
          title="Panduan belum bisa dimuat"
          message={error}
          onRetry={() => loadPresets('initial')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        key={`preset-grid-${presetColumns}`}
        data={gridData}
        keyExtractor={(item, index) =>
          item?.id != null ? String(item.id) : `preset-${index}`
        }
        numColumns={presetColumns}
        renderItem={({ item }) =>
          item.__spacer ? (
            <View style={styles.cell} />
          ) : (
            <View style={styles.cell}>
              <PresetCard
                preset={item}
                style={styles.cellCard}
                onPress={() =>
                  navigation.navigate('PresetDetail', { id: item.id, preset: item })
                }
              />
            </View>
          )
        }
        columnWrapperStyle={presetColumns > 1 ? { gap: gridGap } : undefined}
        ItemSeparatorComponent={() => <View style={{ height: gridGap }} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <PageIntro
              eyebrow="Pustaka Setting"
              title="Panduan Setting"
              subtitle="Resep ISO, white balance, dan flash untuk mendapatkan karakter foto retro & Y2K."
              action={
                <PrimaryButton
                  title="Tambah"
                  icon="add"
                  small={!isDesktop}
                  onPress={() => navigation.navigate('CreatePreset')}
                />
              }
              stats={[
                { icon: 'aperture-outline', value: presets.length, label: 'preset' },
                { icon: 'color-palette-outline', value: Math.max(vibes.length - 1, 0), label: 'vibe' },
                {
                  icon: 'camera-outline',
                  value: presets.filter((preset) => preset.camera_id).length,
                  label: 'dengan kamera',
                },
              ]}
            />

            <View style={!isPhone ? styles.toolbarCard : null}>
              <SearchBar
                value={search}
                onChangeText={setSearch}
                placeholder="Cari preset, kamera, ISO, atau tone..."
                style={[styles.searchBar, !isPhone && styles.searchBarToolbar]}
              />

              <VibeChips
                vibes={vibes}
                activeVibe={activeVibe}
                onVibeChange={setActiveVibe}
                wrap={!isPhone}
              />
            </View>

            <View style={styles.resultRow}>
              <Text style={styles.resultText}>
                <Text style={styles.resultCount}>{filteredPresets.length}</Text> dari{' '}
                {presets.length} panduan
              </Text>
              {hasActiveFilter ? (
                <Pressable
                  onPress={resetFilters}
                  hitSlop={8}
                  accessibilityRole="button"
                >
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
          presets.length === 0 ? (
            <EmptyState
              icon="aperture-outline"
              title="Belum ada panduan setting"
              message="Tambahkan preset pertama untuk menyimpan resep ISO, flash, dan exposure khas digicam kamu."
              actionLabel="Tambah preset"
              onAction={() => navigation.navigate('CreatePreset')}
            />
          ) : (
            <EmptyState
              icon="filter-outline"
              title="Tidak ada panduan"
              message="Tidak ada preset yang cocok dengan pencarian atau kategori vibe saat ini."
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
            onRefresh={() => loadPresets('refresh')}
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
  toolbarCard: {
    marginTop: 22,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
  },
  searchBar: {
    marginTop: 18,
    maxWidth: 640,
  },
  searchBarToolbar: {
    marginTop: 0,
    maxWidth: 520,
    backgroundColor: colors.background,
  },
  filterRow: {
    gap: 8,
    paddingTop: 16,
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
