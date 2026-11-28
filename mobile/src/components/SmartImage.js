import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { resolveImageUrl } from '../config/api';
import { colors } from '../theme';

function extractWebSourceUri(source) {
  if (!source) return null;
  if (typeof source === 'string') return source;
  if (typeof source === 'object') {
    return source.uri ?? source.default ?? null;
  }
  return null;
}

/**
 * Komponen gambar pintar dengan Lazy Loading berbasis Viewport:
 * - Di Web: menggunakan IntersectionObserver + <img loading="lazy" decoding="async">
 *   sehingga gambar baru diunduh saat benar-benar masuk ke viewport (hemat resource).
 * - Menampilkan placeholder shimmer hangat agar tata letak tidak bergeser (CLS = 0),
 *   lalu gambar muncul dengan transisi fade-in yang halus.
 * - Fallback otomatis ke ikon kamera jika URL kosong atau gagal dimuat.
 */
export default function SmartImage({
  uri,
  source,
  style,
  iconSize = 26,
  accessibilityLabel,
  lazy = true,
}) {
  const resolvedUri = uri ? resolveImageUrl(uri) : null;
  const webSourceUri = resolvedUri || extractWebSourceUri(source);
  const hasSource = Boolean(resolvedUri || source);

  const containerRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const [isInView, setIsInView] = useState(!lazy || Platform.OS !== 'web');
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(!hasSource);

  useEffect(() => {
    setFailed(!hasSource);
    setLoaded(false);
    fadeAnim.setValue(0);
  }, [resolvedUri, source, hasSource, fadeAnim]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !lazy || isInView) return undefined;
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      setIsInView(true);
      return undefined;
    }

    const node = containerRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.intersectionRatio > 0) {
            setIsInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        rootMargin: '24px 0px',
        threshold: 0.05,
      },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [lazy, isInView]);

  const handleNativeLoad = () => {
    setLoaded(true);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 320,
      useNativeDriver: true,
    }).start();
  };

  if (failed || !hasSource) {
    return (
      <View
        style={[styles.container, styles.fallback, style]}
        accessible
        accessibilityLabel={accessibilityLabel || 'Gambar kamera tidak tersedia'}
      >
        <Ionicons name="camera-outline" size={iconSize} color={colors.muted} />
      </View>
    );
  }

  if (Platform.OS === 'web' && webSourceUri) {
    return (
      <View
        ref={containerRef}
        style={[styles.container, style]}
        accessible
        accessibilityLabel={accessibilityLabel}
      >
        {!loaded ? (
          <View
            style={styles.skeletonLayer}
            dataSet={{ shimmer: 'true' }}
            pointerEvents="none"
          >
            <Ionicons
              name="camera-outline"
              size={Math.max(18, Math.round(iconSize * 0.78))}
              color="rgba(139, 133, 122, 0.35)"
            />
          </View>
        ) : null}

        {isInView ? (
          <img
            src={webSourceUri}
            alt={accessibilityLabel || 'Foto kamera'}
            loading={lazy ? 'lazy' : 'eager'}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              opacity: loaded ? 1 : 0,
              transform: loaded ? 'scale(1)' : 'scale(1.025)',
              transition:
                'opacity 420ms cubic-bezier(0.22, 1, 0.36, 1), transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        ) : null}
      </View>
    );
  }

  const nativeSource = resolvedUri ? { uri: resolvedUri } : source;

  return (
    <View style={[styles.container, style]}>
      {!loaded ? (
        <View style={styles.skeletonLayer} pointerEvents="none">
          <Ionicons
            name="camera-outline"
            size={Math.max(18, Math.round(iconSize * 0.78))}
            color="rgba(139, 133, 122, 0.35)"
          />
        </View>
      ) : null}

      <Animated.Image
        source={nativeSource}
        style={[styles.fillImage, { opacity: fadeAnim }]}
        resizeMode="cover"
        onLoadEnd={handleNativeLoad}
        onError={() => setFailed(true)}
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  skeletonLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fillImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
});
