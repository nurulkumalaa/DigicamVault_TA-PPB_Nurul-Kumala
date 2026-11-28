-- ============================================================
-- DigicamVault - Schema & Dummy Data Supabase (PostgreSQL)
-- Jalankan SELURUH file ini di Supabase Dashboard > SQL Editor.
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- Tabel cameras
-- ------------------------------------------------------------
create table if not exists public.cameras (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null,
  release_year integer,
  sensor_type text,
  megapixels text,
  lens text,
  description text,
  image_url text,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Tabel presets
-- camera_id boleh null: preset tetap bisa dipakai tanpa kamera tertentu.
-- on delete set null: preset tidak ikut terhapus saat kamera dihapus.
-- ------------------------------------------------------------
create table if not exists public.presets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  vibe_category text not null,
  camera_id uuid references public.cameras (id) on delete set null,
  iso text,
  white_balance text,
  exposure_comp text,
  flash_mode text,
  color_mode text,
  tips text,
  created_at timestamptz not null default now()
);

create index if not exists cameras_brand_idx on public.cameras (brand);
create index if not exists presets_camera_id_idx on public.presets (camera_id);
create index if not exists presets_vibe_category_idx on public.presets (vibe_category);

-- ------------------------------------------------------------
-- Row Level Security (opsional)
-- Backend memakai service_role key sehingga otomatis melewati RLS.
-- Jika kamu memakai anon key, hapus komentar policy di bawah ini.
-- ------------------------------------------------------------
-- alter table public.cameras enable row level security;
-- alter table public.presets enable row level security;
--
-- create policy "Public read cameras" on public.cameras for select using (true);
-- create policy "Public read presets" on public.presets for select using (true);
-- create policy "Public insert presets" on public.presets for insert with check (true);
-- create policy "Public update presets" on public.presets for update using (true) with check (true);
-- create policy "Public delete presets" on public.presets for delete using (true);

