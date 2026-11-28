import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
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
import { MOOD_CATEGORIES, matchMoodContent } from '../../constants/moods';
import { useResponsive } from '../../hooks/useResponsive';
import { fetchCameras } from '../../services/cameraService';
import { fetchPresets } from '../../services/presetService';
import PageIntro from '../../components/PageIntro';
import { colors, radius, shadows, webPointer } from '../../theme';
import { getErrorMessage } from '../../utils/errors';

function MoodCard({ mood, cameraCount, presetCount, hasData, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Eksplor mood ${mood.title}`}
      style={({ hovered, pressed }) => [
        styles.card,
        hovered && styles.cardHover,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.swatchBar}>
        {mood.swatches.map((hex) => (
          <View key={hex} style={[styles.swatchSegment, { backgroundColor: hex }]} />
        ))}
      </View>

      <View style={styles.cardTopRow}>
        <View style={[styles.iconBadge, { backgroundColor: mood.tint }]}>
          <Ionicons name={mood.icon} size={18} color={mood.accent} />
        </View>
        <View style={[styles.tagPill, { backgroundColor: mood.tint }]}>
          <Text style={[styles.tagText, { color: mood.accent }]} numberOfLines={1}>
            {mood.tag}
          </Text>
        </View>
      </View>

      <Text style={styles.cardTitle} numberOfLines={1}>
        {mood.title}
      </Text>
      <Text style={styles.cardSubtitle} numberOfLines={2}>
        {mood.subtitle}
      </Text>

      <View style={styles.cardFooter}>
        <Text style={styles.countText} numberOfLines={1}>
          {hasData
            ? `${cameraCount} kamera · ${presetCount} preset`
            : 'Lihat rekomendasi'}
        </Text>
        <View style={[styles.arrowCircle, { backgroundColor: mood.tint }]}>
          <Ionicons name="arrow-forward" size={13} color={mood.accent} />
        </View>
      </View>
    </Pressable>
  );
}

export default function ExploreScreen({ navigation }) {
  const [cameras, setCameras] = useState([]);
  const [presets, setPresets] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState(null);

  const hasLoadedRef = useRef(false);
  const { moodColumns, gridGap, bottomInset, contentStyle } = useResponsive();

  const loadData = useCallback(async (mode = 'initial') => {
    if (mode === 'refresh') setIsRefreshing(true);

    try {
      const [cameraData, presetData] = await Promise.all([
        fetchCameras(),
        fetchPresets(),
      ]);
      setCameras(cameraData);
      setPresets(presetData);
      setError(null);
      setHasLoaded(true);
      hasLoadedRef.current = true;
    } catch (requestError) {
      if (mode !== 'silent') {
        setError(getErrorMessage(requestError));
      }
    } finally {
      if (mode === 'refresh') setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(hasLoadedRef.current ? 'silent' : 'initial');
    }, [loadData]),
  );

  const moodSummaries = useMemo(
    () =>
      MOOD_CATEGORIES.map((mood) => {
        const { matchedCameras, matchedPresets } = matchMoodContent(
          mood,
          cameras,
          presets,
        );
        return {
          mood,
          cameraCount: matchedCameras.length,
          presetCount: matchedPresets.length,
        };
      }),
    [cameras, presets],
  );

  const moodRows = useMemo(() => {
    const chunked = [];
    for (let i = 0; i < moodSummaries.length; i += moodColumns) {
      chunked.push(moodSummaries.slice(i, i + moodColumns));
    }
    return chunked;
  }, [moodSummaries, moodColumns]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          contentStyle,
          { paddingBottom: bottomInset },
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
        <PageIntro
          eyebrow="Eksplor Mood"
          title="Pilih Suasana Foto"
          subtitle="Setiap mood punya karakter warna sendiri. Pilih satu untuk melihat kamera dan preset yang paling cocok."
          stats={[
            { icon: 'color-palette-outline', value: MOOD_CATEGORIES.length, label: 'mood' },
            { icon: 'camera-outline', value: cameras.length, label: 'kamera' },
            { icon: 'aperture-outline', value: presets.length, label: 'preset' },
          ]}
          style={styles.intro}
        />

        {error ? (
          <View style={styles.inlineError}>
            <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
            <Text style={styles.inlineErrorText}>{error}</Text>
            <Pressable onPress={() => loadData('refresh')} hitSlop={8}>
              <Text style={styles.retryLink}>Muat ulang</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.grid, { gap: gridGap }]}>
          {moodRows.map((rowItems, rowIndex) => (
            <View key={`mood-row-${rowIndex}`} style={[styles.gridRow, { gap: gridGap }]}>
              {rowItems.map(({ mood, cameraCount, presetCount }) => (
                <View key={mood.id} style={styles.cell}>
                  <MoodCard
                    mood={mood}
                    cameraCount={cameraCount}
                    presetCount={presetCount}
                    hasData={hasLoaded}
                    onPress={() =>
                      navigation.navigate('MoodDetail', {
                        moodId: mood.id,
                        mood,
                        initialCameras: cameras,
                        initialPresets: presets,
                      })
                    }
                  />
                </View>
              ))}
              {rowItems.length < moodColumns
                ? Array.from({ length: moodColumns - rowItems.length }).map((_, idx) => (
                    <View key={`spacer-${idx}`} style={styles.cell} />
                  ))
                : null}
            </View>
          ))}
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipIcon}>
            <Ionicons name="bulb-outline" size={18} color={colors.amberDark} />
          </View>
          <View style={styles.tipTextCol}>
            <Text style={styles.tipTitle}>Tips kecil</Text>
            <Text style={styles.tipText}>
              Mood adalah pintu masuk. Setelah memilih, buka detail kamera untuk
              melihat spesifikasi, atau pakai preset sebagai titik awal setting foto.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: 22,
  },
  intro: {
    marginBottom: 22,
  },
  inlineError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    marginBottom: 16,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: colors.danger,
  },
  retryLink: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.danger,
    textDecorationLine: 'underline',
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
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
    ...webPointer,
  },
  cardHover: {
    borderColor: colors.amberGlow,
    ...shadows.cardHover,
    transform: [{ translateY: -3 }],
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  swatchBar: {
    flexDirection: 'row',
    height: 30,
    borderRadius: 13,
    overflow: 'hidden',
    marginBottom: 14,
  },
  swatchSegment: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 11,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagPill: {
    flexShrink: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  tagText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  cardTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.3,
    color: colors.ink,
  },
  cardSubtitle: {
    marginTop: 4,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
    minHeight: 34,
  },
  cardFooter: {
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  countText: {
    flex: 1,
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  arrowCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipCard: {
    marginTop: 24,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#F3DAB8',
    backgroundColor: colors.amberSoft,
  },
  tipIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  tipTextCol: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6B4A19',
    marginBottom: 3,
  },
  tipText: {
    fontSize: 11.5,
    lineHeight: 18,
    color: '#7A5722',
  },
});
