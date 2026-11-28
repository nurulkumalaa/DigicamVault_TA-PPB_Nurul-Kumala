import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, webPointer } from '../theme';

export default function Chip({ label, active = false, onPress, icon, dotColor, style }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ hovered, pressed }) => [
        styles.chip,
        active && styles.activeChip,
        hovered && !active && styles.hoverChip,
        pressed && styles.pressed,
        style,
      ]}
    >
      {dotColor ? (
        <View
          style={[
            styles.dot,
            { backgroundColor: dotColor },
            active && styles.dotActive,
          ]}
        />
      ) : icon ? (
        <Ionicons
          name={icon}
          size={14}
          color={active ? colors.white : colors.inkSoft}
        />
      ) : null}
      <Text style={[styles.text, active && styles.activeText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
    ...webPointer,
  },
  activeChip: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 3,
  },
  hoverChip: {
    borderColor: colors.amberGlow,
    backgroundColor: colors.amberSoft,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  dotActive: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
  },
  text: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  activeText: {
    color: colors.white,
    fontWeight: '700',
  },
});
