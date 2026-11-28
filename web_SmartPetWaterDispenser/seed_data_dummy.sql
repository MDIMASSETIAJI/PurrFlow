-- ========================================================
-- Script SQL: Injeksi Data Dummy Realistis untuk Presentasi / UI
-- PurrFlow - Smart Pet Water Dispenser (Database: db_purrflow)
-- ========================================================

USE `db_purrflow`;

-- 1. Bersihkan data lama jika ingin reset bersih (opsional)
-- TRUNCATE TABLE `water_logs`;
-- TRUNCATE TABLE `telemetry_logs`;

-- 2. Data Dummy Riwayat Minum Kucing (water_logs)
-- Tersebar dalam 7 hari terakhir agar Grafik Mingguan & Tabel Riwayat terisi penuh
INSERT INTO `water_logs` (`waktu`, `konsumsi_ml`, `keterangan`) VALUES
-- Hari Ini (3 sesi minum)
(NOW() - INTERVAL 25 MINUTE, 45, 'Kucing Minum - Sesi Siang'),
(NOW() - INTERVAL 3 HOUR, 35, 'Kucing Minum - Sesi Pagi'),
(NOW() - INTERVAL 6 HOUR, 50, 'Kucing Minum - Subuh'),

-- 1 Hari Lalu (Kemarin - Total ~155 ml)
(NOW() - INTERVAL 1 DAY - INTERVAL 2 HOUR, 60, 'Kucing Minum - Sesi Malam'),
(NOW() - INTERVAL 1 DAY - INTERVAL 8 HOUR, 40, 'Kucing Minum - Sesi Siang'),
(NOW() - INTERVAL 1 DAY - INTERVAL 15 HOUR, 55, 'Kucing Minum - Sesi Pagi'),

-- 2 Hari Lalu (Total ~160 ml)
(NOW() - INTERVAL 2 DAY - INTERVAL 3 HOUR, 65, 'Kucing Minum - Sesi Malam'),
(NOW() - INTERVAL 2 DAY - INTERVAL 10 HOUR, 50, 'Kucing Minum - Sesi Siang'),
(NOW() - INTERVAL 2 DAY - INTERVAL 16 HOUR, 45, 'Kucing Minum - Sesi Pagi'),

-- 3 Hari Lalu (Total ~100 ml)
(NOW() - INTERVAL 3 DAY - INTERVAL 4 HOUR, 55, 'Kucing Minum - Sesi Sore'),
(NOW() - INTERVAL 3 DAY - INTERVAL 12 HOUR, 45, 'Kucing Minum - Sesi Pagi'),

-- 4 Hari Lalu (Total ~160 ml)
(NOW() - INTERVAL 4 DAY - INTERVAL 2 HOUR, 70, 'Kucing Minum - Sesi Malam'),
(NOW() - INTERVAL 4 DAY - INTERVAL 9 HOUR, 40, 'Kucing Minum - Sesi Siang'),
(NOW() - INTERVAL 4 DAY - INTERVAL 15 HOUR, 50, 'Kucing Minum - Sesi Pagi'),

-- 5 Hari Lalu (Total ~115 ml)
(NOW() - INTERVAL 5 DAY - INTERVAL 5 HOUR, 60, 'Kucing Minum - Sesi Sore'),
(NOW() - INTERVAL 5 DAY - INTERVAL 13 HOUR, 55, 'Kucing Minum - Sesi Pagi'),

-- 6 Hari Lalu (Total ~155 ml)
(NOW() - INTERVAL 6 DAY - INTERVAL 3 HOUR, 50, 'Kucing Minum - Sesi Malam'),
(NOW() - INTERVAL 6 DAY - INTERVAL 11 HOUR, 45, 'Kucing Minum - Sesi Siang'),
(NOW() - INTERVAL 6 DAY - INTERVAL 17 HOUR, 60, 'Kucing Minum - Sesi Pagi');

-- 3. Data Dummy Telemetri Sensor Terakhir (telemetry_logs)
-- Menghidupkan Dashboard: Wadah Besar 82% (7.6 L / 9.3 L), Mangkuk 88% (Aman), Pompa Standby
INSERT INTO `telemetry_logs` (`waktu`, `volume_jerigen`, `volume_ml`, `persen_mangkuk`, `status_mangkuk`, `pompa1`) VALUES
(NOW() - INTERVAL 30 MINUTE, 85, 7873, 25, 'RENDAH', 'ON'),
(NOW() - INTERVAL 25 MINUTE, 84, 7780, 50, 'NORMAL', 'ON'),
(NOW() - INTERVAL 20 MINUTE, 83, 7687, 85, 'AMAN', 'OFF'),
(NOW() - INTERVAL 10 MINUTE, 82, 7595, 80, 'AMAN', 'OFF'),
(NOW(), 82, 7595, 88, 'AMAN', 'OFF');
