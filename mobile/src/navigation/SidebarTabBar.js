import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFavorites } from '../context/FavoritesContext';
import { APP_META, PROFILE } from '../constants/profile';
import {
  colors,
  gradients,
  layout,
  radius,
  shadows,
  webPointer,
} from '../theme';

const TABS = [
  {
    name: 'CatalogTab',
    label: 'Katalog',
    description: 'Koleksi kamera vintage',
    icon: 'camera-outline',
    activeIcon: 'camera',
  },
  {
    name: 'ExploreTab',
    label: 'Explore',
    description: 'Jelajahi berdasarkan mood',
    icon: 'compass-outline',
    activeIcon: 'compass',
  },
  {
    name: 'PresetTab',
    label: 'Preset',
    description: 'Resep setting foto',
    icon: 'aperture-outline',
    activeIcon: 'aperture',
  },
  {
    name: 'FavoriteTab',
    label: 'Favorit',
    description: 'Kamera yang disimpan',
    icon: 'heart-outline',
    activeIcon: 'heart',
    badgeKey: 'favorites',
  },
  {
    name: 'ProfileTab',
    label: 'Profil',
    description: 'Tentang pembuat aplikasi',
    icon: 'person-outline',
    activeIcon: 'person',
  },
];

function SidebarItem({ config, active, badge, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={config.label}
      style={({ hovered, pressed }) => [
        styles.item,
        active && styles.itemActive,
        hovered && !active && styles.itemHover,
        pressed && styles.itemPressed,
      ]}
    >
      <View style={[styles.itemIcon, active && styles.itemIconActive]}>
        <Ionicons
          name={active ? config.activeIcon : config.icon}
          size={19}
          color={active ? colors.amberGlow : colors.inkSoft}
        />
      </View>

      <View style={styles.itemTextCol}>
        <Text style={[styles.itemLabel, active && styles.itemLabelActive]}>
          {config.label}
        </Text>
        <Text
          style={[styles.itemDescription, active && styles.itemDescriptionActive]}
          numberOfLines={1}
        >
          {config.description}
        </Text>
      </View>

      {badge ? (
        <View style={[styles.badge, active && styles.badgeActive]}>
          <Text style={[styles.badgeText, active && styles.badgeTextActive]}>
            {badge > 99 ? '99+' : badge}
          </Text>
        </View>
      ) : (
        <Ionicons
          name="chevron-forward"
          size={13}
          color={active ? 'rgba(255,255,255,0.35)' : colors.lineStrong}
        />
      )}
    </Pressable>
  );
}

