import { getSupabase } from '../config/supabaseClient.js';
import { sanitizeSearch } from '../utils/validate.js';

const TABLE = 'presets';

/**
 * Embed tabel cameras agar nama kamera ikut terbaca pada response.
 * Hasil embed berada pada properti "camera".
 */
const PRESET_SELECT =
  '*, camera:cameras(id, name, brand, release_year, sensor_type, image_url)';

function mapPreset(row) {
  if (!row) return null;

  const { camera, ...preset } = row;

  return {
    ...preset,
    camera_name: camera?.name ?? null,
    camera_brand: camera?.brand ?? null,
    camera: camera ?? null,
  };
}

export async function findAll({ search, vibeCategory, cameraId } = {}) {
  const supabase = getSupabase();
  let query = supabase.from(TABLE).select(PRESET_SELECT).order('title', { ascending: true });

  const term = sanitizeSearch(search);
  if (term) {
    query = query.or(`title.ilike.%${term}%,tips.ilike.%${term}%,vibe_category.ilike.%${term}%`);
  }

  if (typeof vibeCategory === 'string' && vibeCategory.trim()) {
    query = query.eq('vibe_category', vibeCategory.trim());
  }

  if (typeof cameraId === 'string' && cameraId.trim()) {
    query = query.eq('camera_id', cameraId.trim());
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map(mapPreset);
}

export async function findById(id) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from(TABLE)
    .select(PRESET_SELECT)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return mapPreset(data);
}

export async function create(payload) {
  const supabase = getSupabase();
  const { data, error } = await supabase.from(TABLE).insert(payload).select('id').single();

  if (error) throw error;
  return findById(data.id);
}

export async function update(id, payload) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from(TABLE)
    .update(payload)
    .eq('id', id)
    .select('id')
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return findById(id);
}

export async function remove(id) {
  const supabase = getSupabase();
  const { data, error } = await supabase.from(TABLE).delete().eq('id', id).select('id');

  if (error) throw error;
  return data?.[0] ?? null;
}

export async function countAll() {
  const supabase = getSupabase();
  const { count, error } = await supabase.from(TABLE).select('id', { count: 'exact', head: true });

  if (error) throw error;
  return count ?? 0;
}
