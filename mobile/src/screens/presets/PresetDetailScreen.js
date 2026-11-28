import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ErrorState from '../../components/ErrorState';
import InfoRow from '../../components/InfoRow';
import InlineError from '../../components/InlineError';
import LoadingState from '../../components/LoadingState';
import PrimaryButton from '../../components/PrimaryButton';
import SectionTitle from '../../components/SectionTitle';
import SmartImage from '../../components/SmartImage';
import { getVibeStyle } from '../../constants/vibes';
import { useResponsive } from '../../hooks/useResponsive';
import { deletePreset, fetchPreset } from '../../services/presetService';
import { colors, radius, shadows } from '../../theme';
import { confirmDialog, notifyDialog } from '../../utils/dialogs';
import { getErrorMessage } from '../../utils/errors';

export default function PresetDetailScreen({ route, navigation }) {
  const initialPreset = route.params?.preset ?? null;
  const presetId = route.params?.id ?? initialPreset?.id;

  const [preset, setPreset] = useState(initialPreset);
  const [isLoading, setIsLoading] = useState(!initialPreset);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const { isWideContent, gutter, bottomInset } = useResponsive();

  const loadPreset = useCallback(async () => {
    if (!presetId) {
      setError('ID preset tidak ditemukan.');
      setIsLoading(false);
      return;
    }

    try {
      const data = await fetchPreset(presetId);
      if (!data) throw new Error('Preset tidak ditemukan.');
      setPreset(data);
      setError(null);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, [presetId]);

  useFocusEffect(
    useCallback(() => {
      loadPreset();
    }, [loadPreset]),
  );

  const handleRetry = () => {
    setIsLoading(true);
    loadPreset();
  };

  const confirmDelete = () => {
    if (!preset || isDeleting) return;

    confirmDialog({
      title: 'Hapus panduan ini?',
      message: `"${preset.title}" akan dihapus permanen dari katalog preset.`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      destructive: true,
      onConfirm: async () => {
        setIsDeleting(true);
        try {
          await deletePreset(preset.id);
          navigation.popToTop();
        } catch (requestError) {
          notifyDialog({
            title: 'Gagal menghapus preset',
            message: getErrorMessage(requestError),
          });
        } finally {
          setIsDeleting(false);
        }
      },
    });
  };

  if (isLoading && !preset) {
    return <LoadingState label="Memuat panduan setting..." />;
  }

  if (!preset) {
    return (
      <ErrorState
        title="Preset tidak dapat dimuat"
        message={error || 'Data preset tidak ditemukan.'}
        onRetry={handleRetry}
      />
    );
  }

  const vibe = getVibeStyle(preset.vibe_category);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingHorizontal: gutter, paddingBottom: bottomInset + 16 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.inner}>
        <InlineError message={error} style={styles.error} />

        <View style={[styles.layout, isWideContent && styles.layoutWide]}>
          <View style={[styles.leftCol, isWideContent && styles.leftColWide]}>
            <LinearGradient colors={['#2E2A34', '#17151C']} style={styles.hero}>
              <Ionicons
                name="aperture"
                size={190}
                color="rgba(255, 255, 255, 0.045)"
                style={styles.heroDecoration}
              />
              <View style={styles.heroGlow} />

              <View style={styles.heroTop}>
                <View style={[styles.vibeBadge, { backgroundColor: vibe.bg }]}>
                  <View style={[styles.vibeDot, { backgroundColor: vibe.dot }]} />
                  <Text style={[styles.vibeText, { color: vibe.text }]}>
                    {preset.vibe_category}
                  </Text>
                </View>
                <Text style={styles.heroTag}>PRESET</Text>
              </View>

              <Text style={styles.heroTitle}>{preset.title}</Text>

              <View style={styles.heroMeta}>
                <Ionicons name="camera-outline" size={13} color="#BDB6A9" />
                <Text style={styles.heroMetaText} numberOfLines={1}>
                  {preset.camera_name || 'Semua kamera'}
                </Text>
              </View>
            </LinearGradient>

            <SectionTitle
              style={[styles.sectionTitle, isWideContent && styles.firstSectionTitle]}
            >
              Parameter Setting
            </SectionTitle>
            <View style={styles.parameterCard}>
              <InfoRow icon="speedometer-outline" label="ISO" value={preset.iso} />
              <InfoRow
                icon="thermometer-outline"
                label="White Balance"
                value={preset.white_balance}
              />
              <InfoRow
                icon="contrast-outline"
                label="Exposure Compensation"
                value={preset.exposure_comp}
              />
              <InfoRow icon="flash-outline" label="Flash Mode" value={preset.flash_mode} />
              <InfoRow
                icon="color-palette-outline"
                label="Color Profile"
                value={preset.color_mode}
                last
              />
            </View>
          </View>

          <View style={styles.rightCol}>
            <SectionTitle
              style={[styles.sectionTitle, isWideContent && styles.firstSectionTitle]}
            >
              Tips Pemotretan
            </SectionTitle>
            <View style={styles.tipsCard}>
              <View style={styles.tipsIcon}>
                <Ionicons name="bulb-outline" size={18} color={colors.amberDark} />
              </View>
              <Text style={styles.tipsText}>
                {preset.tips || 'Belum ada tips untuk preset ini.'}
              </Text>
            </View>

            <SectionTitle style={styles.sectionTitle}>Kamera Rekomendasi</SectionTitle>
            {preset.camera ? (
              <Pressable
                onPress={() =>
                  navigation.navigate('CatalogTab', {
                    screen: 'CameraDetail',
                    params: { id: preset.camera.id, camera: preset.camera },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`Lihat ${preset.camera.name}`}
                style={({ hovered, pressed }) => [
                  styles.cameraCard,
                  hovered && styles.cameraCardHover,
                  pressed && styles.pressed,
                ]}
              >
                <SmartImage
                  uri={preset.camera.image_url}
                  style={styles.cameraImage}
                  iconSize={22}
                />
                <View style={styles.cameraBody}>
                  <Text style={styles.cameraBrand}>
                    {preset.camera.brand?.toUpperCase() || 'KAMERA'}
                  </Text>
                  <Text style={styles.cameraName} numberOfLines={2}>
                    {preset.camera.name}
                  </Text>
                  <Text style={styles.cameraMeta}>
                    {preset.camera.release_year || '—'} ·{' '}
                    {preset.camera.sensor_type || 'CCD'}
                  </Text>
                </View>
                <View style={styles.cameraArrow}>
                  <Ionicons name="arrow-forward" size={16} color={colors.ink} />
                </View>
              </Pressable>
            ) : (
              <View style={styles.noCamera}>
                <Ionicons name="camera-outline" size={18} color={colors.muted} />
                <Text style={styles.noCameraText}>
                  Preset ini bisa dipakai di kamera apa saja.
                </Text>
              </View>
            )}

            <View style={styles.dangerZone}>
              <Text style={styles.dangerLabel}>Zona hati-hati</Text>
              <PrimaryButton
                title="Hapus Panduan"
                icon="trash-outline"
                variant="danger"
                loading={isDeleting}
                disabled={isDeleting}
                onPress={confirmDelete}
              />
            </View>

            <View style={styles.footerNote}>
              <Ionicons name="cloud-done-outline" size={14} color={colors.muted} />
              <Text style={styles.footerText}>
                Tersimpan di Supabase via DigicamVault API
              </Text>
            </View>
          </View>
        </View>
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
    paddingTop: 18,
  },
  inner: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
  },
  error: {
    marginBottom: 14,
  },
  layout: {
    gap: 0,
  },
  layoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 30,
  },
  leftCol: {
    flex: 1,
    minWidth: 0,
  },
  leftColWide: {
    flex: 1.05,
  },
  rightCol: {
    flex: 1,
    minWidth: 0,
  },
  hero: {
    minHeight: 236,
    borderRadius: radius.xl,
    padding: 20,
    justifyContent: 'space-between',
    overflow: 'hidden',
    ...shadows.card,
  },
  heroDecoration: {
    position: 'absolute',
    right: -36,
    bottom: -50,
  },
  heroGlow: {
    position: 'absolute',
    top: -70,
    right: -30,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(217, 119, 6, 0.16)',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  vibeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    maxWidth: '80%',
  },
  vibeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  vibeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  heroTag: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 2.4,
    color: 'rgba(248, 247, 244, 0.4)',
  },
  heroTitle: {
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: '#FBF8F1',
    marginVertical: 20,
    maxWidth: '94%',
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    flex: 1,
    fontSize: 12,
    color: '#BDB6A9',
  },
  sectionTitle: {
    marginTop: 28,
  },
  firstSectionTitle: {
    marginTop: 0,
  },
  parameterCard: {
    paddingHorizontal: 15,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
  },
  tipsCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: '#F3DAB8',
  },
  tipsIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.65)',
  },
  tipsText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
    color: '#6B4A19',
  },
  cameraCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
  },
  cameraCardHover: {
    borderColor: colors.amberGlow,
    ...shadows.cardHover,
    transform: [{ translateY: -2 }],
  },
  cameraImage: {
    width: 80,
    height: 86,
    borderRadius: radius.md,
  },
  cameraBody: {
    flex: 1,
    gap: 2,
  },
  cameraBrand: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: colors.amberDark,
  },
  cameraName: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: colors.ink,
  },
  cameraMeta: {
    fontSize: 11,
    color: colors.muted,
  },
  cameraArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  noCamera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 16,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  noCameraText: {
    flex: 1,
    fontSize: 12,
    color: colors.muted,
  },
  pressed: {
    opacity: 0.82,
  },
  dangerZone: {
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: 10,
  },
  dangerLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
  },
  footerText: {
    fontSize: 10,
    color: colors.muted,
  },
});
