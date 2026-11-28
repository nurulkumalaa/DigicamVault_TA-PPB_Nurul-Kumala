import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, webPointer } from '../theme';
import { getVibeStyle } from '../constants/vibes';

function Parameter({ label, value }) {
  return (
    <View style={styles.parameter}>
      <Text style={styles.parameterLabel}>{label}</Text>
      <Text style={styles.parameterValue} numberOfLines={1}>
        {value || '—'}
      </Text>
    </View>
  );
}

export default function PresetCard({ preset, onPress, style }) {
  const vibe = getVibeStyle(preset.vibe_category);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Lihat panduan ${preset.title}`}
      style={({ hovered, pressed }) => [
        styles.card,
        hovered && styles.cardHover,
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={[styles.accentLine, { backgroundColor: vibe.dot }]} />

      <View style={styles.topRow}>
        <View style={[styles.vibeBadge, { backgroundColor: vibe.bg }]}>
          <View style={[styles.vibeDot, { backgroundColor: vibe.dot }]} />
          <Text style={[styles.vibeText, { color: vibe.text }]} numberOfLines={1}>
            {preset.vibe_category}
          </Text>
        </View>
        <View style={styles.arrowCircle}>
          <Ionicons name="arrow-up-outline" size={13} color={colors.inkSoft} />
        </View>
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {preset.title}
      </Text>

      <View style={styles.cameraRow}>
        <Ionicons name="camera-outline" size={13} color={colors.amberDark} />
        <Text style={styles.cameraName} numberOfLines={1}>
          {preset.camera_name || 'Semua kamera'}
        </Text>
      </View>

      <View style={styles.parameterBox}>
        <Parameter label="ISO" value={preset.iso} />
        <View style={styles.divider} />
        <Parameter label="WB" value={preset.white_balance} />
        <View style={styles.divider} />
        <Parameter label="EV" value={preset.exposure_comp} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    flex: 1,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 10,
    overflow: 'hidden',
    ...shadows.card,
    ...webPointer,
  },
  cardHover: {
    borderColor: colors.amberGlow,
    ...shadows.cardHover,
    transform: [{ translateY: -3 }],
  },
  accentLine: {
    position: 'absolute',
    top: 0,
    left: 20,
    width: 30,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  vibeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  vibeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  vibeText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  arrowCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
    transform: [{ rotate: '45deg' }],
  },
  title: {
    fontSize: 16.5,
    fontWeight: '800',
    letterSpacing: -0.2,
    color: colors.ink,
    lineHeight: 22,
    minHeight: 44,
  },
  cameraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cameraName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  parameterBox: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  parameter: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  parameterLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    color: colors.muted,
  },
  parameterValue: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: colors.line,
  },
});
