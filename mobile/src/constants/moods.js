export const MOOD_CATEGORIES = [
  {
    id: 'warm-2000s',
    title: 'Warm 2000s',
    tag: 'CCD Warm',
    subtitle: 'Nostalgia hangat & warna kulit lembut',
    description:
      'Karakter warna amber hangat khas sensor CCD era 2000-an dengan highlight lembut. Cocok untuk foto sore, candid bareng teman, dan momen santai.',
    icon: 'sunny-outline',
    accent: '#B45309',
    tint: '#FBF0E2',
    swatches: ['#C96B1B', '#E3A45B', '#F2D2A9', '#7A4721'],
    cues: ['WB: Cloudy', 'Flash: Off', 'Sore / Indoor'],
    presetVibes: ['Warm Retro'],
    cameraKeywords: ['hangat', 'warm', 'fuji', 'chrome', 'keluarga', 'samsung'],
  },
  {
    id: 'flash-night',
    title: 'Flash Night',
    tag: 'Direct Flash',
    subtitle: 'Direct flash tajam ala party 2007',
    description:
      'Gaya flash langsung yang terang di subjek dan gelap di latar belakang—ciri khas album foto malam tahun 2007, konser kecil, dan hangout malam.',
    icon: 'flash-outline',
    accent: '#9D2D63',
    tint: '#FBEBF3',
    swatches: ['#1E2430', '#D95B96', '#F4B6D2', '#475569'],
    cues: ['Flash: Forced On', 'ISO: 400–800', 'Malam / Party'],
    presetVibes: ['Y2K Flash', 'Night Street'],
    cameraKeywords: ['flash', 'twilight', 'party', 'y2k', 'overexposed', 'vivid'],
  },
  {
    id: 'soft-pastel',
    title: 'Soft Pastel',
    tag: 'Dreamy Soft',
    subtitle: 'Cahaya kafe terang & kontras halus',
    description:
      'Tone pastel yang bersih, cerah, dan airy dengan kontras rendah. Ideal untuk foto kopi, interior kafe, OOTD, dan jalan santai dekat cahaya jendela.',
    icon: 'cafe-outline',
    accent: '#3F6B4F',
    tint: '#ECF4EE',
    swatches: ['#7BA688', '#C6DEC9', '#F2DED4', '#F8F2EA'],
    cues: ['WB: Cloudy', 'EV: +0.7', 'Cahaya Jendela'],
    presetVibes: ['Soft Pastel'],
    cameraKeywords: ['lembut', 'kafe', 'natural', 'pastel', 'candid', 'leica'],
  },
  {
    id: 'y2k-greenish',
    title: 'Y2K Greenish',
    tag: 'Cool Tint',
    subtitle: 'Tint hijau-biru dingin ala majalah 2004',
    description:
      'Nuansa dingin sedikit kehijauan dan biru lembut seperti cetakan majalah atau film 2000-an awal. Bagus untuk pagi hari, bayangan gedung, dan swafoto retro.',
    icon: 'color-filter-outline',
    accent: '#2D6A62',
    tint: '#E9F4F2',
    swatches: ['#2E5A8A', '#5C9387', '#A5CCC1', '#D9E8E4'],
    cues: ['WB: Fluorescent', 'EV: -0.7', 'Pagi / Teduh'],
    presetVibes: ['Cold Tone'],
    cameraKeywords: ['dingin', 'hijau', 'olympus', 'creamy', 'magenta', 'cool'],
  },
  {
    id: 'golden-hour',
    title: 'Golden Hour',
    tag: 'Sunset Glow',
    subtitle: 'Flare keemasan menjelang senja',
    description:
      'Memanfaatkan cahaya matahari rendah 30 menit sebelum terbenam untuk menghasilkan glow keemasan alami dan detail makro yang dramatis.',
    icon: 'partly-sunny-outline',
    accent: '#9A6700',
    tint: '#FDF5DF',
    swatches: ['#D99B1E', '#F0C55E', '#F9E2A8', '#7D5310'],
    cues: ['WB: Daylight', 'EV: +0.3', '16.30–17.45'],
    presetVibes: ['Golden Hour', 'Warm Retro'],
    cameraKeywords: ['sore', 'netral', 'nikon', 'canon', 'hangat', 'jalan'],
  },
  {
    id: 'street-mono',
    title: 'Street Mono',
    tag: 'Urban Gritty',
    subtitle: 'Hitam putih gritty & lampu kota malam',
    description:
      'Kontras tajam, grain autentik, dan respon cepat untuk menangkap momen spontan di jalanan kota, trotoar, maupun lampu neon malam hari.',
    icon: 'contrast-outline',
    accent: '#2E2E38',
    tint: '#EFEEEA',
    swatches: ['#1E1E24', '#4A4A55', '#8C8C96', '#D9D8D4'],
    cues: ['ISO: 400–800', 'Color: B&W / Neutral', 'Jalanan Kota'],
    presetVibes: ['Night Street'],
    cameraKeywords: ['street', 'hitam putih', 'gritty', 'kota', 'ricoh', 'snap focus'],
  },
];

export function getMoodById(id) {
  return MOOD_CATEGORIES.find((item) => item.id === id) ?? MOOD_CATEGORIES[0];
}

/**
 * Mencocokkan preset dan kamera dari backend ke kategori mood tertentu.
 * Kamera dicocokkan lewat relasi preset.camera_id terlebih dahulu, lalu
 * diperkaya dengan kata kunci karakter pada deskripsi/brand kamera.
 */
export function matchMoodContent(mood, cameras = [], presets = []) {
  if (!mood) {
    return { matchedCameras: [], matchedPresets: [] };
  }

  const normalizedVibes = new Set(
    (mood.presetVibes ?? []).map((v) => v.toLowerCase()),
  );

  const matchedPresets = presets.filter((preset) =>
    normalizedVibes.has(String(preset.vibe_category ?? '').toLowerCase()),
  );

  const linkedCameraIds = new Set(
    matchedPresets.map((preset) => preset.camera_id).filter(Boolean),
  );

  const keywords = (mood.cameraKeywords ?? []).map((kw) => kw.toLowerCase());

  const scoredCameras = cameras
    .map((camera) => {
      const isLinked = linkedCameraIds.has(camera.id);
      const haystack = [
        camera.name,
        camera.brand,
        camera.sensor_type,
        camera.description,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const keywordHits = keywords.reduce(
        (count, kw) => (haystack.includes(kw) ? count + 1 : count),
        0,
      );

      const score = (isLinked ? 10 : 0) + keywordHits;
      return { camera, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.camera);

  return {
    matchedCameras: scoredCameras,
    matchedPresets,
  };
}
