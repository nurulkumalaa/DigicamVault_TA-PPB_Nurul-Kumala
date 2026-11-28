import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

/**
 * Supabase tidak dibuat saat env belum diisi agar server tetap bisa menyala
 * dan memberikan pesan error yang jelas ketika endpoint diakses.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

if (!isSupabaseConfigured) {
  console.warn(
    '[DigicamVault] SUPABASE_URL / SUPABASE_KEY belum diisi. ' +
      'Salin .env.example menjadi .env lalu masukkan kredensial project Supabase kamu.',
  );
}

export function getSupabase() {
  if (!supabase) {
    const error = new Error(
      'Supabase belum dikonfigurasi. Isi SUPABASE_URL dan SUPABASE_KEY pada file .env backend.',
    );
    error.statusCode = 500;
    throw error;
  }
  return supabase;
}
