import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, webPointer } from '../theme';

export default function EmptyState({
  icon = 'albums-outline',
  title = 'Belum ada data',
  message = 'Data akan muncul di sini setelah ditambahkan.',
  actionLabel,
  onAction,
}) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={27} color={colors.amberDark} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          style={({ hovered, pressed }) => [
            styles.button,
            hovered && styles.buttonHover,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.buttonText}>{actionLabel}</Text>
          <Ionicons name="arrow-forward" size={14} color={colors.white} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 54,
    gap: 9,
  },
  iconCircle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: '#F4DDBB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
    color: colors.ink,
    textAlign: 'center',
  },
  message: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.muted,
    textAlign: 'center',
    maxWidth: 320,
  },
  button: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    ...shadows.card,
    ...webPointer,
  },
  buttonHover: {
    backgroundColor: colors.inkSoft,
    transform: [{ translateY: -1 }],
  },
  pressed: {
    opacity: 0.82,
  },
  buttonText: {
    color: colors.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
});
