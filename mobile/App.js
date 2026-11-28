import { useEffect } from 'react';
import { Platform } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FavoritesProvider } from './src/context/FavoritesContext';
import { PwaProvider } from './src/context/PwaContext';
import RootNavigator from './src/navigation/RootNavigator';
import { colors } from './src/theme';

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.amber,
    background: colors.background,
    card: colors.background,
    text: colors.ink,
    border: colors.line,
    notification: colors.amber,
  },
};

const webLinking = {
  prefixes: [
    ...(Platform.OS === 'web' && typeof window !== 'undefined'
      ? [window.location.origin]
      : []),
    'digicamvault://',
  ],
  config: {
    screens: {
      CatalogTab: {
        screens: {
          CatalogList: '',
          CameraDetail: 'camera/:id',
          CreateCamera: 'camera/new',
          EditCamera: 'camera/:id/edit',
        },
      },
      ExploreTab: {
        screens: {
          ExploreHome: 'explore',
          MoodDetail: 'explore/:moodId',
          CameraDetail: 'explore/camera/:id',
          EditCamera: 'explore/camera/:id/edit',
          PresetDetail: 'explore/preset/:id',
        },
      },
      PresetTab: {
        screens: {
          PresetList: 'presets',
          PresetDetail: 'presets/:id',
          CreatePreset: 'presets/new',
        },
      },
      FavoriteTab: {
        screens: {
          FavoriteList: 'favorites',
          CameraDetail: 'favorites/camera/:id',
          EditCamera: 'favorites/camera/:id/edit',
        },
      },
      ProfileTab: 'profile',
    },
  },
};

function ensureHeadTag(selector, createTag) {
  if (typeof document === 'undefined') return;
  if (!document.head.querySelector(selector)) {
    document.head.appendChild(createTag());
  }
}

/**
 * Sentuhan khusus web & PWA: manifest, meta theme-color, font Plus Jakarta Sans,
 * transisi halus, dan scrollbar elegan agar terasa seperti web app modern.
 */
function WebGlobalStyles() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return undefined;

    document.documentElement.lang = 'id';
    document.documentElement.style.height = '100%';
    document.body.style.height = '100%';
    document.body.style.margin = '0';
    document.body.style.backgroundColor = colors.background;
    document.body.style.colorScheme = 'light';

    ensureHeadTag('link[rel="manifest"]', () => {
      const link = document.createElement('link');
      link.rel = 'manifest';
      link.href = '/manifest.json';
      return link;
    });

    ensureHeadTag('meta[name="theme-color"]', () => {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.content = colors.background;
      return meta;
    });

    ensureHeadTag('meta[name="apple-mobile-web-app-capable"]', () => {
      const meta = document.createElement('meta');
      meta.name = 'apple-mobile-web-app-capable';
      meta.content = 'yes';
      return meta;
    });

    ensureHeadTag('link[rel="apple-touch-icon"]', () => {
      const link = document.createElement('link');
      link.rel = 'apple-touch-icon';
      link.href = '/icons/icon-192.png';
      return link;
    });

    ensureHeadTag('#digicamvault-web-font', () => {
      const fontLink = document.createElement('link');
      fontLink.id = 'digicamvault-web-font';
      fontLink.rel = 'stylesheet';
      fontLink.href =
        'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
      return fontLink;
    });

    const STYLE_ID = 'digicamvault-web-globals';
    const existing = document.getElementById(STYLE_ID);
    if (existing) return undefined;

    const root = document.getElementById('root');
    if (root) {
      root.style.height = '100%';
    }

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      html, body, #root { height: 100%; }
      body {
        background-color: ${colors.background};
        font-family: 'Plus Jakarta Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        text-rendering: optimizeLegibility;
      }
      div, span, p, input, textarea, button {
        font-family: 'Plus Jakarta Sans', 'Segoe UI', -apple-system, BlinkMacSystemFont, sans-serif;
      }
      input:focus, textarea:focus {
        outline: none !important;
      }
      [role="button"] {
        transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
          box-shadow 200ms ease,
          background-color 160ms ease,
          border-color 160ms ease,
          opacity 150ms ease;
      }
      @keyframes digicam-shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      [data-shimmer="true"] {
        background: linear-gradient(
          100deg,
          #F4F0E8 25%,
          #ECE5D8 50%,
          #F4F0E8 75%
        ) !important;
        background-size: 200% 100% !important;
        animation: digicam-shimmer 1.45s ease-in-out infinite;
      }
      ::selection { background: ${colors.amberSoft}; color: ${colors.ink}; }
      ::-webkit-scrollbar { width: 9px; height: 9px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb {
        background: #d8cfbf;
        border-radius: 999px;
        border: 2px solid ${colors.background};
      }
      ::-webkit-scrollbar-thumb:hover { background: #c1b39c; }
      * { box-sizing: border-box; }
    `;

    document.head.appendChild(style);

    return () => {
      style.remove();
    };
  }, []);

  return null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <WebGlobalStyles />
      <PwaProvider>
        <FavoritesProvider>
          <NavigationContainer
            theme={navigationTheme}
            linking={webLinking}
            documentTitle={{
              formatter: (options, route) =>
                options?.title
                  ? `${options.title} — DigicamVault`
                  : route?.name
                    ? 'DigicamVault — Katalog Kamera Vintage'
                    : 'DigicamVault',
            }}
          >
            <StatusBar style="dark" backgroundColor={colors.background} />
            <RootNavigator />
          </NavigationContainer>
        </FavoritesProvider>
      </PwaProvider>
    </SafeAreaProvider>
  );
}
