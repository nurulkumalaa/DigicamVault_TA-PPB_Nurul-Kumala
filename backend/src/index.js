import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';
import cors from 'cors';
import express from 'express';
import cameraRoutes from './routes/cameraRoutes.js';
import presetRoutes from './routes/presetRoutes.js';
import { getSupabase, isSupabaseConfigured } from './config/supabaseClient.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { asyncHandler } from './utils/httpError.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Foto produk kamera: saat lokal disajikan Express dari public/images.
// Di Vercel, folder public/** otomatis disajikan CDN sehingga route ini
// hanya menjadi fallback untuk pengembangan.
const imagesDir = fileURLToPath(new URL('../public/images', import.meta.url));
app.use(
  '/images',
  express.static(imagesDir, {
    maxAge: '30d',
    fallthrough: true,
  }),
);

app.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'DigicamVault API',
    version: '1.0.0',
    description: 'RESTful API katalog kamera digital vintage & panduan setting.',
    endpoints: {
      health: '/api/health',
      cameras: '/api/cameras',
      cameraDetail: '/api/cameras/:id',
      presets: '/api/presets',
      presetDetail: '/api/presets/:id',
      images: '/images/cameras/:filename',
    },
  });
});

app.get(
  '/api/health',
  asyncHandler(async (req, res) => {
    if (!isSupabaseConfigured) {
      return res.status(503).json({
        success: false,
        status: 'unconfigured',
        database: 'disconnected',
        message: 'SUPABASE_URL dan SUPABASE_KEY belum diisi pada environment backend.',
      });
    }

    try {
      const supabase = getSupabase();
      const [cameras, presets] = await Promise.all([
        supabase.from('cameras').select('id', { count: 'exact', head: true }),
        supabase.from('presets').select('id', { count: 'exact', head: true }),
      ]);

      if (cameras.error) throw cameras.error;
      if (presets.error) throw presets.error;

      return res.json({
        success: true,
        status: 'ok',
        database: 'connected',
        data: {
          cameras: cameras.count ?? 0,
          presets: presets.count ?? 0,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('[DigicamVault API] Health check gagal:', error);
      return res.status(503).json({
        success: false,
        status: 'degraded',
        database: 'disconnected',
        message: `Database belum siap: ${error.message}`,
      });
    }
  }),
);

app.use('/api/cameras', cameraRoutes);
app.use('/api/presets', presetRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

// Hanya listen ketika dijalankan langsung (npm start / npm run dev).
// Vercel mendeteksi Express dari src/index.js yang mengekspor app sebagai
// default export, jadi proses listen tidak boleh dijalankan di serverless.
const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
const isVercel = Boolean(process.env.VERCEL);

if (isDirectRun && !isVercel) {
  app.listen(PORT, () => {
    console.log(`DigicamVault API berjalan di http://localhost:${PORT}`);
    if (!isSupabaseConfigured) {
      console.warn('Tips: isi file .env terlebih dahulu agar endpoint database dapat digunakan.');
    }
  });
}

export default app;
