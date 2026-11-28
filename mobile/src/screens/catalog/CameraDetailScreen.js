import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import ErrorState from '../../components/ErrorState';
import LoadingState from '../../components/LoadingState';
import PrimaryButton from '../../components/PrimaryButton';
import SectionTitle from '../../components/SectionTitle';
import SmartImage from '../../components/SmartImage';
import { useFavorites } from '../../context/FavoritesContext';
import { useResponsive } from '../../hooks/useResponsive';
import { deleteCamera, fetchCamera } from '../../services/cameraService';
import { colors, radius, shadows } from '../../theme';
import { confirmDialog, notifyDialog } from '../../utils/dialogs';
import { getErrorMessage } from '../../utils/errors';

function SpecCard({ icon, label, value }) {
  return (
    <View style={styles.specCard}>
      <View style={styles.specIcon}>
        <Ionicons name={icon} size={16} color={colors.amberDark} />
      </View>
      <Text style={styles.specLabel}>{label}</Text>
      <Text style={styles.specValue} numberOfLines={3}>
        {value || '—'}
      </Text>
    </View>
  );
}

export default function CameraDetailScreen({ route, navigation }) {
  const initialCamera = route.params?.camera ?? null;
  const cameraId = route.params?.id ?? initialCamera?.id;

  const [camera, setCamera] = useState(initialCamera);
  const [isLoading, setIsLoading] = useState(!initialCamera);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { isFavorite, toggleFavorite } = useFavorites();
  const { isWideContent, gutter, bottomInset } = useResponsive();

  const loadCamera = useCallback(async () => {
    if (!cameraId) {
      setError('ID kamera tidak ditemukan.');
      setIsLoading(false);
      return;
    }

    try {
      const data = await fetchCamera(cameraId);
      if (!data) throw new Error('Kamera tidak ditemukan.');
      setCamera(data);
      setError(null);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, [cameraId]);

  useFocusEffect(
    useCallback(() => {
      loadCamera();
    }, [loadCamera]),
  );

  const handleRetry = () => {
    setIsLoading(true);
    loadCamera();
  };

  const handleDelete = () => {
    if (!camera || isDeleting) return;

    confirmDialog({
      title: 'Hapus kamera ini?',
      message: `${camera.name} akan dihapus dari katalog. Preset yang memakainya tetap tersimpan, tetapi tidak lagi terhubung ke kamera ini.`,
      confirmText: 'Hapus',
      cancelText: 'Batal',
      destructive: true,
      onConfirm: async () => {
        setIsDeleting(true);
        try {
          await deleteCamera(camera.id);
          navigation.popToTop();
        } catch (requestError) {
          notifyDialog({
            title: 'Gagal menghapus kamera',
            message: getErrorMessage(requestError),
          });
        } finally {
          setIsDeleting(false);
        }
      },
    });
  };

  if (isLoading && !camera) {
    return <LoadingState label="Memuat detail kamera..." />;
  }

  if (!camera) {
    return (
      <ErrorState
        title="Kamera tidak dapat dimuat"
        message={error || 'Data kamera tidak ditemukan.'}
        onRetry={handleRetry}
      />
    );
  }

  const saved = isFavorite(camera.id);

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
        {error ? (
          <View style={styles.inlineError}>
            <Ionicons name="alert-circle-outline" size={15} color={colors.danger} />
            <Text style={styles.inlineErrorText}>{error}</Text>
            <Pressable onPress={handleRetry} hitSlop={8}>
              <Text style={styles.retryText}>Coba lagi</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.layout, isWideContent && styles.layoutWide]}>
          <View style={[styles.heroCol, isWideContent && styles.heroColWide]}>
            <View style={[styles.hero, isWideContent && styles.heroWide]}>
              <SmartImage
                uri={camera.image_url}
                style={styles.heroImage}
                iconSize={42}
                accessibilityLabel={`Foto ${camera.name}`}
              />
              <LinearGradient
                colors={[
                  'rgba(22, 22, 28, 0.02)',
                  'rgba(22, 22, 28, 0.12)',
                  'rgba(22, 22, 28, 0.9)',
                ]}
                locations={[0, 0.45, 1]}
                style={StyleSheet.absoluteFillObject}
                pointerEvents="none"
              />

              <View style={styles.heroTop}>
                <View style={styles.heroPill}>
                  <Text style={styles.heroPillText}>
                    {camera.release_year || '—'} · {camera.sensor_type || 'DIGITAL'}
                  </Text>
                </View>
                <Pressable
                  onPress={() => toggleFavorite(camera.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: saved }}
                  accessibilityLabel={saved ? 'Hapus dari favorit' : 'Simpan ke favorit'}
                  style={({ hovered, pressed }) => [
                    styles.heroHeart,
                    hovered && styles.heroHeartHover,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={saved ? 'heart' : 'heart-outline'}
                    size={18}
                    color={saved ? colors.amberDark : colors.ink}
                  />
                </Pressable>
              </View>

              <View style={styles.heroBottom}>
                <Text style={styles.heroBrand}>
                  {camera.brand?.toUpperCase() || 'KAMERA'}
                </Text>
                <Text style={styles.heroName}>{camera.name}</Text>
                <View style={styles.heroMetaRow}>
                  {camera.megapixels ? (
                    <View style={styles.heroMetaPill}>
                      <Ionicons name="sparkles-outline" size={11} color={colors.gold} />
                      <Text style={styles.heroMetaText}>{camera.megapixels}</Text>
                    </View>
                  ) : null}
                  {camera.lens ? (
                    <View style={styles.heroMetaPill}>
                      <Ionicons name="aperture-outline" size={11} color={colors.gold} />
                      <Text style={styles.heroMetaText} numberOfLines={1}>
                        {camera.lens}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>

            <View style={styles.actions}>
              <PrimaryButton
                title={saved ? 'Tersimpan di Favorit' : 'Simpan ke Favorit'}
                icon={saved ? 'heart' : 'heart-outline'}
                variant={saved ? 'primary' : 'dark'}
                onPress={() => toggleFavorite(camera.id)}
              />
              <View style={styles.actionRow}>
                <PrimaryButton
                  title="Edit"
                  icon="create-outline"
                  variant="outline"
                  onPress={() => navigation.navigate('EditCamera', { camera })}
                  style={styles.actionButton}
                />
                <PrimaryButton
                  title="Hapus"
                  icon="trash-outline"
                  variant="danger"
                  loading={isDeleting}
                  disabled={isDeleting}
                  onPress={handleDelete}
                  style={styles.actionButton}
                />
              </View>
            </View>
          </View>

          <View style={styles.infoCol}>
            <SectionTitle
              style={[styles.sectionTitle, isWideContent && styles.firstSectionTitle]}
            >
              Spesifikasi
            </SectionTitle>
            <View style={styles.specGrid}>
              <SpecCard
                icon="hardware-chip-outline"
                label="Tipe Sensor"
                value={camera.sensor_type}
              />
              <SpecCard
                icon="sparkles-outline"
                label="Megapiksel"
                value={camera.megapixels}
              />
              <SpecCard icon="aperture-outline" label="Lensa" value={camera.lens} />
              <SpecCard
                icon="calendar-outline"
                label="Tahun Rilis"
                value={camera.release_year}
              />
            </View>

            <SectionTitle style={styles.sectionTitle}>Tentang Kamera</SectionTitle>
            <View style={styles.descriptionCard}>
              <Text style={styles.descriptionText}>
                {camera.description || 'Belum ada deskripsi untuk kamera ini.'}
              </Text>
            </View>

            <View style={styles.noteCard}>
              <View style={styles.noteIcon}>
                <Ionicons name="bulb-outline" size={17} color={colors.amberDark} />
              </View>
              <Text style={styles.noteText}>
                Cari preset dengan vibe yang cocok untuk mengeluarkan karakter khas
                kamera ini. Buka tab Preset lalu pilih suasana foto favoritmu.
              </Text>
            </View>

            <View style={styles.footerNote}>
              <Ionicons name="cloud-done-outline" size={14} color={colors.muted} />
              <Text style={styles.footerText}>
                Data tersinkron dengan API DigicamVault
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
    maxWidth: 1180,
    alignSelf: 'center',
  },
  layout: {
    gap: 0,
  },
  layoutWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 30,
  },
  heroCol: {
    width: '100%',
  },
  heroColWide: {
    flex: 1.02,
    minWidth: 0,
  },
  infoCol: {
    flex: 1,
    minWidth: 0,
  },
  inlineError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.dangerSoft,
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: colors.danger,
  },
  retryText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.danger,
    textDecorationLine: 'underline',
  },
  hero: {
    height: 330,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
    ...shadows.card,
  },
  heroWide: {
    height: 470,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroTop: {
    position: 'absolute',
    top: 15,
    left: 15,
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroPill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(251, 249, 244, 0.94)',
  },
  heroPillText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.ink,
  },
  heroHeart: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(251, 249, 244, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroHeartHover: {
    backgroundColor: colors.amberSoft,
  },
  heroBottom: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 20,
  },
  heroBrand: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: colors.amberGlow,
  },
  heroName: {
    marginTop: 6,
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: '#FBF8F1',
  },
  heroMetaRow: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  heroMetaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: '100%',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  heroMetaText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(251, 248, 241, 0.9)',
  },
  pressed: {
    opacity: 0.78,
  },
  actions: {
    marginTop: 16,
    gap: 10,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
  sectionTitle: {
    marginTop: 30,
  },
  firstSectionTitle: {
    marginTop: 0,
  },
  specGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  specCard: {
    flexBasis: '46%',
    flexGrow: 1,
    minWidth: 0,
    minHeight: 106,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 4,
    ...shadows.card,
  },
  specIcon: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: colors.amberSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  specLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  specValue: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  descriptionCard: {
    padding: 17,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderLeftWidth: 3,
    borderLeftColor: colors.amber,
  },
  descriptionText: {
    fontSize: 13.5,
    lineHeight: 22,
    color: colors.inkSoft,
  },
  noteCard: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    padding: 15,
    borderRadius: radius.lg,
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: '#F3DAB8',
  },
  noteIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  noteText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 18,
    color: '#7A5722',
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
