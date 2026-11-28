<?php
/**
 * PurrFlow - Endpoint Simpan Riwayat Minum Kucing ke MySQL XAMPP
 * URL: http://localhost/purrflow_api/simpan_minum.php
 * Method: POST (JSON atau Form-Data)
 */

require_once 'koneksi.php';

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data) {
    $data = $_POST;
}

$konsumsi_ml = isset($data['konsumsi_ml']) ? intval($data['konsumsi_ml']) : 0;
$keterangan  = isset($data['keterangan']) ? $conn->real_escape_string($data['keterangan']) : 'Kucing Minum';

if ($konsumsi_ml <= 0) {
    http_response_code(400);
    echo json_encode([
        "status"  => "error",
        "message" => "Parameter konsumsi_ml harus lebih dari 0."
    ]);
    exit();
}

$sql = "INSERT INTO water_logs (konsumsi_ml, keterangan) 
        VALUES ($konsumsi_ml, '$keterangan')";

if ($conn->query($sql) === TRUE) {
    echo json_encode([
        "status"  => "success",
        "message" => "Log minum kucing berhasil disimpan",
        "id"      => $conn->insert_id
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "status"  => "error",
        "message" => "Gagal menyimpan log: " . $conn->error
    ]);
}

$conn->close();
?>

