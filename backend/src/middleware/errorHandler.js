export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

export function errorHandler(error, req, res, _next) {
  let statusCode = error.statusCode ?? error.status ?? 500;
  let message = error.message || 'Terjadi kesalahan pada server.';

  // Terjemahkan error umum PostgreSQL / Supabase menjadi pesan yang ramah.
  switch (error.code) {
    case '23503':
      statusCode = 400;
      message = 'Data yang direferensikan tidak ditemukan. Periksa kembali camera_id yang dikirim.';
      break;
    case '23505':
      statusCode = 409;
      message = 'Data tersebut sudah ada.';
      break;
    case '22P02':
      statusCode = 400;
      message = 'Format data tidak valid. Periksa kembali UUID yang dikirim.';
      break;
    case '42P01':
      statusCode = 500;
      message = 'Tabel belum tersedia di database. Jalankan file schema.sql di SQL Editor Supabase.';
      break;
    case 'PGRST116':
      statusCode = 404;
      message = 'Data tidak ditemukan.';
      break;
    default:
      break;
  }

  if (statusCode >= 500) {
    console.error('[DigicamVault API]', error);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
