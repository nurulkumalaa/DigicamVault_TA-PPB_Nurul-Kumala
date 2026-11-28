import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFavorites } from '../context/FavoritesContext';
import { colors, radius, shadows, webPointer } from '../theme';

const TABS = [
  { name: 'CatalogTab', label: 'Katalog', icon: 'camera-outline', activeIcon: 'camera' },
  { name: 'ExploreTab', label: 'Explore', icon: 'compass-outline', activeIcon: 'compass' },
  { name: 'PresetTab', label: 'Preset', icon: 'aperture-outline', activeIcon: 'aperture' },
  {
    name: 'FavoriteTab',
    label: 'Favorit',
    icon: 'heart-outline',
    activeIcon: 'heart',
    badgeKey: 'favorites',
  },
  { name: 'ProfileTab', label: 'Profil', icon: 'person-outline', activeIcon: 'person' },
];

function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setVisible(false));

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return visible;
}

export default function MobileTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const { favoriteCount } = useFavorites();
  const keyboardVisible = useKeyboardVisible();
  const activeName = state.routes[state.index]?.name;

  if (keyboardVisible) return null;

  return (
    <View
      style={[styles.container, { bottom: Math.max(insets.bottom, 8) + 6 }]}
      pointerEvents="box-none"
    >
      <View style={styles.bar}>
        {state.routes.map((route) => {
          const config = TABS.find((tab) => tab.name === route.name);
          if (!config) return null;

          const isFocused = activeName === route.name;
          const badge = config.badgeKey === 'favorites' ? favoriteCount : undefined;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={config.label}
              style={({ hovered, pressed }) => [
                styles.item,
                isFocused && styles.itemActive,
                hovered && !isFocused && styles.itemHover,
                pressed && styles.itemPressed,
              ]}
            >
              <View style={styles.iconWrap}>
                <Ionicons
                  name={isFocused ? config.activeIcon : config.icon}
                  size={20}
                  color={isFocused ? colors.amberDark : colors.muted}
                />
                {badge ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {badge > 9 ? '9+' : badge}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.label, isFocused && styles.labelActive]}>
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
    zIndex: 30,
  },
  bar: {
    width: '100%',
    maxWidth: 560,
    height: 66,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(234, 228, 216, 0.9)',
    backgroundColor: Platform.OS === 'web' ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 255, 255, 0.98)',
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(18px)' } : null),
    ...shadows.floating,
  },
  item: {
    flex: 1,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: 20,
    ...webPointer,
  },
  itemActive: {
    backgroundColor: colors.amberSoft,
  },
  itemHover: {
    backgroundColor: colors.surfaceAlt,
  },
  itemPressed: {
    opacity: 0.72,
  },
  iconWrap: {
    width: 26,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 9.5,
    fontWeight: '600',
    letterSpacing: 0.1,
    color: colors.muted,
  },
  labelActive: {
    fontWeight: '800',
    color: colors.amberDark,
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -3,
    minWidth: 14,
    height: 14,
    paddingHorizontal: 3,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amber,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  badgeText: {
    fontSize: 7.5,
    fontWeight: '800',
    lineHeight: 10,
    color: colors.white,
  },
});
