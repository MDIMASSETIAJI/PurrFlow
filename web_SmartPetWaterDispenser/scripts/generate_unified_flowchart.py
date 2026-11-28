import os
import xml.etree.ElementTree as ET

def create_node(parent, cell_id, value, x, y, width, height, style):
    cell = ET.SubElement(parent, 'mxCell', id=str(cell_id), value=value, style=style, vertex='1', parent='1')
    ET.SubElement(cell, 'mxGeometry', x=str(x), y=str(y), width=str(width), height=str(height), attrib={'as': 'geometry'})
    return cell

def create_edge_with_points(parent, edge_id, source_id, target_id, label, style, points=None):
    cell = ET.SubElement(parent, 'mxCell', id=str(edge_id), value=label, style=style, edge='1', parent='1', source=str(source_id), target=str(target_id))
    geom = ET.SubElement(cell, 'mxGeometry', relative='1', attrib={'as': 'geometry'})
    if points:
        arr = ET.SubElement(geom, 'Array', attrib={'as': 'points'})
        for pt in points:
            ET.SubElement(arr, 'mxPoint', x=str(pt[0]), y=str(pt[1]))
    return cell

def build_single_flowchart():
    mxfile = ET.Element('mxfile', host='app.diagrams.net', version='21.6.8')
    diagram = ET.SubElement(mxfile, 'diagram', id='purrflow_unified', name='Flowchart Sistem PurrFlow')
    model = ET.SubElement(diagram, 'mxGraphModel', dx='1400', dy='1200', grid='1', gridSize='10', guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1', pageScale='1', pageWidth='1100', pageHeight='2200')
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')

    # Color Palette (Pastel, Clear, Modern)
    s_title = "rounded=1;whiteSpace=wrap;html=1;fillColor=#1e293b;strokeColor=#0f172a;fontColor=#ffffff;fontSize=16;fontStyle=1;align=center;spacing=10;shadow=1;"
    s_start = "ellipse;whiteSpace=wrap;html=1;fillColor=#22c55e;strokeColor=#16a34a;fontColor=#ffffff;fontSize=13;fontStyle=1;shadow=1;"
    s_proc  = "rounded=1;whiteSpace=wrap;html=1;fillColor=#f0fdf4;strokeColor=#86efac;fontColor=#166534;fontSize=11;fontStyle=0;shadow=1;"
    s_proc_blue = "rounded=1;whiteSpace=wrap;html=1;fillColor=#f0f9ff;strokeColor=#bae6fd;fontColor=#0369a1;fontSize=11;fontStyle=0;shadow=1;"
    s_dec   = "rhombus;whiteSpace=wrap;html=1;fillColor=#fefce8;strokeColor=#fde047;fontColor=#854d0e;fontSize=11;fontStyle=1;shadow=1;"
    s_warn  = "rounded=1;whiteSpace=wrap;html=1;fillColor=#fef2f2;strokeColor=#fca5a5;fontColor=#991b1b;fontSize=11;fontStyle=0;shadow=1;"
    s_succ  = "rounded=1;whiteSpace=wrap;html=1;fillColor=#ecfdf5;strokeColor=#a7f3d0;fontColor=#065f46;fontSize=11;fontStyle=0;shadow=1;"
    s_loop  = "ellipse;whiteSpace=wrap;html=1;fillColor=#faf5ff;strokeColor=#d8b4fe;fontColor=#6b21a8;fontSize=12;fontStyle=1;shadow=1;"
    s_group = "swimlane;whiteSpace=wrap;html=1;fillColor=#f8fafc;strokeColor=#cbd5e1;fontColor=#334155;fontSize=12;fontStyle=1;startSize=26;dashed=1;"

    # Default Edge Styles
    edge_std = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#475569;strokeWidth=2;fontSize=10;fontColor=#334155;"
    edge_green = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#16a34a;strokeWidth=2;fontSize=10;fontColor=#15803d;fontStyle=1;"
    edge_red = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#dc2626;strokeWidth=2;fontSize=10;fontColor=#b91c1c;fontStyle=1;"
    edge_blue = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#0284c7;strokeWidth=2;fontSize=10;fontColor=#0369a1;fontStyle=1;"
    edge_purple = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#9333ea;strokeWidth=2;fontSize=10;fontColor=#7e22ce;fontStyle=1;"

    # TITLE BANNER
    create_node(root, 1, 
        "FLOWCHART SISTEM IOT PURRFLOW - SMART PET WATER DISPENSER\n"
        "Alur Kerja Terpadu: ESP32 Hardware, Otomasi Pompa, MQTT Broker HiveMQ, Web Dashboard & MySQL XAMPP",
        100, 30, 880, 60, s_title)

    # Center column X = 400, width = 280 (Left = 400, Center = 540, Right = 680)
    # Left channel X = 160 (for retries and OFF)
    # Right channel X = 800 (for override / manual)
    # Far-left loopback channel X = 60

    # 1. Mulai
    create_node(root, 10, "Mulai (Power ON ESP32)", 430, 120, 220, 45, s_start)

    # 2. Inisialisasi
    create_node(root, 20, 
        "Inisialisasi Serial (115200)\n"
        "- Relay GPIO 27 = HIGH (Active-LOW Standby)\n"
        "- Sensor SRF05 (GPIO 21 & 18)\n"
        "- Sensor Mangkuk (GPIO 34)\n"
        "- LED Hijau (22), LED Merah (23), Buzzer (25)", 
        380, 195, 320, 75, s_proc)

    # 3. WiFi Connect
    create_node(root, 30, "Koneksi ke Jaringan WiFi (SSID / Password)", 410, 300, 260, 45, s_proc)

    # 4. Cek WiFi
    create_node(root, 40, "WiFi\nTerhubung?", 455, 375, 170, 70, s_dec)

    # 4a. Retry WiFi (Left)
    create_node(root, 45, "Tunggu 500ms &\nCoba Sambung Ulang", 160, 385, 160, 50, s_warn)

    # 5. LED Hijau ON
    create_node(root, 50, "Nyalakan LED Hijau (GPIO 22 - Online)", 410, 475, 260, 45, s_succ)

    # 6. MQTT Broker Connect
    create_node(root, 60, 
        "Koneksi ke Broker MQTT HiveMQ (Port 1883)\n"
        "& Subscribe Topik Kontrol:\n"
        "- cx/petwater/control/pump1\n"
        "- cx/petwater/control/buzzer", 
        370, 550, 340, 65, s_proc)

    # 7. Loop Start Node
    create_node(root, 70, "Loop Utama ESP32 (loop)", 440, 645, 200, 45, s_loop)

    # 8. Cek Koneksi Terputus
    create_node(root, 80, "Koneksi Jaringan\nTerputus?", 455, 720, 170, 70, s_dec)

    # 8a. Reconnect Box (Left)
    create_node(root, 85, "Hubungkan Ulang\nWiFi / MQTT", 160, 730, 160, 50, s_warn)

    # 9. Client Loop
    create_node(root, 90, "client.loop() (Cek Pesan MQTT Masuk)", 410, 820, 260, 45, s_proc)

    # 10. Timer 3s
    create_node(root, 100, "Interval 3 Detik\nTerpenuhi?", 455, 895, 170, 70, s_dec)

    # 11. Baca Sensor
    create_node(root, 110, 
        "Baca Sensor Fisik:\n"
        "1. Sensor Ultrasonik SRF05 -> Volume Wadah 9,3 Liter\n"
        "2. Sensor Water Level Merah -> Ketinggian Air Mangkuk (%)", 
        360, 995, 360, 60, s_proc)

    # 12. Cek Wadah <= 20%
    create_node(root, 120, "Volume Wadah\n<= 20%?", 455, 1085, 170, 70, s_dec)

    # 12a. LED Merah ON (Left)
    create_node(root, 125, "Nyalakan LED Merah (GPIO 23)\nPeringatan Air Cadangan Kritis", 150, 1185, 210, 45, s_warn)

    # 12b. LED Merah OFF (Center)
    create_node(root, 126, "Matikan LED Merah\n(Air Cukup / Aman)", 430, 1185, 220, 45, s_succ)

    # 13. Cek Manual Override
    create_node(root, 130, "Status Saklar Manual\nWeb Aktif?", 445, 1260, 190, 70, s_dec)

    # 13a. Manual Action (Right)
    create_node(root, 135, 
        "Mode Manual Override:\n"
        "Pompa Mengikuti Perintah Pengguna\n"
        "(ON: GPIO 27=LOW | OFF: GPIO 27=HIGH)", 
        750, 1267, 240, 55, s_warn)

    # 14. Cek Auto-Refill ON
    create_node(root, 140, "Air Mangkuk <= 30%\nDAN Wadah > 5%?", 435, 1360, 210, 70, s_dec)

    # 14a. Pompa Refill ON (Left)
    create_node(root, 145, "Nyalakan Pompa Refill (AUTO ON)\n(Relay GPIO 27 = LOW / Mengalir)", 150, 1460, 230, 45, s_succ)

    # 15. Cek Auto-Refill OFF
    create_node(root, 150, "Air Mangkuk >= 85%\nATAU Wadah <= 5%?", 435, 1450, 210, 70, s_dec)

    # 15a. Pompa Refill OFF (Right)
    create_node(root, 155, "Matikan Pompa Refill (AUTO OFF)\n(Relay GPIO 27 = HIGH / Berhenti)", 750, 1460, 230, 45, s_warn)

    # 16. Pertahankan Status Pompa (Center)
    create_node(root, 160, "Pertahankan Status Pompa Saat Ini\n(Kondisi Normal / Siaga)", 420, 1550, 240, 45, s_proc)

    # 17. Bungkus JSON & Publish MQTT
    create_node(root, 170, 
        "Bungkus Data Sensor ke JSON:\n"
        "{\"volume_jerigen\", \"volume_ml\", \"persen_mangkuk\", \"pompa1\"}\n"
        "Publish ke HiveMQ MQTT Topik: cx/petwater/telemetry", 
        350, 1630, 380, 65, s_proc_blue)

    # 18. Web Dashboard Processing
    create_node(root, 180, 
        "Web Dashboard Next.js (Menerima via WebSocket WSS):\n"
        "1. Update Visual Real-Time: Ring 9,3 Liter & Bar Air Mangkuk\n"
        "2. Teruskan ke REST API: POST /api/telemetry", 
        350, 1725, 380, 65, s_proc_blue)

    # 19. Database MySQL XAMPP
    create_node(root, 190, 
        "Backend PHP (purrflow_api/) & MySQL XAMPP:\n"
        "1. INSERT INTO telemetry_logs (Riwayat Sensor Berkala)\n"
        "2. Tabel water_logs Menyajikan Data Grafik Riwayat 7 Hari", 
        350, 1820, 380, 65, s_succ)

    # 20. Selesai Siklus Loop
    create_node(root, 200, "Siklus Selesai (Kembali ke Loop Utama)", 430, 1915, 220, 45, s_loop)

    # ==========================================
    # EDGES & ROUTING (ZERO OVERLAPS WITH WAYPOINTS)
    # ==========================================
    # 10 -> 20
    create_edge_with_points(root, 301, 10, 20, "", edge_std)
    # 20 -> 30
    create_edge_with_points(root, 302, 20, 30, "", edge_std)
    # 30 -> 40
    create_edge_with_points(root, 303, 30, 40, "", edge_std)

    # 40 -> 45 (Tidak - Left)
    create_edge_with_points(root, 304, 40, 45, "Tidak", edge_red)
    # 45 -> 30 (Loop back to retry WiFi, via left channel X=140)
    create_edge_with_points(root, 305, 45, 30, "", edge_red, [[140, 410], [140, 322]])

    # 40 -> 50 (Ya - Down)
    create_edge_with_points(root, 306, 40, 50, "Ya", edge_green)
    # 50 -> 60
    create_edge_with_points(root, 307, 50, 60, "", edge_std)
    # 60 -> 70
    create_edge_with_points(root, 308, 60, 70, "", edge_std)

    # 70 -> 80
    create_edge_with_points(root, 309, 70, 80, "", edge_std)
    # 80 -> 85 (Ya - Left)
    create_edge_with_points(root, 310, 80, 85, "Ya", edge_red)
    # 85 -> 70 (Loop back via left channel X=140)
    create_edge_with_points(root, 311, 85, 70, "", edge_red, [[140, 755], [140, 667]])

    # 80 -> 90 (Tidak - Down)
    create_edge_with_points(root, 312, 80, 90, "Tidak", edge_green)
    # 90 -> 100
    create_edge_with_points(root, 313, 90, 100, "", edge_std)

    # 100 -> 70 (Belum - Loop back right channel X=740)
    create_edge_with_points(root, 314, 100, 70, "Belum", edge_std, [[720, 930], [720, 667]])

    # 100 -> 110 (Ya - Down)
    create_edge_with_points(root, 315, 100, 110, "Ya", edge_green)
    # 110 -> 120
    create_edge_with_points(root, 316, 110, 120, "", edge_std)

    # 120 -> 125 (Ya - Left)
    create_edge_with_points(root, 317, 120, 125, "Ya (Kritis)", edge_red, [[255, 1120]])
    # 120 -> 126 (Tidak - Down)
    create_edge_with_points(root, 318, 120, 126, "Tidak", edge_green)

    # 125 -> 130 (Merge into 130 via X=255, Y=1240)
    create_edge_with_points(root, 319, 125, 130, "", edge_std, [[255, 1245], [445, 1295]])
    # 126 -> 130 (Down)
    create_edge_with_points(root, 320, 126, 130, "", edge_std)

    # 130 -> 135 (Ya - Right)
    create_edge_with_points(root, 321, 130, 135, "Ya (Manual)", edge_red)
    # 135 -> 170 (Manual bypass straight down to publish via X=870, Y=1662)
    create_edge_with_points(root, 322, 135, 170, "", edge_red, [[870, 1662]])

    # 130 -> 140 (Tidak - Mode Otomatis Down)
    create_edge_with_points(root, 323, 130, 140, "Tidak (Otomatis)", edge_green)

    # 140 -> 145 (Ya - Left)
    create_edge_with_points(root, 324, 140, 145, "Ya", edge_green, [[265, 1395]])
    # 145 -> 170 (Down to publish via left channel X=265, Y=1650)
    create_edge_with_points(root, 325, 145, 170, "", edge_green, [[265, 1650]])

    # 140 -> 150 (Tidak - Down)
    create_edge_with_points(root, 326, 140, 150, "Tidak", edge_std)

    # 150 -> 155 (Ya - Right)
    create_edge_with_points(root, 327, 150, 155, "Ya", edge_red)
    # 155 -> 170 (Down to publish via right channel X=865, Y=1662)
    create_edge_with_points(root, 328, 155, 170, "", edge_red, [[865, 1662]])

    # 150 -> 160 (Tidak - Down)
    create_edge_with_points(root, 329, 150, 160, "Tidak", edge_std)
    # 160 -> 170
    create_edge_with_points(root, 330, 160, 170, "", edge_std)

    # 170 -> 180
    create_edge_with_points(root, 331, 170, 180, "", edge_blue)
    # 180 -> 190
    create_edge_with_points(root, 332, 180, 190, "", edge_blue)
    # 190 -> 200
    create_edge_with_points(root, 333, 190, 200, "", edge_std)

    # 200 -> 70 (Main Loopback: Routes through Far-Left Channel X = 60, zero overlap!)
    create_edge_with_points(root, 334, 200, 70, "Ulangi Siklus Pengawasan (Loop)", edge_purple, 
                            [[430, 1937], [60, 1937], [60, 667], [440, 667]])

    # Output file
    target_path = r"web_SmartPetWaterDispenser/diagrams_drawio/Flowchart_Sistem_PurrFlow.drawio"
    tree = ET.ElementTree(mxfile)
    tree.write(target_path, encoding='utf-8', xml_declaration=True)
    print("Unified flowchart generated at:", target_path)

if __name__ == '__main__':
    build_single_flowchart()
