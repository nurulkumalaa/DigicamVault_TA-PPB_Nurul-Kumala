import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export default function SectionTitle({ children, style, action }) {
  return (
    <View style={[styles.row, style]}>
      <Text style={styles.text}>{children}</Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  text: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
    color: colors.ink,
  },
});
