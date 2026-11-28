import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Chip from '../../components/Chip';
import Field from '../../components/Field';
import InlineError from '../../components/InlineError';
import PageIntro from '../../components/PageIntro';
import PrimaryButton from '../../components/PrimaryButton';
import SectionTitle from '../../components/SectionTitle';
import SmartImage from '../../components/SmartImage';
import { VIBE_CATEGORIES, getVibeStyle } from '../../constants/vibes';
import { useResponsive } from '../../hooks/useResponsive';
import { fetchCameras } from '../../services/cameraService';
import { createPreset } from '../../services/presetService';
import { colors, radius, shadows } from '../../theme';
import { notifyDialog } from '../../utils/dialogs';
import { getErrorMessage } from '../../utils/errors';

const INITIAL_FORM = {
  title: '',
  vibe_category: 'Y2K Flash',
  camera_id: null,
  iso: '',
  white_balance: '',
  exposure_comp: '',
  flash_mode: '',
  color_mode: '',
  tips: '',
};

const trimOrNull = (value) => (value.trim() ? value.trim() : null);

function CameraOption({ camera, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.cameraOption,
        selected && styles.cameraOptionActive,
        pressed && styles.pressed,
      ]}
    >
      <SmartImage uri={camera.image_url} style={styles.cameraImage} iconSize={20} />
      <Text style={styles.cameraName} numberOfLines={2}>
        {camera.name}
      </Text>
      <Text style={styles.cameraBrand} numberOfLines={1}>
        {camera.brand}
      </Text>
      {selected ? (
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={10} color={colors.background} />
        </View>
      ) : null}
    </Pressable>
  );
}

