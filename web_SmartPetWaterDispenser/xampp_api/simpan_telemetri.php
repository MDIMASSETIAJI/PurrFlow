<?php
/**
 * PurrFlow - Endpoint Simpan Data Telemetri Sensor IoT ke MySQL XAMPP
 * URL: http://localhost/purrflow_api/simpan_telemetri.php
 * Method: POST (JSON atau Form-Data)
 */

require_once 'koneksi.php';

// Ambil input JSON atau POST biasa
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data) {
    $data = $_POST;
}

$volume_jerigen = isset($data['volume_jerigen']) ? intval($data['volume_jerigen']) : null;
$volume_ml      = isset($data['volume_ml']) ? intval($data['volume_ml']) : 0;
$persen_mangkuk = isset($data['persen_mangkuk']) ? intval($data['persen_mangkuk']) : 0;
$status_mangkuk = isset($data['status_mangkuk']) ? $conn->real_escape_string($data['status_mangkuk']) : 'AMAN';
$pompa1         = isset($data['pompa1']) ? $conn->real_escape_string($data['pompa1']) : (isset($data['pompa']) ? $conn->real_escape_string($data['pompa']) : 'OFF');

if ($volume_jerigen === null) {
    http_response_code(400);
    echo json_encode([
        "status"  => "error",
        "message" => "Parameter volume_jerigen tidak ditemukan."
    ]);
    exit();
}

$sql = "INSERT INTO telemetry_logs (volume_jerigen, volume_ml, persen_mangkuk, status_mangkuk, pompa1) 
        VALUES ($volume_jerigen, $volume_ml, $persen_mangkuk, '$status_mangkuk', '$pompa1')";

if ($conn->query($sql) === TRUE) {
    echo json_encode([
        "status"  => "success",
        "message" => "Telemetri berhasil disimpan ke database XAMPP",
        "id"      => $conn->insert_id
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status"  => "error",
        "message" => "Gagal menyimpan data: " . $conn->error
    ]);
}

$conn->close();
?>

