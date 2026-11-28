import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import CameraCard from '../../components/CameraCard';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingState from '../../components/LoadingState';
import PresetCard from '../../components/PresetCard';
import { getMoodById, matchMoodContent } from '../../constants/moods';
import { useFavorites } from '../../context/FavoritesContext';
import { useResponsive } from '../../hooks/useResponsive';
import { fetchCameras } from '../../services/cameraService';
import { fetchPresets } from '../../services/presetService';
import { colors, radius, shadows } from '../../theme';
import { getErrorMessage } from '../../utils/errors';

function chunkRows(items, columns) {
  const rows = [];
  for (let i = 0; i < items.length; i += columns) {
    rows.push(items.slice(i, i + columns));
  }
  return rows;
}

function SectionHeader({ title, countLabel, accent, tint }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={[styles.countPill, { backgroundColor: tint }]}>
        <Text style={[styles.countPillText, { color: accent }]}>{countLabel}</Text>
      </View>
    </View>
  );
}

export default function MoodDetailScreen({ route, navigation }) {
  const mood = route.params?.mood ?? getMoodById(route.params?.moodId);
  const initialCameras = route.params?.initialCameras ?? [];
  const initialPresets = route.params?.initialPresets ?? [];
  const hasInitialData = initialCameras.length > 0 || initialPresets.length > 0;

  const [cameras, setCameras] = useState(initialCameras);
  const [presets, setPresets] = useState(initialPresets);
  const [isLoading, setIsLoading] = useState(!hasInitialData);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const hasLoadedRef = useRef(hasInitialData);
  const { favoriteIds, toggleFavorite } = useFavorites();
  const { isPhone, gridColumns, presetColumns, gridGap, gutter, bottomInset } =
    useResponsive();

  const loadData = useCallback(async (mode = 'initial') => {
    if (mode === 'refresh') setIsRefreshing(true);
    else if (mode === 'initial') setIsLoading(true);

    try {
      const [cameraData, presetData] = await Promise.all([
        fetchCameras(),
        fetchPresets(),
      ]);
      setCameras(cameraData);
      setPresets(presetData);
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
      loadData(hasLoadedRef.current ? 'silent' : 'initial');
    }, [loadData]),
  );

  const { matchedCameras, matchedPresets } = useMemo(
    () => matchMoodContent(mood, cameras, presets),
    [mood, cameras, presets],
  );

  const cameraRows = useMemo(
    () => chunkRows(matchedCameras, gridColumns),
    [matchedCameras, gridColumns],
  );

  const presetRows = useMemo(
    () => chunkRows(matchedPresets, presetColumns),
    [matchedPresets, presetColumns],
  );

  if (isLoading && cameras.length === 0 && presets.length === 0) {
    return <LoadingState label={`Menyiapkan mood ${mood.title}...`} />;
  }

  if (error && cameras.length === 0 && presets.length === 0) {
    return (
      <ErrorState
        title="Rekomendasi belum bisa dimuat"
        message={error}
        onRetry={() => loadData('initial')}
      />
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: gutter, paddingBottom: bottomInset + 14 },
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => loadData('refresh')}
          tintColor={colors.amber}
          colors={[colors.amber]}
        />
      }
    >
      <View style={styles.inner}>
        <View style={styles.heroCard}>
          <View style={styles.swatchBar}>
            {mood.swatches.map((hex) => (
              <View key={hex} style={[styles.swatchSegment, { backgroundColor: hex }]} />
            ))}
          </View>

          <View style={styles.heroHeaderRow}>
            <View style={[styles.heroIconBox, { backgroundColor: mood.tint }]}>
              <Ionicons name={mood.icon} size={23} color={mood.accent} />
            </View>
            <View style={styles.heroTitleBlock}>
              <Text style={styles.heroTitle}>{mood.title}</Text>
              <Text style={[styles.heroTag, { color: mood.accent }]}>{mood.tag}</Text>
            </View>
            <View style={styles.heroCounts}>
              <Text style={styles.heroCountValue}>{matchedCameras.length}</Text>
              <Text style={styles.heroCountLabel}>kamera</Text>
            </View>
          </View>

          <Text style={styles.heroDescription}>{mood.description}</Text>

          <View style={styles.cueRow}>
            {mood.cues.map((cue) => (
              <View key={cue} style={styles.cuePill}>
                <Text style={styles.cueText}>{cue}</Text>
              </View>
            ))}
          </View>
        </View>

        <SectionHeader
          title="Rekomendasi Kamera"
          countLabel={`${matchedCameras.length} kamera`}
          accent={mood.accent}
          tint={mood.tint}
        />

        {matchedCameras.length > 0 ? (
          <View style={[styles.grid, { gap: gridGap }]}>
            {cameraRows.map((rowItems, rowIndex) => (
              <View key={`cam-row-${rowIndex}`} style={[styles.gridRow, { gap: gridGap }]}>
                {rowItems.map((camera) => (
                  <View key={camera.id} style={styles.cell}>
                    <CameraCard
                      camera={camera}
                      layout={isPhone ? 'row' : 'grid'}
                      isFavorite={favoriteIds.includes(camera.id)}
                      onToggleFavorite={() => toggleFavorite(camera.id)}
                      style={styles.fillCard}
                      onPress={() =>
                        navigation.navigate('CameraDetail', {
                          id: camera.id,
                          camera,
                        })
                      }
                    />
                  </View>
                ))}
                {rowItems.length < gridColumns
                  ? Array.from({ length: gridColumns - rowItems.length }).map((_, idx) => (
                      <View key={`cam-spacer-${idx}`} style={styles.cell} />
                    ))
                  : null}
              </View>
            ))}
          </View>
        ) : (
          <EmptyState
            icon="camera-outline"
            title="Belum ada kamera cocok"
            message="Tambahkan kamera di katalog untuk melihat rekomendasinya di mood ini."
          />
        )}

        <SectionHeader
          title="Preset yang Cocok"
          countLabel={`${matchedPresets.length} preset`}
          accent={mood.accent}
          tint={mood.tint}
        />

        {matchedPresets.length > 0 ? (
          <View style={[styles.grid, { gap: gridGap }]}>
            {presetRows.map((rowItems, rowIndex) => (
              <View key={`preset-row-${rowIndex}`} style={[styles.gridRow, { gap: gridGap }]}>
                {rowItems.map((preset) => (
                  <View key={preset.id} style={styles.cell}>
                    <PresetCard
                      preset={preset}
                      style={styles.fillCard}
                      onPress={() =>
                        navigation.navigate('PresetDetail', {
                          id: preset.id,
                          preset,
                        })
                      }
                    />
                  </View>
                ))}
                {rowItems.length < presetColumns
                  ? Array.from({ length: presetColumns - rowItems.length }).map((_, idx) => (
                      <View key={`preset-spacer-${idx}`} style={styles.cell} />
                    ))
                  : null}
              </View>
            ))}
          </View>
        ) : (
          <EmptyState
            icon="aperture-outline"
            title="Belum ada preset cocok"
            message="Buat preset baru dengan kategori vibe yang sesuai di tab Preset."
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: 16,
  },
  inner: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
  },
  swatchBar: {
    flexDirection: 'row',
    height: 30,
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 17,
  },
  swatchSegment: {
    flex: 1,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroIconBox: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitleBlock: {
    flex: 1,
    minWidth: 0,
  },
  heroTitle: {
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: colors.ink,
  },
  heroTag: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  heroCounts: {
    alignItems: 'flex-end',
  },
  heroCountValue: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: colors.ink,
  },
  heroCountLabel: {
    fontSize: 9.5,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  heroDescription: {
    marginTop: 14,
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.inkSoft,
    maxWidth: 780,
  },
  cueRow: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cuePill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  cueText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  sectionHeader: {
    marginTop: 28,
    marginBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
    color: colors.ink,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  countPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  grid: {
    gap: 14,
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 14,
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
  fillCard: {
    flex: 1,
  },
});
