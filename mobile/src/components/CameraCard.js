import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, shadows, webPointer } from '../theme';
import SmartImage from './SmartImage';

function FavoriteBadge({ isFavorite, floating = false, onToggle }) {
  const icon = (
    <Ionicons
      name={isFavorite ? 'heart' : 'heart-outline'}
      size={floating ? 16 : 14}
      color={isFavorite ? colors.amberDark : colors.muted}
    />
  );

  if (onToggle) {
    return (
      <Pressable
        onPress={(event) => {
          event?.stopPropagation?.();
          onToggle();
        }}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityState={{ selected: isFavorite }}
        accessibilityLabel={
          isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'
        }
        style={({ hovered, pressed }) => [
          styles.favoriteCircle,
          floating && styles.favoriteCircleFloating,
          isFavorite && styles.favoriteCircleActive,
          hovered && styles.favoriteCircleHover,
          pressed && styles.favoriteCirclePressed,
        ]}
      >
        {icon}
      </Pressable>
    );
  }

  return (
    <View
      style={[
        styles.favoriteCircle,
        floating && styles.favoriteCircleFloating,
        isFavorite && styles.favoriteCircleActive,
      ]}
    >
      {icon}
    </View>
  );
}

export default function CameraCard({
  camera,
  onPress,
  onToggleFavorite,
  isFavorite = false,
  layout = 'row',
  style,
}) {
  const isGrid = layout === 'grid';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Lihat detail ${camera.name}`}
      style={({ hovered, pressed }) => [
        styles.card,
        isGrid && styles.cardGrid,
        hovered && styles.cardHover,
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={isGrid ? styles.imageWrapGrid : null}>
        <SmartImage
          uri={camera.image_url}
          style={isGrid ? styles.imageGrid : styles.image}
          iconSize={isGrid ? 34 : 30}
          accessibilityLabel={`Foto ${camera.name}`}
        />

        {isGrid ? (
          <>
            <LinearGradient
              colors={['rgba(18, 18, 23, 0)', 'rgba(18, 18, 23, 0.36)']}
              locations={[0.55, 1]}
              style={StyleSheet.absoluteFillObject}
              pointerEvents="none"
            />
            <View style={styles.gridHeart}>
              <FavoriteBadge
                isFavorite={isFavorite}
                floating
                onToggle={onToggleFavorite}
              />
            </View>
            {camera.release_year ? (
              <View style={styles.gridYearPill}>
                <Text style={styles.gridYearText}>{camera.release_year}</Text>
              </View>
            ) : null}
          </>
        ) : null}
      </View>

      <View style={[styles.body, isGrid && styles.bodyGrid]}>
        <View style={styles.topRow}>
          <Text style={styles.brand} numberOfLines={1}>
            {camera.brand || 'DIGITAL CAMERA'}
          </Text>
          {!isGrid ? (
            <FavoriteBadge
              isFavorite={isFavorite}
              onToggle={onToggleFavorite}
            />
          ) : null}
        </View>

        <Text style={[styles.name, isGrid && styles.nameGrid]} numberOfLines={2}>
          {camera.name}
        </Text>

        <View style={styles.badgeRow}>
          {!isGrid && camera.release_year ? (
            <View style={styles.pillBadge}>
              <Ionicons name="calendar-outline" size={10} color={colors.amberDark} />
              <Text style={styles.pillText}>{camera.release_year}</Text>
            </View>
          ) : null}
          <View style={styles.pillBadge}>
            <Ionicons name="hardware-chip-outline" size={10} color={colors.amberDark} />
            <Text style={styles.pillText}>{camera.sensor_type || 'CCD'}</Text>
          </View>
          {camera.megapixels ? (
            <View style={styles.pillBadge}>
              <Ionicons name="sparkles-outline" size={10} color={colors.amberDark} />
              <Text style={styles.pillText}>{camera.megapixels}</Text>
            </View>
          ) : null}
        </View>

        {isGrid ? (
          <View style={styles.gridFooter}>
            <Text style={styles.gridCta}>Lihat detail</Text>
            <View style={styles.gridArrow}>
              <Ionicons name="arrow-forward" size={14} color={colors.ink} />
            </View>
          </View>
        ) : null}
      </View>

      {!isGrid ? (
        <View style={styles.rowArrow}>
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    padding: 11,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    ...shadows.card,
    ...webPointer,
  },
  cardGrid: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: 0,
    padding: 0,
    overflow: 'hidden',
  },
  cardHover: {
    borderColor: colors.amberGlow,
    ...shadows.cardHover,
    transform: [{ translateY: -3 }],
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  image: {
    width: 98,
    height: 98,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  imageWrapGrid: {
    position: 'relative',
    width: '100%',
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
  },
  imageGrid: {
    width: '100%',
    aspectRatio: 1.5,
    backgroundColor: colors.surfaceAlt,
  },
  gridHeart: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 2,
  },
  gridYearPill: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(20, 20, 26, 0.74)',
  },
  gridYearText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    color: colors.white,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    gap: 5,
    minWidth: 0,
  },
  bodyGrid: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 15,
    gap: 7,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brand: {
    flex: 1,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.amberDark,
  },
  favoriteCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    ...webPointer,
  },
  favoriteCircleFloating: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 3,
  },
  favoriteCircleActive: {
    backgroundColor: colors.amberSoft,
  },
  favoriteCircleHover: {
    transform: [{ scale: 1.08 }],
    backgroundColor: colors.amberSoft,
  },
  favoriteCirclePressed: {
    transform: [{ scale: 0.92 }],
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
    color: colors.ink,
  },
  nameGrid: {
    fontSize: 17,
    lineHeight: 23,
    letterSpacing: -0.2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  pillText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  gridFooter: {
    marginTop: 'auto',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gridCta: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.1,
    color: colors.inkSoft,
  },
  gridArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amberSoft,
  },
  rowArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
});
