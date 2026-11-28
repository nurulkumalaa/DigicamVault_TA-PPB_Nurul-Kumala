export function getErrorMessage(error, fallback = 'Terjadi kesalahan. Silakan coba lagi.') {
  if (!error) return fallback;

  if (error.code === 'ECONNABORTED') {
    return 'Koneksi ke server terlalu lama. Periksa jaringan dan pastikan backend berjalan.';
  }

  if (error.message === 'Network Error') {
    return 'Tidak dapat terhubung ke server. Pastikan backend aktif dan BASE_URL di src/config/api.js sudah benar.';
  }

  return error.response?.data?.message || error.message || fallback;
}

export function formatYear(year) {
  return year ? String(year) : 'Tahun tidak diketahui';
}
