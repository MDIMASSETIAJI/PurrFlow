-- ========================================================
-- Schema Database Supabase: Tabel water_logs
-- Smart Pet Water Dispenser (Proyek CX IoT)
-- ========================================================

-- 1. Buat Tabel water_logs (Murni tanpa data palsu/dummy)
CREATE TABLE IF NOT EXISTS public.water_logs (
    id BIGSERIAL PRIMARY KEY,
    waktu TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    konsumsi_ml INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Aktifkan Row Level Security (RLS)
ALTER TABLE public.water_logs ENABLE ROW LEVEL SECURITY;

-- 3. Policy agar aplikasi Next.js (Anon key) dapat membaca data log
CREATE POLICY "Allow public read access to water_logs"
ON public.water_logs
FOR SELECT
TO public
USING (true);

-- 4. Policy agar aplikasi / IoT device dapat menambahkan data log minum
CREATE POLICY "Allow public insert to water_logs"
ON public.water_logs
FOR INSERT
TO public
WITH CHECK (true);

-- Catatan: Jika sebelumnya Anda sudah menjalankan skrip dengan data dummy,
-- jalankan perintah di bawah ini untuk mengosongkan tabel:
-- TRUNCATE TABLE public.water_logs RESTART IDENTITY;
