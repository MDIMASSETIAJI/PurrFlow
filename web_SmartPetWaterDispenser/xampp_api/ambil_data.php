<?php
/**
 * PurrFlow - Endpoint Ambil Riwayat & Statistik Minum untuk Web Dashboard
 * URL: http://localhost/purrflow_api/ambil_data.php
 * Method: GET
 */

require_once 'koneksi.php';

// 1. Ambil 10 log minum terakhir
$logsSql = "SELECT id, waktu, konsumsi_ml, keterangan FROM water_logs ORDER BY waktu DESC LIMIT 10";
$logsResult = $conn->query($logsSql);
$logs = [];

if ($logsResult) {
    while ($row = $logsResult->fetch_assoc()) {
        $logs[] = [
            "id"          => intval($row['id']),
            "waktu"       => $row['waktu'],
            "konsumsi_ml" => intval($row['konsumsi_ml']),
            "keterangan"  => $row['keterangan']
        ];
    }
}

// 2. Ambil agregasi statistik konsumsi 7 hari terakhir
$statsSql = "SELECT 
                DATE(waktu) as tgl,
                DAYNAME(waktu) as hari_en,
                SUM(konsumsi_ml) as total_ml
             FROM water_logs
             WHERE waktu >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
             GROUP BY DATE(waktu)
             ORDER BY DATE(waktu) ASC";

$statsResult = $conn->query($statsSql);
$stats = [];

$dayMap = [
    'Sunday'    => 'Min',
    'Monday'    => 'Sen',
    'Tuesday'   => 'Sel',
    'Wednesday' => 'Rab',
    'Thursday'  => 'Kam',
    'Friday'    => 'Jum',
    'Saturday'  => 'Sab'
];

if ($statsResult) {
    while ($row = $statsResult->fetch_assoc()) {
        $d = strtotime($row['tgl']);
        $stats[] = [
            "hari"        => $dayMap[$row['hari_en']] ?? substr($row['hari_en'], 0, 3),
            "tanggal"     => date('j/n', $d),
            "konsumsi_ml" => intval($row['total_ml'])
        ];
    }
}

// 3. Ambil data telemetri terakhir
$telemetrySql = "SELECT * FROM telemetry_logs ORDER BY id DESC LIMIT 1";
$telemetryResult = $conn->query($telemetrySql);
$lastTelemetry = null;

if ($telemetryResult && $row = $telemetryResult->fetch_assoc()) {
    $lastTelemetry = [
        "volume_jerigen" => intval($row['volume_jerigen']),
        "volume_ml"      => intval($row['volume_ml']),
        "persen_mangkuk" => intval($row['persen_mangkuk']),
        "status_mangkuk" => $row['status_mangkuk'],
        "pompa1"         => $row['pompa1'],
        "waktu"          => $row['waktu']
    ];
}

echo json_encode([
    "status"         => "success",
    "logs"           => $logs,
    "stats"          => $stats,
    "last_telemetry" => $lastTelemetry
], JSON_PRETTY_PRINT);

$conn->close();
?>

