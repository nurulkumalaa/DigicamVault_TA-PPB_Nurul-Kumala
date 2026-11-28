import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, webPointer } from '../theme';

const VARIANTS = {
  primary: {
    backgroundColor: colors.amber,
    borderColor: colors.amber,
    color: colors.white,
    shadow: shadows.button,
  },
  dark: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
    color: colors.white,
    shadow: shadows.card,
  },
  outline: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    color: colors.ink,
    shadow: shadows.card,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    color: colors.inkSoft,
    shadow: null,
  },
  danger: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerSoft,
    color: colors.danger,
    shadow: null,
  },
};

export default function PrimaryButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  small = false,
  style,
  textStyle,
}) {
  const palette = VARIANTS[variant] ?? VARIANTS.primary;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ hovered, pressed }) => [
        styles.button,
        small && styles.smallButton,
        palette.shadow,
        {
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor,
        },
        hovered && !isDisabled && styles.hovered,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.color} />
      ) : icon ? (
        <Ionicons name={icon} size={small ? 16 : 18} color={palette.color} />
      ) : null}
      <Text style={[styles.text, small && styles.smallText, { color: palette.color }, textStyle]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    ...webPointer,
  },
  smallButton: {
    minHeight: 38,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: radius.pill,
  },
  hovered: {
    transform: [{ translateY: -1 }],
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  smallText: {
    fontSize: 13,
  },
});
