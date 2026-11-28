import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Chip from '../../components/Chip';
import Field from '../../components/Field';
import InlineError from '../../components/InlineError';
import PageIntro from '../../components/PageIntro';
import PrimaryButton from '../../components/PrimaryButton';
import SmartImage from '../../components/SmartImage';
import { useResponsive } from '../../hooks/useResponsive';
import { createCamera } from '../../services/cameraService';
import { colors, radius, shadows } from '../../theme';
import { getErrorMessage } from '../../utils/errors';

const SENSOR_OPTIONS = ['CCD', 'CMOS', 'Super CCD', 'BSI-CMOS'];

export default function CreateCameraScreen({ navigation }) {
  const [form, setForm] = useState({
    name: '',
    brand: '',
    release_year: '',
    sensor_type: 'CCD',
    megapixels: '',
    lens: '',
    image_url: '',
    description: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const { isWideContent, gutter, bottomInset } = useResponsive();

  const setField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((previous) => {
        const next = { ...previous };
        delete next[key];
        return next;
      });
    }
  };

  const handleSave = async () => {
    const errors = {};
    const maxYear = new Date().getFullYear() + 1;

    if (!form.name.trim()) {
      errors.name = 'Nama kamera wajib diisi.';
    }
    if (!form.brand.trim()) {
      errors.brand = 'Brand wajib diisi.';
    }
    if (form.release_year.trim()) {
      const yearText = form.release_year.trim();
      const yearNum = Number(yearText);
      if (!/^\d{4}$/.test(yearText) || yearNum < 1900 || yearNum > maxYear) {
        errors.release_year = `Masukkan tahun antara 1900–${maxYear}.`;
      }
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSaving(true);
    setError(null);

    try {
      await createCamera({
        name: form.name.trim(),
        brand: form.brand.trim(),
        release_year: form.release_year.trim()
          ? Number(form.release_year.trim())
          : null,
        sensor_type: form.sensor_type.trim() || null,
        megapixels: form.megapixels.trim() || null,
        lens: form.lens.trim() || null,
        image_url: form.image_url.trim() || null,
        description: form.description.trim() || null,
      });

      navigation.goBack();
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
          {
            paddingHorizontal: gutter,
            paddingBottom: bottomInset + 24,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.inner}>
          <PageIntro
            eyebrow="Katalog · Kamera Baru"
            title="Tambah Kamera"
            subtitle="Lengkapi data kamera digital vintage agar mudah ditemukan di katalog."
            style={styles.intro}
          />

          <InlineError message={error} style={styles.error} />

          <View style={styles.previewCard}>
            <SmartImage
              uri={form.image_url.trim() || null}
              style={styles.previewImage}
              iconSize={28}
              accessibilityLabel="Pratinjau gambar kamera"
            />
            <View style={styles.previewBody}>
              <Text style={styles.previewLabel}>PREVIEW KARTU</Text>
              <Text style={styles.previewName} numberOfLines={2}>
                {form.name.trim() || 'Nama kamera'}
              </Text>
              <Text style={styles.previewMeta} numberOfLines={1}>
                {form.brand.trim() || 'Brand'} · {form.release_year.trim() || 'Tahun'} ·{' '}
                {form.sensor_type || 'CCD'}
              </Text>
            </View>
          </View>

          <View style={[styles.form, isWideContent && styles.formCard]}>
            <Field
              label="Nama Kamera"
              value={form.name}
              onChangeText={(value) => setField('name', value)}
              placeholder="Canon PowerShot SD1000"
              error={fieldErrors.name}
            />

            <View style={styles.row}>
              <Field
                label="Brand"
                value={form.brand}
                onChangeText={(value) => setField('brand', value)}
                placeholder="Canon"
                error={fieldErrors.brand}
                style={styles.brandField}
              />
              <Field
                label="Tahun Rilis"
                value={form.release_year}
                onChangeText={(value) => setField('release_year', value)}
                placeholder="2007"
                keyboardType="number-pad"
                maxLength={4}
                error={fieldErrors.release_year}
                style={styles.yearField}
              />
            </View>

            <View style={styles.chipField}>
              <Text style={styles.label}>Tipe Sensor</Text>
              <View style={styles.chipRow}>
                {SENSOR_OPTIONS.map((option) => (
                  <Chip
                    key={option}
                    label={option}
                    active={form.sensor_type === option}
                    onPress={() => setField('sensor_type', option)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.row}>
              <Field
                label="Megapiksel"
                value={form.megapixels}
                onChangeText={(value) => setField('megapixels', value)}
                placeholder="7.1 MP"
                style={styles.halfField}
              />
              <Field
                label="Lensa"
                value={form.lens}
                onChangeText={(value) => setField('lens', value)}
                placeholder="5.8-17.4mm f/2.8-4.9"
                style={styles.halfFieldWide}
              />
            </View>

            <Field
              label="URL / Path Gambar"
              value={form.image_url}
              onChangeText={(value) => setField('image_url', value)}
              placeholder="https://... atau /images/cameras/nama-file.jpg"
              autoCapitalize="none"
              keyboardType="url"
              hint="Opsional. Kosongkan jika belum ada foto."
            />

            <Field
              label="Deskripsi"
              value={form.description}
              onChangeText={(value) => setField('description', value)}
              placeholder="Ceritakan karakter warna dan keunikan kamera ini..."
              multiline
            />
          </View>

          <View style={[styles.actions, isWideContent && styles.actionsRow]}>
            <PrimaryButton
              title="Simpan Kamera"
              icon="add-circle-outline"
              onPress={handleSave}
              loading={isSaving}
              disabled={isSaving}
              style={styles.saveButton}
            />
            <PrimaryButton
              title="Batal"
              variant="ghost"
              onPress={() => navigation.goBack()}
              disabled={isSaving}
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
    maxWidth: 860,
    alignSelf: 'center',
  },
  intro: {
    marginBottom: 20,
  },
  error: {
    marginBottom: 16,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
  },
  previewImage: {
    width: 88,
    height: 88,
    borderRadius: radius.md,
  },
  previewBody: {
    flex: 1,
    gap: 3,
  },
  previewLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: colors.amberDark,
  },
  previewName: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  previewMeta: {
    fontSize: 11,
    color: colors.muted,
  },
  form: {
    marginTop: 22,
    gap: 16,
  },
  formCard: {
    padding: 24,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  brandField: {
    flex: 1.35,
  },
  yearField: {
    flex: 0.85,
  },
  halfField: {
    flex: 0.9,
  },
  halfFieldWide: {
    flex: 1.6,
  },
  chipField: {
    gap: 8,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.ink,
    marginLeft: 2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actions: {
    marginTop: 24,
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
