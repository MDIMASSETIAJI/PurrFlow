<?php
/**
 * PurrFlow - Koneksi Database MySQL XAMPP
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$host     = "localhost";
$username = "root";
$password = "";          // Default XAMPP tanpa password (kosong)
$database = "db_purrflow";

$conn = new mysqli($host, $username, $password, $database);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "status"  => "error",
        "message" => "Koneksi database XAMPP gagal: " . $conn->connect_error
    ]);
    exit();
}
?>

