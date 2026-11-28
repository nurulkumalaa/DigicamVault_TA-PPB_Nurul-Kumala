import { Platform, useWindowDimensions } from 'react-native';
import { layout } from '../theme';

/**
 * Satu sumber kebenaran untuk tata letak responsif.
 *
 * - HP  (< 720px)  : satu kolom, tab bar mengapung di bawah.
 * - Tablet (720–1023): dua kolom, masih tab bar bawah.
 * - Web desktop (>= 980px): sidebar kiri + konten lebar multi-kolom.
 */
export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const isWeb = Platform.OS === 'web';
  const isPhone = width < layout.breakpoints.tablet;
  const isTablet =
    width >= layout.breakpoints.tablet && width < layout.breakpoints.desktop;
  const isDesktop = width >= layout.breakpoints.desktop;
  const isWide = width >= layout.breakpoints.wide;
  const showSidebar = isWeb && width >= layout.breakpoints.sidebar;

  const availableWidth = Math.max(
    320,
    width - (showSidebar ? layout.sidebarWidth : 0),
  );
  const contentWidth = Math.min(availableWidth, layout.contentMax);
  const gutter = isPhone ? 18 : isTablet ? 24 : 32;
  const gridInnerWidth = contentWidth - gutter * 2;
  const gridGap = isPhone ? 12 : 16;

  // Jumlah kolom mengikuti ruang yang benar-benar tersedia,
  // bukan lebar window, supaya sidebar tidak membuat kartu kekecilan.
  const gridColumns = gridInnerWidth >= 1000 ? 3 : gridInnerWidth >= 620 ? 2 : 1;
  const presetColumns = gridInnerWidth >= 960 ? 3 : gridInnerWidth >= 580 ? 2 : 1;
  const moodColumns = gridInnerWidth >= 940 ? 3 : 2;
  const isWideContent = gridInnerWidth >= 820;

  // Ruang bawah untuk konten agar tidak tertutup tab bar mengapung.
  const bottomInset = showSidebar ? 48 : 118;

  const contentStyle = {
    width: '100%',
    maxWidth: layout.contentMax,
    alignSelf: 'center',
    paddingHorizontal: gutter,
  };

  return {
    width,
    height,
    isWeb,
    isPhone,
    isTablet,
    isDesktop,
    isWide,
    showSidebar,
    availableWidth,
    contentWidth,
    contentMax: layout.contentMax,
    gutter,
    gridGap,
    gridInnerWidth,
    gridColumns,
    presetColumns,
    moodColumns,
    isWideContent,
    bottomInset,
    contentStyle,
  };
}

export default useResponsive;
