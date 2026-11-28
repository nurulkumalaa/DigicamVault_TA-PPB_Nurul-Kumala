import { getSupabase } from '../config/supabaseClient.js';
import { sanitizeSearch } from '../utils/validate.js';

const TABLE = 'cameras';

export async function findAll({ search, brand, sensorType } = {}) {
  const supabase = getSupabase();
  let query = supabase.from(TABLE).select('*').order('name', { ascending: true });

  const term = sanitizeSearch(search);
  if (term) {
    query = query.or(`name.ilike.%${term}%,brand.ilike.%${term}%,description.ilike.%${term}%`);
  }

  if (typeof brand === 'string' && brand.trim()) {
    query = query.ilike('brand', brand.trim());
  }

  if (typeof sensorType === 'string' && sensorType.trim()) {
    query = query.ilike('sensor_type', sensorType.trim());
  }

  const { data, error } = await query;
  if (error) throw error;

  return data ?? [];
}

export async function findById(id) {
  const supabase = getSupabase();
  const { data, error } = await supabase.from(TABLE).select('*').eq('id', id).maybeSingle();

  if (error) throw error;
  return data;
}

export async function create(payload) {
  const supabase = getSupabase();
  const { data, error } = await supabase.from(TABLE).insert(payload).select('*').single();

  if (error) throw error;
  return data;
}

export async function update(id, payload) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from(TABLE)
    .update(payload)
    .eq('id', id)
    .select('*')
    .maybeSingle();

  if (error) throw error;
  return data;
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
