import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, shadows } from '../theme';
import { useResponsive } from '../hooks/useResponsive';

function StatPill({ icon, value, label }) {
  return (
    <View style={styles.stat}>
      {icon ? (
        <View style={styles.statIcon}>
          <Ionicons name={icon} size={12} color={colors.amberDark} />
        </View>
      ) : null}
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

/**
 * Judul halaman yang konsisten untuk semua tab:
 * eyebrow kecil, judul besar, subjudul, aksi, dan pill statistik.
 */
export default function PageIntro({
  eyebrow,
  title,
  subtitle,
  action,
  stats,
  children,
  style,
}) {
  const { isDesktop } = useResponsive();

  return (
    <View style={[styles.wrapper, style]}>
      {eyebrow ? (
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowLine} />
          <Text style={styles.eyebrow}>{eyebrow}</Text>
        </View>
      ) : null}

      <View style={styles.titleRow}>
        <View style={styles.titleCol}>
          <Text style={[styles.title, isDesktop && styles.titleDesktop]}>
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {action ? <View style={styles.action}>{action}</View> : null}
      </View>

      {stats && stats.length > 0 ? (
        <View style={styles.statsRow}>
          {stats.map((stat) => (
            <StatPill key={stat.label} {...stat} />
          ))}
        </View>
      ) : null}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  eyebrowLine: {
    width: 20,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.amber,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.amberDark,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
  },
  titleCol: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 29,
    lineHeight: 35,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: colors.ink,
  },
  titleDesktop: {
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1.1,
  },
  subtitle: {
    marginTop: 7,
    maxWidth: 620,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
    color: colors.muted,
  },
  action: {
    paddingTop: 4,
  },
  statsRow: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingLeft: 8,
    paddingRight: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    ...shadows.card,
  },
  statIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.amberSoft,
  },
  statValue: {
    fontSize: 12.5,
    fontWeight: '800',
    color: colors.ink,
  },
  statLabel: {
    fontSize: 11.5,
    fontWeight: '500',
    color: colors.muted,
  },
});
