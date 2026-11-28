import { HttpError } from './httpError.js';

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const CAMERA_TEXT_FIELDS = [
  'name',
  'brand',
  'sensor_type',
  'megapixels',
  'lens',
  'description',
  'image_url',
];

const CAMERA_REQUIRED_FIELDS = ['name', 'brand'];

const PRESET_TEXT_FIELDS = [
  'title',
  'vibe_category',
  'iso',
  'white_balance',
  'exposure_comp',
  'flash_mode',
  'color_mode',
  'tips',
];

const PRESET_REQUIRED_FIELDS = ['title', 'vibe_category'];

const MAX_TEXT_LENGTH = 5000;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function assertUuid(value, label = 'id') {
  if (typeof value !== 'string' || !UUID_REGEX.test(value)) {
    throw new HttpError(400, `Format ${label} tidak valid (harus UUID).`);
  }
  return value;
}

function validateTextPayload(body, textFields, requiredFields, { partial = false } = {}) {
  if (!isPlainObject(body)) {
    throw new HttpError(400, 'Body request harus berupa objek JSON.');
  }

  const payload = {};
  const errors = [];

  for (const field of textFields) {
    if (!(field in body)) continue;

    const rawValue = body[field];

    if (rawValue === null || rawValue === undefined) {
      if (requiredFields.includes(field)) {
        errors.push(`Field "${field}" tidak boleh kosong.`);
      } else {
        payload[field] = null;
      }
      continue;
    }

    if (typeof rawValue !== 'string' && typeof rawValue !== 'number') {
      errors.push(`Field "${field}" harus berupa teks.`);
      continue;
    }

    const value = String(rawValue).trim();

    if (!value) {
      if (requiredFields.includes(field)) {
        errors.push(`Field "${field}" wajib diisi.`);
      } else {
        payload[field] = null;
      }
      continue;
    }

    if (value.length > MAX_TEXT_LENGTH) {
      errors.push(`Field "${field}" terlalu panjang (maksimal ${MAX_TEXT_LENGTH} karakter).`);
      continue;
    }

    payload[field] = value;
  }

  if (partial && Object.keys(payload).length === 0) {
    throw new HttpError(400, 'Tidak ada field yang dapat diperbarui.');
  }

  if (!partial) {
    for (const field of requiredFields) {
      if (!payload[field]) {
        errors.push(`Field "${field}" wajib diisi.`);
      }
    }
  }

  if (errors.length > 0) {
    throw new HttpError(400, errors.join(' '));
  }

  return payload;
}

export function parseCameraPayload(body, options = {}) {
  const { partial = false } = options;
  const payload = validateTextPayload(body, CAMERA_TEXT_FIELDS, CAMERA_REQUIRED_FIELDS, {
    partial,
  });

  if ('release_year' in body) {
    const rawYear = body.release_year;
    const maxYear = new Date().getFullYear() + 1;

    if (rawYear === null || rawYear === '') {
      payload.release_year = null;
    } else {
      const year = Number(rawYear);
      if (!Number.isInteger(year) || year < 1900 || year > maxYear) {
        throw new HttpError(
          400,
          `Field "release_year" harus berupa angka tahun antara 1900 dan ${maxYear}.`,
        );
      }
      payload.release_year = year;
    }
  }

  if (partial && Object.keys(payload).length === 0) {
    throw new HttpError(400, 'Tidak ada field yang dapat diperbarui.');
  }

  return payload;
}

export function parsePresetPayload(body, options = {}) {
  const { partial = false } = options;
  const payload = validateTextPayload(body, PRESET_TEXT_FIELDS, PRESET_REQUIRED_FIELDS, {
    partial,
  });

  if ('camera_id' in body) {
    const rawCameraId = body.camera_id;

    if (rawCameraId === null || rawCameraId === undefined || rawCameraId === '') {
      payload.camera_id = null;
    } else if (typeof rawCameraId !== 'string' || !UUID_REGEX.test(rawCameraId)) {
      throw new HttpError(400, 'Field "camera_id" tidak valid (harus UUID).');
    } else {
      payload.camera_id = rawCameraId;
    }
  }

  if (partial && Object.keys(payload).length === 0) {
    throw new HttpError(400, 'Tidak ada field yang dapat diperbarui.');
  }

  return payload;
}

/**
 * Membersihkan query pencarian sebelum dipakai pada filter PostgREST.
 */
export function sanitizeSearch(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[%_,()*]/g, ' ').trim().slice(0, 100);
}
