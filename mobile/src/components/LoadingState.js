import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

export default function LoadingState({ label = 'Memuat data...' }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.mark}>
        <Ionicons name="camera" size={24} color={colors.amberDark} />
      </View>
      <ActivityIndicator size="small" color={colors.amber} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
    backgroundColor: colors.background,
  },
  mark: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amberSoft,
    borderWidth: 1,
    borderColor: '#F4DDBB',
    marginBottom: 2,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.muted,
  },
});