export default function CreatePresetScreen({ navigation }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [cameras, setCameras] = useState([]);
  const [isLoadingCameras, setIsLoadingCameras] = useState(true);
  const [cameraError, setCameraError] = useState(null);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const { isWideContent, gutter, bottomInset } = useResponsive();

  const setField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const loadCameras = useCallback(async () => {
    setIsLoadingCameras(true);
    setCameraError(null);

    try {
      const data = await fetchCameras();
      setCameras(data);
    } catch (requestError) {
      setCameraError(getErrorMessage(requestError));
    } finally {
      setIsLoadingCameras(false);
    }
  }, []);

  useEffect(() => {
    loadCameras();
  }, [loadCameras]);

  const validate = () => {
    const errors = {};

    if (!form.title.trim()) errors.title = 'Judul preset wajib diisi.';
    if (!form.vibe_category) errors.vibe_category = 'Pilih kategori vibe terlebih dahulu.';

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setIsSaving(true);
    setError(null);

    try {
      await createPreset({
        title: form.title.trim(),
        vibe_category: form.vibe_category,
        camera_id: form.camera_id || null,
        iso: trimOrNull(form.iso),
        white_balance: trimOrNull(form.white_balance),
        exposure_comp: trimOrNull(form.exposure_comp),
        flash_mode: trimOrNull(form.flash_mode),
        color_mode: trimOrNull(form.color_mode),
        tips: trimOrNull(form.tips),
      });

      notifyDialog({
        title: 'Preset tersimpan',
        message: 'Panduan setting berhasil ditambahkan ke katalog DigicamVault.',
        buttonText: 'Selesai',
        onDismiss: () => navigation.goBack(),
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: gutter, paddingBottom: bottomInset + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
        <PageIntro
          eyebrow="Pustaka · Preset Baru"
          title="Tambah Preset"
          subtitle="Simpan resep setting foto terbaikmu agar mudah dipakai ulang."
          style={styles.intro}
        />

        <InlineError message={error} style={styles.error} />

        <View style={[styles.form, isWideContent && styles.formCard]}>
          <Field
            label="Judul Preset"
            value={form.title}
            onChangeText={(value) => setField('title', value)}
            placeholder="Contoh: Y2K Flash Portrait"
            error={fieldErrors.title}
          />

          <View style={styles.section}>
            <Text style={styles.label}>Kategori Vibe</Text>
            <View style={styles.chipRow}>
              {VIBE_CATEGORIES.map((vibe) => (
                <Chip
                  key={vibe}
                  label={vibe}
                  dotColor={getVibeStyle(vibe).dot}
                  active={form.vibe_category === vibe}
                  onPress={() => setField('vibe_category', vibe)}
                />
              ))}
            </View>
            {fieldErrors.vibe_category ? (
              <Text style={styles.fieldError}>{fieldErrors.vibe_category}</Text>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Kamera Rekomendasi</Text>
            <Text style={styles.hint}>
              Opsional. Pilih kamera yang paling cocok dengan karakter preset ini.
            </Text>

            {isLoadingCameras ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.amber} />
                <Text style={styles.loadingText}>Memuat daftar kamera...</Text>
              </View>
            ) : cameraError ? (
              <View style={styles.cameraErrorBox}>
                <Text style={styles.cameraErrorText}>{cameraError}</Text>
                <Pressable onPress={loadCameras} hitSlop={8}>
                  <Text style={styles.retryText}>Coba lagi</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.cameraList}
                >
                  <Pressable
                    onPress={() => setField('camera_id', null)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: form.camera_id === null }}
                    style={({ pressed }) => [
                      styles.cameraOption,
                      form.camera_id === null && styles.cameraOptionActive,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.allCameraImage}>
                      <Ionicons name="images-outline" size={22} color={colors.ink} />
                    </View>
                    <Text style={styles.cameraName} numberOfLines={2}>
                      Semua kamera
                    </Text>
                    <Text style={styles.cameraBrand} numberOfLines={1}>
                      Tanpa kamera khusus
                    </Text>
                    {form.camera_id === null ? (
                      <View style={styles.checkCircle}>
                        <Ionicons name="checkmark" size={10} color={colors.background} />
                      </View>
                    ) : null}
                  </Pressable>

                  {cameras.map((camera) => (
                    <CameraOption
                      key={camera.id}
                      camera={camera}
                      selected={form.camera_id === camera.id}
                      onPress={() => setField('camera_id', camera.id)}
                    />
                  ))}
                </ScrollView>
                {cameras.length === 0 ? (
                  <Text style={styles.hint}>
                    Belum ada kamera di database. Preset tetap bisa disimpan tanpa kamera.
                  </Text>
                ) : null}
              </>
            )}
          </View>

          <SectionTitle style={styles.parameterTitle}>Parameter Kamera</SectionTitle>

          <View style={styles.row}>
            <Field
              label="ISO"
              value={form.iso}
              onChangeText={(value) => setField('iso', value)}
              placeholder="400"
              style={styles.flexField}
            />
            <Field
              label="White Balance"
              value={form.white_balance}
              onChangeText={(value) => setField('white_balance', value)}
              placeholder="Daylight"
              style={styles.flexField}
            />
          </View>

          <View style={styles.row}>
            <Field
              label="Exposure"
              value={form.exposure_comp}
              onChangeText={(value) => setField('exposure_comp', value)}
              placeholder="+0.7 EV"
              style={styles.flexField}
            />
            <Field
              label="Flash Mode"
              value={form.flash_mode}
              onChangeText={(value) => setField('flash_mode', value)}
              placeholder="Flash On"
              style={styles.flexField}
            />
          </View>

          <Field
            label="Color Profile"
            value={form.color_mode}
            onChangeText={(value) => setField('color_mode', value)}
            placeholder="Vivid / Chrome / B&W"
          />

          <Field
            label="Tips Pemotretan"
            value={form.tips}
            onChangeText={(value) => setField('tips', value)}
            placeholder="Tuliskan jarak flash, waktu terbaik, atau trik komposisi..."
            multiline
            hint="Semakin spesifik tipsnya, semakin mudah preset ini dipakai."
          />
        </View>

        <View style={styles.noteBox}>
          <Ionicons name="sparkles-outline" size={17} color={colors.amberDark} />
          <Text style={styles.noteText}>
            Parameter lain boleh dikosongkan. Pengguna tetap bisa memakai panduan
            ini sebagai titik awal.
          </Text>
        </View>

        <View style={[styles.actions, isWideContent && styles.actionsRow]}>
          <PrimaryButton
            title="Simpan Preset"
            icon="save-outline"
            loading={isSaving}
            disabled={isSaving}
            onPress={handleSubmit}
            style={styles.saveButton}
          />
          <PrimaryButton
            title="Batal"
            variant="ghost"
            disabled={isSaving}
            onPress={() => navigation.goBack()}
          />
        </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: 22,
  },
  inner: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
  },
  intro: {
    marginBottom: 20,
  },
  error: {
    marginTop: 0,
    marginBottom: 16,
  },
  form: {
    marginTop: 22,
    gap: 18,
  },
  formCard: {
    padding: 24,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
  },
  hint: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fieldError: {
    fontSize: 11,
    color: colors.danger,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 18,
  },
  loadingText: {
    fontSize: 12,
    color: colors.muted,
  },
  cameraErrorBox: {
    gap: 6,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  cameraErrorText: {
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
  cameraList: {
    gap: 9,
    paddingTop: 4,
    paddingRight: 4,
  },
  cameraOption: {
    width: 126,
    padding: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    gap: 4,
    ...shadows.card,
  },
  cameraOptionActive: {
    borderColor: colors.amber,
    backgroundColor: colors.amberSoft,
  },
  cameraImage: {
    width: '100%',
    height: 64,
    borderRadius: 9,
  },
  allCameraImage: {
    width: '100%',
    height: 64,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  cameraName: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 15,
    color: colors.ink,
    marginTop: 2,
  },
  cameraBrand: {
    fontSize: 9,
    color: colors.muted,
  },
  checkCircle: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amberDark,
  },
  pressed: {
    opacity: 0.8,
  },
  parameterTitle: {
    marginTop: 4,
    marginBottom: -4,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  flexField: {
    flex: 1,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    padding: 13,
    borderRadius: radius.md,
    backgroundColor: colors.amberSoft,
    marginTop: 22,
  },
  noteText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
    color: '#6B4A19',
  },
  actions: {
    marginTop: 22,
    gap: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  saveButton: {
    flex: 1,
  },
});
