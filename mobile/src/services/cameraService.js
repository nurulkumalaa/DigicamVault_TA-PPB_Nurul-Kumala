import { api } from '../config/api';

export async function fetchCameras(params = {}) {
  const response = await api.get('/cameras', { params });
  return response.data?.data ?? [];
}

export async function fetchCamera(id) {
  const response = await api.get(`/cameras/${id}`);
  return response.data?.data ?? null;
}

export async function createCamera(payload) {
  const response = await api.post('/cameras', payload);
  return response.data?.data ?? null;
}

export async function updateCamera(id, payload) {
  const response = await api.put(`/cameras/${id}`, payload);
  return response.data?.data ?? null;
}

export async function deleteCamera(id) {
  const response = await api.delete(`/cameras/${id}`);
  return response.data ?? null;
}
