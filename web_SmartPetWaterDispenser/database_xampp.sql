-- ========================================================
-- Schema Database MySQL (XAMPP / phpMyAdmin)
-- PurrFlow - Smart Pet Water Dispenser IoT System
-- ========================================================

-- 1. Buat Database
CREATE DATABASE IF NOT EXISTS `db_purrflow` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `db_purrflow`;

-- 2. Tabel water_logs: Mencatat Riwayat Kucing Minum
-- (Tabel utama yang sinkron dengan tampilan menu Riwayat di Web Dashboard)
CREATE TABLE IF NOT EXISTS `water_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `waktu` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `konsumsi_ml` INT NOT NULL COMMENT 'Jumlah air yang diminum dalam ml',
    `keterangan` VARCHAR(100) DEFAULT 'Kucing Minum',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tabel telemetry_logs: Mencatat Riwayat Sensor Berkala IoT
-- (Menyimpan jejak telemetri sensor SRF05 wadah 9.3L, sensor mangkuk merah, dan relay)
CREATE TABLE IF NOT EXISTS `telemetry_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `waktu` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `volume_jerigen` INT NOT NULL COMMENT 'Level wadah besar dalam persen (0 - 100%)',
    `volume_ml` INT NOT NULL COMMENT 'Estimasi volume wadah besar dalam ml (0 - 9262 ml)',
    `persen_mangkuk` INT NOT NULL COMMENT 'Ketinggian air mangkuk dalam persen (0 - 100%)',
    `status_mangkuk` VARCHAR(20) NOT NULL COMMENT 'AMAN / NORMAL / RENDAH',
    `pompa1` VARCHAR(10) NOT NULL COMMENT 'Status relay pompa refill: ON / OFF',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Indeks untuk Mempercepat Query Grafik & Riwayat Harian
CREATE INDEX `idx_water_logs_waktu` ON `water_logs` (`waktu`);
CREATE INDEX `idx_telemetry_waktu` ON `telemetry_logs` (`waktu`);

-- 5. Data Dummy Realistis untuk Tampilan UI (7 Hari Terakhir & Telemetri Live)
INSERT INTO `water_logs` (`waktu`, `konsumsi_ml`, `keterangan`) VALUES 
-- Hari Ini
(NOW() - INTERVAL 25 MINUTE, 45, 'Kucing Minum - Sesi Siang'),
(NOW() - INTERVAL 3 HOUR, 35, 'Kucing Minum - Sesi Pagi'),
(NOW() - INTERVAL 6 HOUR, 50, 'Kucing Minum - Subuh'),
-- 1 Hari Lalu (Kemarin)
(NOW() - INTERVAL 1 DAY - INTERVAL 2 HOUR, 60, 'Kucing Minum - Sesi Malam'),
(NOW() - INTERVAL 1 DAY - INTERVAL 8 HOUR, 40, 'Kucing Minum - Sesi Siang'),
(NOW() - INTERVAL 1 DAY - INTERVAL 15 HOUR, 55, 'Kucing Minum - Sesi Pagi'),
-- 2 Hari Lalu
(NOW() - INTERVAL 2 DAY - INTERVAL 3 HOUR, 65, 'Kucing Minum - Sesi Malam'),
(NOW() - INTERVAL 2 DAY - INTERVAL 10 HOUR, 50, 'Kucing Minum - Sesi Siang'),
-- 3 Hari Lalu
(NOW() - INTERVAL 3 DAY - INTERVAL 4 HOUR, 55, 'Kucing Minum - Sesi Sore'),
(NOW() - INTERVAL 3 DAY - INTERVAL 12 HOUR, 45, 'Kucing Minum - Sesi Pagi'),
-- 4 Hari Lalu
(NOW() - INTERVAL 4 DAY - INTERVAL 2 HOUR, 70, 'Kucing Minum - Sesi Malam'),
(NOW() - INTERVAL 4 DAY - INTERVAL 9 HOUR, 40, 'Kucing Minum - Sesi Siang'),
-- 5 Hari Lalu
(NOW() - INTERVAL 5 DAY - INTERVAL 5 HOUR, 60, 'Kucing Minum - Sesi Sore'),
(NOW() - INTERVAL 5 DAY - INTERVAL 13 HOUR, 55, 'Kucing Minum - Sesi Pagi'),
-- 6 Hari Lalu
(NOW() - INTERVAL 6 DAY - INTERVAL 3 HOUR, 50, 'Kucing Minum - Sesi Malam'),
(NOW() - INTERVAL 6 DAY - INTERVAL 11 HOUR, 45, 'Kucing Minum - Sesi Siang');

-- Data Telemetri Terakhir untuk Menghidupkan Dashboard
INSERT INTO `telemetry_logs` (`waktu`, `volume_jerigen`, `volume_ml`, `persen_mangkuk`, `status_mangkuk`, `pompa1`) VALUES
(NOW() - INTERVAL 30 MINUTE, 85, 7873, 25, 'RENDAH', 'ON'),
(NOW() - INTERVAL 10 MINUTE, 83, 7687, 85, 'AMAN', 'OFF'),
(NOW(), 82, 7595, 88, 'AMAN', 'OFF');

