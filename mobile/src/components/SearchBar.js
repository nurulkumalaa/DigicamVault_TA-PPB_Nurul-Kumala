import React, { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows, webPointer } from '../theme';

export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'Cari kamera vintage...',
  style,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, focused && styles.wrapperFocused, style]}>
      <View style={[styles.iconCircle, focused && styles.iconCircleFocused]}>
        <Ionicons name="search" size={15} color={focused ? colors.ink : colors.white} />
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        selectionColor={colors.amber}
        style={styles.input}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {value ? (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Hapus pencarian"
          style={({ hovered }) => [styles.clear, hovered && styles.clearHover]}
        >
          <Ionicons name="close" size={13} color={colors.inkSoft} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    height: 54,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
    ...webPointer,
  },
  wrapperFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.white,
    shadowColor: colors.amber,
    shadowOpacity: 0.16,
    shadowRadius: 18,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleFocused: {
    backgroundColor: colors.amberSoft,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.ink,
    paddingVertical: 0,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null),
  },
  clear: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
    ...webPointer,
  },
  clearHover: {
    backgroundColor: colors.line,
  },
});
