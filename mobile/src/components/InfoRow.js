import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function InfoRow({ icon, label, value, last = false }) {
  return (
    <View style={[styles.row, !last && styles.border]}>
      <View style={styles.iconWrapper}>
        <Ionicons name={icon} size={16} color={colors.amberDark} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value} numberOfLines={2}>
        {value || '—'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
  },
  border: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  iconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amberSoft,
  },
  label: {
    flex: 1,
    fontSize: 13,
    color: colors.inkSoft,
  },
  value: {
    maxWidth: '52%',
    fontSize: 13,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'right',
  },
});