-- ============================================================
-- DUMMY DATA: 10 KAMERA DIGITAL VINTAGE
-- ============================================================
insert into public.cameras (id, name, brand, release_year, sensor_type, megapixels, lens, description, image_url)
values
  (
    'c0a1b2c3-0000-4000-8000-000000000001',
    'Sony Cyber-shot DSC-W80',
    'Sony',
    2007,
    'CCD',
    '7.2 MP',
    'Carl Zeiss Vario-Tessar 5.8-17.4mm f/2.8-5.8 (35-105mm eq.)',
    'Kompak metal saku yang menjadi ikon foto Y2K. Flash-nya kuat dan cenderung overexposed, warna sedikit hangat, plus mode Twilight yang khas. Cocok untuk foto malam dengan flash direct dan swafoto ala album 2007.',
    '/images/cameras/sony-dsc-w80.jpg'
  ),
  (
    'c0a1b2c3-0000-4000-8000-000000000002',
    'Canon PowerShot SD1000',
    'Canon',
    2007,
    'CCD',
    '7.1 MP',
    'Canon Zoom 5.8-17.4mm f/2.8-4.9 (35-105mm eq.)',
    'Bodi kotak ramping bergaya Digital IXUS yang sering disebut sebagai the original digicam aesthetic. CCD 7.1 MP menghasilkan warna natural dengan kontras lembut; favorit untuk foto candid, jalan-jalan, dan foto produk.',
    '/images/cameras/canon-powershot-sd1000.jpg'
  ),
  (
    'c0a1b2c3-0000-4000-8000-000000000003',
    'Canon PowerShot G7 X',
    'Canon',
    2014,
    'CMOS',
    '20.2 MP',
    'Canon Zoom 24-100mm f/1.8-2.8',
    'Advanced compact dengan sensor CMOS 1 inci dan lensa cepat f/1.8. Cocok untuk street photography, portrait, dan vlog. Hasilnya lebih bersih, tetapi tetap bisa dibuat tampak seperti digicam lewat preset warm atau cold tone.',
    '/images/cameras/canon-powershot-g7x.jpg'
  ),
  (
    'c0a1b2c3-0000-4000-8000-000000000004',
    'Fujifilm FinePix Z10fd',
    'Fujifilm',
    2007,
    'CCD',
    '7.2 MP',
    'Fujinon 38-114mm f/3.7-4.2',
    'Kamera saku dengan desain lipat berwarna dan warna Fuji yang khas: sedikit magenta dengan hijau creamy. Ikon kamera saku 2007 yang sangat mudah dibawa ke acara atau jalan sore.',
    '/images/cameras/fujifilm-finepix-z10fd.jpg'
  ),
  (
    'c0a1b2c3-0000-4000-8000-000000000005',
    'Olympus Stylus Verve',
    'Olympus',
    2004,
    'CCD',
    '4.0 MP',
    'Olympus 35-70mm f/3.5-4.9 (2x optical zoom)',
    'Bodi lengkung metalik dengan lensa tersembunyi di balik penutup geser, dijual juga sebagai mju-mini Digital. Warna Olympus sedikit dingin dengan kontras lembut; cocok untuk foto candid, jalan sore, dan swafoto bergaya majalah 2000-an.',
    '/images/cameras/olympus-stylus-verve.jpg'
  ),
  (
    'c0a1b2c3-0000-4000-8000-000000000006',
    'Nikon Coolpix S51',
    'Nikon',
    2007,
    'CCD',
    '8.1 MP',
    'Nikkor 38-114mm f/3.3-4.2',
    'Kompak dengan vibration reduction dan layar lebar. Warna Nikon cenderung netral dan jujur; bagus untuk dokumentasi sehari-hari, foto indoor dengan flash, dan foto grup di bawah cahaya lampu.',
    '/images/cameras/nikon-coolpix-s51.jpg'
  ),
  (
    'c0a1b2c3-0000-4000-8000-000000000007',
    'Ricoh GR Digital',
    'Ricoh',
    2005,
    'CCD',
    '8.1 MP',
    'GR Lens 28mm f/2.4',
    'Kamera saku dengan lensa prime 28mm f/2.4 dan snap focus. Sangat dicintai street photographer karena responsif dan diskret. Karakter hitam putihnya kontras dan gritty, cocok untuk foto kota.',
    '/images/cameras/ricoh-gr-digital.jpg'
  ),
  (
    'c0a1b2c3-0000-4000-8000-000000000008',
    'Casio Exilim EX-Z75',
    'Casio',
    2007,
    'CCD',
    '7.2 MP',
    'Casio 38-114mm f/3.1-5.9',
    'Salah satu kamera saku paling populer tahun 2007 dengan bodi ultra tipis dan layar besar. Flash-nya keras dan warnanya vivid, pas untuk estetika party, konser kecil, dan foto Y2K bersama teman.',
    '/images/cameras/casio-exilim-ex-z75.jpg'
  ),
  (
    'c0a1b2c3-0000-4000-8000-000000000009',
    'Panasonic Lumix DMC-FX30',
    'Panasonic',
    2007,
    'CCD',
    '7.2 MP',
    'Leica DC Vario-Elmarit 28-100mm f/2.8-5.6',
    'Lensa Leica DC dengan sudut lebar 28mm dan Mega OIS. Warna natural dengan detail tajam; cocok untuk foto kafe, arsitektur, dan jalan santai. Stabilizer-nya membantu saat cahaya mulai turun.',
    '/images/cameras/panasonic-lumix-fx30.jpg'
  ),
  (
    'c0a1b2c3-0000-4000-8000-000000000010',
    'Samsung Digimax A502',
    'Samsung',
    2005,
    'CCD',
    '5.1 MP',
    'Samsung SHD 38-114mm f/2.8-4.9 (3x optical zoom)',
    'Kompak sederhana dengan bodi perak dan tombol besar yang mudah dipakai pemula. Warna Samsung sedikit hangat dan kontras; pas untuk foto keluarga, dokumentasi acara, dan eksperimen flash direct dengan tampilan berbeda dari kamera saku Jepang.',
    '/images/cameras/samsung-digimax-a502.jpg'
  )
on conflict (id) do nothing;

