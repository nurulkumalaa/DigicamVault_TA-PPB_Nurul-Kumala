import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import SmartImage from '../../components/SmartImage';
import { APP_META, PROFILE } from '../../constants/profile';
import { useResponsive } from '../../hooks/useResponsive';
import { colors, radius, shadows } from '../../theme';

const PROFILE_BANNER = require('../../../assets/profile-banner.jpg');

const HIGHLIGHTS = [
  {
    icon: 'camera-outline',
    title: 'Katalog Kamera Vintage',
    text: 'Koleksi digicam era 2000-an lengkap dengan sensor, lensa, dan karakter warnanya.',
  },
  {
    icon: 'compass-outline',
    title: 'Eksplor Mood & Tone',
    text: 'Cari rekomendasi kamera dan preset dari suasana foto seperti Warm 2000s & Flash Night.',
  },
  {
    icon: 'aperture-outline',
    title: 'Panduan Setting Siap Pakai',
    text: 'Resep ISO, white balance, exposure, dan flash untuk hasil foto bergaya retro.',
  },
];

function MetaCard({ icon, iconColor, iconBg, label, value }) {
  return (
    <View style={styles.metaCard}>
      <View style={[styles.metaIconBox, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={21} color={iconColor} />
      </View>
      <View style={styles.metaTextGroup}>
        <Text style={styles.metaLabel} numberOfLines={1}>
          {label}
        </Text>
        <Text
          style={styles.metaValue}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { isWideContent, bottomInset, contentStyle } = useResponsive();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          contentStyle,
          { paddingBottom: bottomInset },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.container, isWideContent && styles.containerWide]}>
          {isWideContent ? (
            <>
              <View style={styles.desktopHeroCard}>
                <View style={styles.desktopBannerWrap}>
                  <SmartImage
                    source={PROFILE_BANNER}
                    style={styles.bannerImage}
                    iconSize={34}
                    accessibilityLabel="Foto kamera digital vintage di atas meja kayu"
                  />
                  <LinearGradient
                    colors={['rgba(18, 18, 23, 0)', 'rgba(18, 18, 23, 0.32)']}
                    locations={[0.45, 1]}
                    style={StyleSheet.absoluteFillObject}
                    pointerEvents="none"
                  />
                </View>

                <View style={styles.desktopProfileBar}>
                  <View
                    style={styles.desktopAvatarRing}
                    accessible
                    accessibilityLabel={`Avatar ${PROFILE.name}`}
                  >
                    <View style={styles.avatarCircle}>
                      <Text style={styles.avatarText}>{PROFILE.initials}</Text>
                    </View>
                  </View>

                  <View style={styles.desktopIdentity}>
                    <View style={styles.desktopNameRow}>
                      <Text style={styles.desktopName}>{PROFILE.name}</Text>
                      <View style={styles.majorPillInline}>
                        <Text style={styles.majorText}>{PROFILE.major}</Text>
                      </View>
                    </View>
                    <Text style={styles.desktopRole}>{APP_META.tagline}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.bentoRow}>
                <View style={[styles.aboutCard, styles.bentoMain]}>
                  <View style={styles.aboutHeader}>
                    <View style={styles.aboutIconBox}>
                      <Ionicons
                        name="information-circle-outline"
                        size={21}
                        color="#A65E38"
                      />
                    </View>
                    <Text style={styles.aboutTitle}>Tentang Aplikasi</Text>
                  </View>

                  <Text style={styles.aboutBody}>{APP_META.description}</Text>

                  <View style={styles.highlightList}>
                    {HIGHLIGHTS.map((item) => (
                      <View key={item.title} style={styles.highlightRow}>
                        <View style={styles.highlightIcon}>
                          <Ionicons
                            name={item.icon}
                            size={16}
                            color={colors.amberDark}
                          />
                        </View>
                        <View style={styles.highlightBody}>
                          <Text style={styles.highlightTitle}>{item.title}</Text>
                          <Text style={styles.highlightText}>{item.text}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={styles.bentoSide}>
                  <MetaCard
                    icon="camera-outline"
                    iconColor="#A65E38"
                    iconBg="#F5E4DA"
                    label="Aplikasi"
                    value={APP_META.name}
                  />
                  <MetaCard
                    icon="code-slash"
                    iconColor="#24344D"
                    iconBg="#D5DCE6"
                    label="Versi"
                    value={`v${APP_META.version}`}
                  />
                  <View style={styles.creditCard}>
                    <View style={styles.creditHeader}>
                      <View style={styles.creditIcon}>
                        <Ionicons
                          name="school-outline"
                          size={18}
                          color={colors.amberDark}
                        />
                      </View>
                      <View style={styles.metaTextGroup}>
                        <Text style={styles.metaLabel}>Proyek</Text>
                        <Text style={styles.creditTitle}>Tugas Akhir PPB</Text>
                      </View>
                    </View>
                    <Text style={styles.creditDesc}>
                      Praktikum Pemrograman Perangkat Bergerak · {PROFILE.major}
                    </Text>
                  </View>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.mobileStack}>
              <View style={styles.heroSection}>
                <View style={styles.bannerShadow}>
                  <View style={styles.bannerFrame}>
                    <SmartImage
                      source={PROFILE_BANNER}
                      style={styles.bannerImage}
                      iconSize={34}
                      accessibilityLabel="Foto kamera digital vintage di atas meja kayu"
                    />
                  </View>
                </View>

                <View
                  style={styles.avatarRing}
                  accessible
                  accessibilityLabel={`Avatar ${PROFILE.name}`}
                >
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{PROFILE.initials}</Text>
                  </View>
                </View>

                <Text style={styles.name}>{PROFILE.name}</Text>

                <View style={styles.majorPill}>
                  <Text style={styles.majorText}>{PROFILE.major}</Text>
                </View>
              </View>

              <View style={styles.aboutCard}>
                <View style={styles.aboutHeader}>
                  <View style={styles.aboutIconBox}>
                    <Ionicons
                      name="information-circle-outline"
                      size={21}
                      color="#A65E38"
                    />
                  </View>
                  <Text style={styles.aboutTitle}>Tentang Aplikasi</Text>
                </View>

                <Text style={styles.aboutBody}>{APP_META.description}</Text>
              </View>

              <View style={styles.metaRow}>
                <MetaCard
                  icon="camera-outline"
                  iconColor="#A65E38"
                  iconBg="#F5E4DA"
                  label="Aplikasi"
                  value={APP_META.name}
                />
                <MetaCard
                  icon="code-slash"
                  iconColor="#24344D"
                  iconBg="#D5DCE6"
                  label="Versi"
                  value={`v${APP_META.version}`}
                />
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: 20,
  },
  container: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  containerWide: {
    maxWidth: 1120,
    gap: 18,
  },
  desktopHeroCard: {
    borderRadius: 26,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(234, 228, 216, 0.9)',
    overflow: 'hidden',
    ...shadows.card,
  },
  desktopBannerWrap: {
    width: '100%',
    height: 230,
    backgroundColor: colors.surfaceAlt,
  },
  desktopProfileBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 28,
    paddingBottom: 24,
    paddingTop: 14,
  },
  desktopAvatarRing: {
    marginTop: -62,
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.surface,
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#241C12',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 6,
  },
  desktopIdentity: {
    flex: 1,
    minWidth: 0,
  },
  desktopNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  desktopName: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.ink,
  },
  majorPillInline: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: '#F3E2D8',
  },
  desktopRole: {
    marginTop: 5,
    fontSize: 13.5,
    fontWeight: '500',
    color: colors.muted,
  },
  bentoRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 18,
  },
  bentoMain: {
    flex: 1.55,
    minWidth: 0,
  },
  bentoSide: {
    flex: 1,
    minWidth: 0,
    gap: 14,
  },
  highlightList: {
    marginTop: 18,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    gap: 14,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  highlightIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amberSoft,
  },
  highlightBody: {
    flex: 1,
    minWidth: 0,
  },
  highlightTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.ink,
  },
  highlightText: {
    marginTop: 2,
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.muted,
  },
  creditCard: {
    flex: 1,
    padding: 18,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(234, 228, 216, 0.9)',
    justifyContent: 'center',
    gap: 10,
    ...shadows.card,
  },
  creditHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  creditIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amberSoft,
  },
  creditTitle: {
    marginTop: 2,
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.ink,
  },
  creditDesc: {
    fontSize: 12.5,
    lineHeight: 19,
    color: colors.muted,
  },
  mobileStack: {
    gap: 16,
  },
  heroSection: {
    alignItems: 'center',
    width: '100%',
    marginBottom: 4,
  },
  bannerShadow: {
    width: '100%',
    borderRadius: 26,
    backgroundColor: colors.surfaceAlt,
    ...shadows.card,
  },
  bannerFrame: {
    width: '100%',
    height: 206,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  avatarRing: {
    marginTop: -54,
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: colors.surface,
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#241C12',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 6,
  },
  avatarCircle: {
    width: '100%',
    height: '100%',
    borderRadius: 51,
    backgroundColor: '#24344D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: 1,
    color: colors.white,
    includeFontPadding: false,
  },
  name: {
    marginTop: 14,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: colors.ink,
    textAlign: 'center',
  },
  majorPill: {
    marginTop: 8,
    paddingHorizontal: 18,
    paddingVertical: 6.5,
    borderRadius: radius.pill,
    backgroundColor: '#F3E2D8',
  },
  majorText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#46372F',
    letterSpacing: 0.1,
  },
  aboutCard: {
    padding: 22,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(234, 228, 216, 0.9)',
    ...shadows.card,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  aboutIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F5E4DA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.2,
    color: colors.ink,
  },
  aboutBody: {
    fontSize: 14,
    lineHeight: 22,
    fontWeight: '400',
    color: colors.inkSoft,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metaCard: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(234, 228, 216, 0.9)',
    ...shadows.card,
  },
  metaIconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaTextGroup: {
    flex: 1,
    minWidth: 0,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.muted,
  },
  metaValue: {
    marginTop: 2,
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.1,
  },
});
