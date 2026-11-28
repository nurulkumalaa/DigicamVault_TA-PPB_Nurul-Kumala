import Constants from 'expo-constants';
import { Platform } from 'react-native';
import axios from 'axios';

/* ==================================================================
   KONFIGURASI API TERPUSAT
   ------------------------------------------------------------------
1. DEVELOPMENT (Expo Go):
      BASE_URL otomatis memakai IP komputer yang menjalankan Metro
      Bundler. HP dan laptop harus berada di Wi-Fi yang sama, lalu
      jalankan backend di port 3000.

2. PRODUCTION (Vercel):
      Ubah USE_REMOTE_API menjadi true dan ganti REMOTE_API_URL dengan
      URL hasil deploy, contoh:
      https://digicamvault-api.vercel.app/api

3. Jika auto-detect gagal:
      Isi MANUAL_LOCAL_HOST dengan IP LAN laptop, contoh '192.168.1.10'.
      Jangan memakai 'localhost' pada HP fisik.
   ================================================================== */

const USE_REMOTE_API = true;
const REMOTE_API_URL = 'https://digicam-vault-ta-ppb-nurul-kumala.vercel.app/api';
const MANUAL_LOCAL_HOST = '192.168.255.205';
const LOCAL_PORT = 3000;

function extractHost(hostUri) {
  if (!hostUri || typeof hostUri !== 'string') return null;

  const withoutProtocol = hostUri.replace(/^https?:\/\//, '');
  const host = withoutProtocol.split('/')[0].split(':')[0];

  return host || null;
}

function detectLocalHost() {
  // Di web, backend development biasanya berjalan di host yang sama
  // dengan halaman yang dibuka (localhost atau IP LAN laptop).
  if (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    window.location?.hostname
  ) {
    return window.location.hostname;
  }

  if (MANUAL_LOCAL_HOST) return MANUAL_LOCAL_HOST;

  const candidates = [
    Constants.expoConfig?.hostUri,
    Constants.expoGoConfig?.debuggerHost,
    Constants.manifest2?.extra?.expoGo?.debuggerHost,
  ];

  for (const candidate of candidates) {
    const host = extractHost(candidate);
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return host;
    }
  }

  // Android emulator memetakan localhost laptop ke 10.0.2.2.
  return Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
}

const localBaseUrl = `http://${detectLocalHost()}:${LOCAL_PORT}/api`;

export const BASE_URL = USE_REMOTE_API
  ? REMOTE_API_URL.replace(/\/+$/, '')
  : localBaseUrl;

// URL aset gambar memakai path relatif (contoh: /images/cameras/sony-dsc-w80.jpg)
// agar database yang sama bisa dipakai di localhost maupun Vercel.
export const API_ORIGIN = BASE_URL.replace(/\/api\/?$/, '');

export function resolveImageUrl(uri) {
  if (!uri || typeof uri !== 'string') return null;

  const value = uri.trim();
  if (!value) return null;
  if (/^(https?:)?\/\//i.test(value) || value.startsWith('data:')) return value;

  return `${API_ORIGIN}${value.startsWith('/') ? '' : '/'}${value}`;
}

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

if (__DEV__) {
  console.log(`[DigicamVault] API Base URL: ${BASE_URL}`);
}

export default api;