-- ============================================================
-- DUMMY DATA: 9 PANDUAN SETTING / PRESET DIGICAM
-- ============================================================
insert into public.presets (id, title, vibe_category, camera_id, iso, white_balance, exposure_comp, flash_mode, color_mode, tips)
values
  (
    'b1e2d3c4-0000-4000-8000-000000000001',
    'Y2K Flash Portrait',
    'Y2K Flash',
    'c0a1b2c3-0000-4000-8000-000000000001',
    '400',
    'Daylight',
    '+0.7 EV',
    'Flash On (Forced)',
    'Vivid',
    'Bidik dari jarak 1-2 meter agar flash terasa keras tetapi wajah tetap terlihat. Cari latar berwarna cerah atau lampu kota, lalu foto sedikit dari bawah untuk kesan album Y2K. Jangan takut hasilnya overexposed, justru di situ ciri khasnya.'
  ),
  (
    'b1e2d3c4-0000-4000-8000-000000000002',
    'Neon Night Street',
    'Night Street',
    'c0a1b2c3-0000-4000-8000-000000000002',
    '800',
    'Tungsten',
    '-0.3 EV',
    'Flash Off',
    'Neutral',
    'Cari sumber cahaya neon atau lampu toko, lalu jadikan subjek di dekat cahaya tersebut. Tahan napas dan sandarkan tangan ke tiang agar tidak blur. ISO 800 sudah cukup; hindari zoom maksimal karena hasilnya akan lebih lembut.'
  ),
  (
    'b1e2d3c4-0000-4000-8000-000000000003',
    'Soft Fuji Memories',
    'Warm Retro',
    'c0a1b2c3-0000-4000-8000-000000000004',
    '200',
    'Cloudy',
    '+0.3 EV',
    'Flash Off',
    'Chrome',
    'Foto pada sore hari atau di dalam ruangan dekat jendela. Mode Chrome memperkuat kontras dan warna kulit yang hangat. Arahkan kamera sedikit ke bawah agar langit tidak terlalu terang, dan ambil foto candid dengan gerakan kecil.'
  ),
  (
    'b1e2d3c4-0000-4000-8000-000000000004',
    'Cold Blue Morning',
    'Cold Tone',
    'c0a1b2c3-0000-4000-8000-000000000005',
    '100',
    'Fluorescent',
    '-0.7 EV',
    'Flash Off',
    'Cool',
    'Cocok dipakai sebelum jam 9 pagi saat cahaya masih biru. Cari bayangan gedung atau air sebagai latar. White balance fluorescent memberi nuansa dingin yang bersih. Gunakan objek berwarna putih untuk memperjelas karakter cold tone.'
  ),
  (
    'b1e2d3c4-0000-4000-8000-000000000005',
    'Golden Hour Pocket',
    'Golden Hour',
    'c0a1b2c3-0000-4000-8000-000000000006',
    '100',
    'Daylight',
    '+0.3 EV',
    'Flash Off',
    'Vivid',
    'Manfaatkan 30 menit sebelum matahari terbenam. Letakkan matahari di belakang atau samping subjek agar muncul flare hangat. Aktifkan macro untuk bunga atau detail kecil. Exposure +0.3 EV menjaga wajah tetap terang tanpa kehilangan langit.'
  ),
  (
    'b1e2d3c4-0000-4000-8000-000000000006',
    'Mono Street Snap',
    'Night Street',
    'c0a1b2c3-0000-4000-8000-000000000007',
    '400',
    'Auto',
    '-0.3 EV',
    'Flash Off',
    'B&W',
    'Gunakan snap focus sekitar 1,5-2 meter agar bisa memotret tanpa menunggu autofocus. Cari garis, bayangan, dan kontras tinggi di trotoar atau halte. Jangan ragu memotret dari pinggang; momen spontan lebih penting daripada komposisi sempurna.'
  ),
  (
    'b1e2d3c4-0000-4000-8000-000000000007',
    'Cafe Pastel Light',
    'Soft Pastel',
    'c0a1b2c3-0000-4000-8000-000000000009',
    '200',
    'Cloudy',
    '+0.7 EV',
    'Flash Off',
    'Soft',
    'Duduk menghadap jendela dan letakkan objek di area yang tidak terlalu kontras. Exposure +0.7 EV membuat warna pastel lebih lembut dan terang. Hindari lampu kuning di atas meja; cahaya jendela adalah kuncinya. Cocok untuk foto makanan dan OOTD.'
  ),
  (
    'b1e2d3c4-0000-4000-8000-000000000008',
    'Party Flash Chaos',
    'Y2K Flash',
    'c0a1b2c3-0000-4000-8000-000000000008',
    '800',
    'Flash',
    '+0.3 EV',
    'Flash On (Forced)',
    'Vivid',
    'Bidik dari jarak dekat dengan flash menyala penuh. Gerakkan kamera sedikit saat menekan tombol untuk efek motion blur yang seru. Foto berkelompok di depan dinding berwarna atau lampu warna-warni. Pilih mode macro bila ingin detail aksesori terlihat.'
  ),
  (
    'b1e2d3c4-0000-4000-8000-000000000009',
    'CCD Everyday',
    'Warm Retro',
    'c0a1b2c3-0000-4000-8000-000000000003',
    '125',
    'Auto',
    '0 EV',
    'Flash Off',
    'Standard',
    'Preset serba bisa untuk jalan-jalan. Gunakan aperture f/1.8 saat cahaya redup dan turunkan ISO bila terlalu terang. Nyalakan grid untuk komposisi sepertiga, lalu bidik dari ketinggian dada. Hasil bersih tetapi tetap terasa seperti kamera saku lama.'
  )
on conflict (id) do nothing;

-- Segarkan cache schema PostgREST Supabase.
notify pgrst, 'reload schema';

-- Untuk mengulang seed dari awal (hapus semua data lalu jalankan ulang file ini):
-- truncate table public.presets, public.cameras restart identity cascade;