export default function SidebarTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const { favoriteCount } = useFavorites();
  const activeName = state.routes[state.index]?.name;

  const openTab = (route, isFocused) => {
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      navigation.navigate(route.name, route.params);
    }
  };

  const openCreateCamera = () => {
    navigation.navigate('CatalogTab', { screen: 'CreateCamera' });
  };

  const openProfile = () => {
    navigation.navigate('ProfileTab');
  };

  return (
    <View style={[styles.sidebar, { paddingTop: insets.top + 22 }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View>
          <View style={styles.brandRow}>
            <LinearGradient colors={gradients.amber} style={styles.logoMark}>
              <Ionicons name="camera" size={20} color={colors.white} />
            </LinearGradient>
            <View style={styles.brandTextCol}>
              <Text style={styles.brandName}>DigicamVault</Text>
              <Text style={styles.brandTagline}>VINTAGE CAMERA GUIDE</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Jelajahi</Text>

          <View style={styles.navList}>
            {state.routes.map((route) => {
              const config = TABS.find((tab) => tab.name === route.name);
              if (!config) return null;

              const isFocused = activeName === route.name;
              const badge =
                config.badgeKey === 'favorites' ? favoriteCount : undefined;

              return (
                <SidebarItem
                  key={route.key}
                  config={config}
                  active={isFocused}
                  badge={badge}
                  onPress={() => openTab(route, isFocused)}
                />
              );
            })}
          </View>
        </View>

        <View style={styles.bottomArea}>
          <LinearGradient
            colors={gradients.amberSoft}
            style={styles.promoCard}
          >
            <View style={styles.promoIcon}>
              <Ionicons name="sparkles" size={16} color={colors.amberDark} />
            </View>
            <Text style={styles.promoTitle}>Punya digicam baru?</Text>
            <Text style={styles.promoText}>
              Tambahkan ke katalog dan lengkapi panduan setting-nya.
            </Text>
            <Pressable
              onPress={openCreateCamera}
              accessibilityRole="button"
              style={({ hovered, pressed }) => [
                styles.promoButton,
                hovered && styles.promoButtonHover,
                pressed && styles.promoButtonPressed,
              ]}
            >
              <Ionicons name="add" size={16} color={colors.white} />
              <Text style={styles.promoButtonText}>Tambah Kamera</Text>
            </Pressable>
          </LinearGradient>

          <Pressable
            onPress={openProfile}
            accessibilityRole="button"
            accessibilityLabel="Buka profil"
            style={({ hovered }) => [
              styles.profileCard,
              hovered && styles.profileCardHover,
            ]}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{PROFILE.initials}</Text>
            </View>
            <View style={styles.profileTextCol}>
              <Text style={styles.profileName} numberOfLines={1}>
                {PROFILE.name}
              </Text>
              <Text style={styles.profileRole} numberOfLines={1}>
                {PROFILE.major}
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={14} color={colors.muted} />
          </Pressable>

          <Text style={styles.version}>
            {APP_META.name} v{APP_META.version}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: layout.sidebarWidth,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.line,
    zIndex: 20,
    ...shadows.sidebar,
    paddingBottom: 16,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingBottom: 8,
    justifyContent: 'space-between',
    gap: 24,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 5,
    paddingTop: 2,
  },
  logoMark: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.amber,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  brandTextCol: {
    flex: 1,
    minWidth: 0,
  },
  brandName: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: colors.ink,
  },
  brandTagline: {
    marginTop: 2,
    fontSize: 8.5,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: colors.muted,
  },
  divider: {
    height: 1,
    marginTop: 22,
    marginBottom: 18,
    backgroundColor: colors.line,
  },
  sectionLabel: {
    marginLeft: 12,
    marginBottom: 8,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  navList: {
    gap: 4,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    ...webPointer,
  },
  itemActive: {
    backgroundColor: colors.ink,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 3,
  },
  itemHover: {
    backgroundColor: colors.surfaceAlt,
  },
  itemPressed: {
    opacity: 0.82,
  },
  itemIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  itemIconActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  itemTextCol: {
    flex: 1,
    minWidth: 0,
  },
  itemLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.inkSoft,
  },
  itemLabelActive: {
    color: colors.white,
  },
  itemDescription: {
    marginTop: 1,
    fontSize: 10.5,
    color: colors.muted,
  },
  itemDescriptionActive: {
    color: 'rgba(255, 255, 255, 0.55)',
  },
  badge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amberSoft,
  },
  badgeActive: {
    backgroundColor: colors.amberGlow,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.amberDark,
  },
  badgeTextActive: {
    color: colors.ink,
  },
  bottomArea: {
    gap: 10,
  },
  promoCard: {
    padding: 15,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#F2DDBD',
  },
  promoIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    marginBottom: 9,
  },
  promoTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: -0.2,
    color: '#5B3B12',
  },
  promoText: {
    marginTop: 3,
    fontSize: 11,
    lineHeight: 16,
    color: '#8A6A3D',
  },
  promoButton: {
    marginTop: 12,
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
    ...webPointer,
  },
  promoButtonHover: {
    backgroundColor: colors.inkSoft,
  },
  promoButtonPressed: {
    opacity: 0.85,
  },
  promoButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    ...webPointer,
  },
  profileCardHover: {
    backgroundColor: colors.surfaceAlt,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  avatarText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
    color: colors.gold,
  },
  profileTextCol: {
    flex: 1,
    minWidth: 0,
  },
  profileName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
  },
  profileRole: {
    marginTop: 1,
    fontSize: 10,
    color: colors.muted,
  },
  version: {
    textAlign: 'center',
    fontSize: 9.5,
    fontWeight: '600',
    letterSpacing: 0.4,
    color: colors.lineStrong,
  },
});
