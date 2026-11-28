import * as presetModel from '../models/presetModel.js';
import { HttpError, asyncHandler } from '../utils/httpError.js';
import { assertUuid, parsePresetPayload } from '../utils/validate.js';

export const getPresets = asyncHandler(async (req, res) => {
  const { search, vibe_category: vibeCategory, camera_id: cameraId } = req.query;

  const presets = await presetModel.findAll({
    search: typeof search === 'string' ? search : undefined,
    vibeCategory: typeof vibeCategory === 'string' ? vibeCategory : undefined,
    cameraId: typeof cameraId === 'string' ? cameraId : undefined,
  });

  res.json({
    success: true,
    count: presets.length,
    data: presets,
  });
});

export const getPresetById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertUuid(id, 'id preset');

  const preset = await presetModel.findById(id);

  if (!preset) {
    throw new HttpError(404, 'Preset tidak ditemukan.');
  }

  res.json({ success: true, data: preset });
});

export const createPreset = asyncHandler(async (req, res) => {
  const payload = parsePresetPayload(req.body);

  const preset = await presetModel.create(payload);

  res.status(201).json({
    success: true,
    message: 'Panduan setting berhasil ditambahkan.',
    data: preset,
  });
});

export const updatePreset = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertUuid(id, 'id preset');

  const payload = parsePresetPayload(req.body, { partial: true });
  const preset = await presetModel.update(id, payload);

  if (!preset) {
    throw new HttpError(404, 'Preset tidak ditemukan.');
  }

  res.json({
    success: true,
    message: 'Panduan setting berhasil diperbarui.',
    data: preset,
  });
});

export const deletePreset = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertUuid(id, 'id preset');

  const deleted = await presetModel.remove(id);

  if (!deleted) {
    throw new HttpError(404, 'Preset tidak ditemukan.');
  }

  res.json({
    success: true,
    message: 'Panduan setting berhasil dihapus.',
    data: { id: deleted.id },
  });
});
