import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius } from '../theme';

export default function Field({
  label,
  hint,
  error,
  multiline = false,
  style,
  inputStyle,
  ...inputProps
}) {
  const [focused, setFocused] = useState(false);

  const handleFocus = (event) => {
    setFocused(true);
    inputProps.onFocus?.(event);
  };

  const handleBlur = (event) => {
    setFocused(false);
    inputProps.onBlur?.(event);
  };

  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={colors.muted}
        selectionColor={colors.amber}
        {...inputProps}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={[
          styles.input,
          multiline && styles.multilineInput,
          focused && styles.inputFocused,
          error && styles.inputError,
          inputStyle,
        ]}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
      {error ? (
        <View style={styles.messageRow}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : hint ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.ink,
    marginLeft: 2,
  },
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    fontSize: 14,
    color: colors.ink,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null),
  },
  inputFocused: {
    borderColor: colors.amber,
    backgroundColor: colors.white,
    shadowColor: colors.amber,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 2,
  },
  multilineInput: {
    minHeight: 104,
    paddingTop: 13,
    lineHeight: 21,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  errorText: {
    fontSize: 12,
    color: colors.danger,
    marginLeft: 2,
  },
  hintText: {
    fontSize: 11.5,
    lineHeight: 17,
    color: colors.muted,
    marginLeft: 2,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
