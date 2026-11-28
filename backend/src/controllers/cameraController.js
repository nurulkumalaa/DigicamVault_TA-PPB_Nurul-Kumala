import * as cameraModel from '../models/cameraModel.js';
import { HttpError, asyncHandler } from '../utils/httpError.js';
import { assertUuid, parseCameraPayload } from '../utils/validate.js';

export const getCameras = asyncHandler(async (req, res) => {
  const { search, brand, sensor_type: sensorType } = req.query;

  const cameras = await cameraModel.findAll({
    search: typeof search === 'string' ? search : undefined,
    brand: typeof brand === 'string' ? brand : undefined,
    sensorType: typeof sensorType === 'string' ? sensorType : undefined,
  });

  res.json({
    success: true,
    count: cameras.length,
    data: cameras,
  });
});

export const getCameraById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertUuid(id, 'id kamera');

  const camera = await cameraModel.findById(id);

  if (!camera) {
    throw new HttpError(404, 'Kamera tidak ditemukan.');
  }

  res.json({ success: true, data: camera });
});

export const createCamera = asyncHandler(async (req, res) => {
  const payload = parseCameraPayload(req.body);

  const camera = await cameraModel.create(payload);

  res.status(201).json({
    success: true,
    message: 'Kamera berhasil ditambahkan.',
    data: camera,
  });
});

export const updateCamera = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertUuid(id, 'id kamera');

  const payload = parseCameraPayload(req.body, { partial: true });
  const camera = await cameraModel.update(id, payload);

  if (!camera) {
    throw new HttpError(404, 'Kamera tidak ditemukan.');
  }

  res.json({
    success: true,
    message: 'Data kamera berhasil diperbarui.',
    data: camera,
  });
});

export const deleteCamera = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertUuid(id, 'id kamera');

  const deleted = await cameraModel.remove(id);

  if (!deleted) {
    throw new HttpError(404, 'Kamera tidak ditemukan.');
  }

  res.json({
    success: true,
    message: 'Kamera berhasil dihapus.',
    data: { id: deleted.id },
  });
});
