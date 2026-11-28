import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { resolveImageUrl } from '../config/api';
import { colors } from '../theme';

/**
 * Gambar dengan fallback ikon kamera jika URL kosong / gagal dimuat.
 * URL relatif dari backend (mis. /images/cameras/...) otomatis diarahkan
 * ke origin API yang sedang aktif.
 */
export default function SmartImage({ uri, style, iconSize = 26, accessibilityLabel }) {
  const resolvedUri = resolveImageUrl(uri);
  const [failed, setFailed] = useState(!resolvedUri);

  useEffect(() => {
    setFailed(!resolveImageUrl(uri));
  }, [uri]);

  if (failed || !resolvedUri) {
    return (
      <View
        style={[styles.fallback, style]}
        accessible
        accessibilityLabel={accessibilityLabel || 'Gambar kamera tidak tersedia'}
      >
        <Ionicons name="camera-outline" size={iconSize} color={colors.muted} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: resolvedUri }}
      style={style}
      resizeMode="cover"
      onError={() => setFailed(true)}
      accessibilityLabel={accessibilityLabel}
    />
  );
}

const styles = StyleSheet.create({
  fallback: {
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
