import { api } from '../config/api';

export async function fetchPresets(params = {}) {
  const response = await api.get('/presets', { params });
  return response.data?.data ?? [];
}

export async function fetchPreset(id) {
  const response = await api.get(`/presets/${id}`);
  return response.data?.data ?? null;
}

export async function createPreset(payload) {
  const response = await api.post('/presets', payload);
  return response.data?.data ?? null;
}

export async function updatePreset(id, payload) {
  const response = await api.put(`/presets/${id}`, payload);
  return response.data?.data ?? null;
}

export async function deletePreset(id) {
  const response = await api.delete(`/presets/${id}`);
  return response.data ?? null;
}
