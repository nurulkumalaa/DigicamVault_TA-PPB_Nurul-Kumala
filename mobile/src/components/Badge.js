import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const TONES = {
  neutral: { backgroundColor: colors.surfaceAlt, color: colors.inkSoft },
  amber: { backgroundColor: colors.amberSoft, color: colors.amberDark },
  dark: { backgroundColor: colors.ink, color: colors.background },
  danger: { backgroundColor: colors.dangerSoft, color: colors.danger },
  success: { backgroundColor: '#E8F1E7', color: colors.success },
};

export default function Badge({ label, tone = 'neutral', style, textStyle }) {
  if (!label) return null;

  const palette = TONES[tone] ?? TONES.neutral;

  return (
    <View style={[styles.badge, { backgroundColor: palette.backgroundColor }, style]}>
      <Text style={[styles.text, { color: palette.color }, textStyle]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
});
