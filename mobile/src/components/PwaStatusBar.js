import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { usePwa } from '../context/PwaContext';
import { useResponsive } from '../hooks/useResponsive';
import { colors, layout, radius, shadows } from '../theme';

export default function PwaStatusBar() {
  const { isOffline } = usePwa();
  const { showSidebar } = useResponsive();

  if (Platform.OS !== 'web' || !isOffline) return null;

  return (
    <View
      style={[
        styles.wrapper,
        showSidebar && { left: layout.sidebarWidth + 20 },
      ]}
      pointerEvents="box-none"
    >
      <View style={styles.offlineBanner}>
        <View style={styles.offlineDot} />
        <Text style={styles.offlineText}>
          Mode Offline — Menampilkan data tersimpan dari cache
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    zIndex: 60,
    alignItems: 'center',
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    ...shadows.floating,
  },
  offlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.amberBright,
  },
  offlineText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.white,
  },
});
