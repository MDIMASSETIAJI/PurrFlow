import os
import xml.etree.ElementTree as ET

def create_node(parent, cell_id, value, x, y, width, height, style):
    cell = ET.SubElement(parent, 'mxCell', id=str(cell_id), value=value, style=style, vertex='1', parent='1')
    ET.SubElement(cell, 'mxGeometry', x=str(x), y=str(y), width=str(width), height=str(height), attrib={'as': 'geometry'})
    return cell

def create_edge(parent, edge_id, source_id, target_id, label, style, points=None):
    cell = ET.SubElement(parent, 'mxCell', id=str(edge_id), value=label, style=style, edge='1', parent='1', source=str(source_id), target=str(target_id))
    geom = ET.SubElement(cell, 'mxGeometry', relative='1', attrib={'as': 'geometry'})
    if points:
        arr = ET.SubElement(geom, 'Array', attrib={'as': 'points'})
        for pt in points:
            ET.SubElement(arr, 'mxPoint', x=str(pt[0]), y=str(pt[1]))
    return cell

# Styles
s_title = "rounded=1;whiteSpace=wrap;html=1;fillColor=#0f172a;strokeColor=#1e293b;fontColor=#ffffff;fontSize=15;fontStyle=1;align=center;spacing=8;shadow=1;"
s_start = "ellipse;whiteSpace=wrap;html=1;fillColor=#22c55e;strokeColor=#16a34a;fontColor=#ffffff;fontSize=12;fontStyle=1;shadow=1;"
s_proc  = "rounded=1;whiteSpace=wrap;html=1;fillColor=#f8fafc;strokeColor=#94a3b8;fontColor=#1e293b;fontSize=11;fontStyle=0;shadow=1;"
s_proc_blue = "rounded=1;whiteSpace=wrap;html=1;fillColor=#f0f9ff;strokeColor=#7dd3fc;fontColor=#0369a1;fontSize=11;fontStyle=0;shadow=1;"
s_dec   = "rhombus;whiteSpace=wrap;html=1;fillColor=#fefce8;strokeColor=#fde047;fontColor=#854d0e;fontSize=11;fontStyle=1;shadow=1;"
s_warn  = "rounded=1;whiteSpace=wrap;html=1;fillColor=#fef2f2;strokeColor=#fca5a5;fontColor=#991b1b;fontSize=11;fontStyle=0;shadow=1;"
s_succ  = "rounded=1;whiteSpace=wrap;html=1;fillColor=#ecfdf5;strokeColor=#86efac;fontColor=#065f46;fontSize=11;fontStyle=0;shadow=1;"
s_loop  = "ellipse;whiteSpace=wrap;html=1;fillColor=#faf5ff;strokeColor=#d8b4fe;fontColor=#6b21a8;fontSize=11;fontStyle=1;shadow=1;"

edge_std = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#64748b;strokeWidth=2;fontSize=10;fontColor=#475569;"
edge_green = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#16a34a;strokeWidth=2;fontSize=10;fontColor=#15803d;fontStyle=1;"
edge_red = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#dc2626;strokeWidth=2;fontSize=10;fontColor=#b91c1c;fontStyle=1;"
edge_blue = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#0284c7;strokeWidth=2;fontSize=10;fontColor=#0369a1;fontStyle=1;"
edge_purple = "edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#9333ea;strokeWidth=2;fontSize=10;fontColor=#7e22ce;fontStyle=1;"

def build_esp32_flowchart_model(offset_x=0, offset_y=0):
    model = ET.Element('mxGraphModel', dx='1400', dy='1200', grid='1', gridSize='10', guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1', pageScale='1', pageWidth='1100', pageHeight='2000')
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')

    ox = offset_x
    oy = offset_y

    # Title Banner
    create_node(root, 1000, 
        "FLOWCHART 1: LOGIKA & SIKLUS FIRMWARE ESP32 (PURRFLOW)\n"
        "Pengawasan Level Air Wadah 9,3L, Mangkuk, Relay Active-LOW & Komunikasi MQTT HiveMQ", 
        ox + 60, oy + 25, 780, 55, s_title)

    # Coordinates: Centerline X = ox + 450 (width=280 -> left=ox+310)
    # Left channel X = ox + 140
    # Far-left loopback channel X = ox + 50
    # Right channel X = ox + 720

    # Nodes
    create_node(root, 10, "Mulai (Power ON ESP32)", ox + 340, oy + 105, 220, 42, s_start)
    create_node(root, 20, 
        "Inisialisasi Hardware & Pinout ESP32:\n"
        "- Relay Pompa Refill: GPIO 27 (Active-LOW: Set HIGH/OFF)\n"
        "- Sensor Ultrasonik SRF05 (Trig: 21, Echo: 18)\n"
        "- Sensor Air Mangkuk Merah (Analog ADC: 34)\n"
        "- LED Hijau (22), LED Merah (23), Buzzer (25)", 
        ox + 290, oy + 175, 320, 80, s_proc)
    create_node(root, 30, "Koneksi ke Jaringan WiFi (SSID / Password)", ox + 320, oy + 285, 260, 42, s_proc)
    create_node(root, 40, "WiFi\nTerhubung?", ox + 365, oy + 355, 170, 68, s_dec)
    create_node(root, 45, "Tunggu 500ms &\nCoba Sambung Ulang", ox + 110, oy + 365, 160, 48, s_warn)
    create_node(root, 50, "Nyalakan LED Hijau (GPIO 22 - Online)", ox + 320, oy + 450, 260, 42, s_succ)
    create_node(root, 60, 
        "Koneksi ke Broker MQTT HiveMQ (Port 1883)\n"
        "& Subscribe Topik: cx/petwater/control/pump1, buzzer", 
        ox + 280, oy + 520, 340, 55, s_proc)
    create_node(root, 70, "Loop Utama ESP32 (loop)", ox + 350, oy + 605, 200, 42, s_loop)
    create_node(root, 80, "Koneksi\nTerputus?", ox + 365, oy + 675, 170, 68, s_dec)
    create_node(root, 85, "Hubungkan Ulang\nWiFi / MQTT", ox + 110, oy + 685, 160, 48, s_warn)
    create_node(root, 90, "client.loop() (Cek Perintah Masuk dari Web)", ox + 310, oy + 770, 280, 42, s_proc)
    create_node(root, 100, "Interval 3 Detik\nTerpenuhi?", ox + 365, oy + 840, 170, 68, s_dec)
    create_node(root, 110, 
        "Baca Sensor Fisik:\n"
        "1. Sensor Ultrasonik SRF05 -> Volume Wadah 9,3 Liter (% & ml)\n"
        "2. Sensor Water Level Merah -> Ketinggian Air Mangkuk (%)", 
        ox + 270, oy + 935, 360, 58, s_proc)
    create_node(root, 120, "Volume Wadah\n<= 20%?", ox + 365, oy + 1020, 170, 68, s_dec)
    create_node(root, 125, "Nyalakan LED Merah (GPIO 23)\nPeringatan Air Cadangan Menipis", ox + 90, oy + 1115, 220, 45, s_warn)
    create_node(root, 126, "Matikan LED Merah\n(Volume Air Cadangan Cukup)", ox + 340, oy + 1115, 220, 45, s_succ)
    create_node(root, 130, "Status Saklar Manual\nWeb Aktif?", ox + 355, oy + 1185, 190, 68, s_dec)
    create_node(root, 135, 
        "Mode Manual Override:\n"
        "Pompa Mengikuti Saklar Web Pengguna\n"
        "(ON: GPIO 27=LOW | OFF: GPIO 27=HIGH)", 
        ox + 670, oy + 1192, 230, 54, s_warn)
    create_node(root, 140, "Air Mangkuk <= 30%\nDAN Wadah > 5%?", ox + 345, oy + 1280, 210, 68, s_dec)
    create_node(root, 145, "Nyalakan Pompa Refill (AUTO ON)\n(Relay GPIO 27 = LOW / Mengalir)", ox + 80, oy + 1375, 230, 45, s_succ)
    create_node(root, 150, "Air Mangkuk >= 85%\nATAU Wadah <= 5%?", ox + 345, oy + 1365, 210, 68, s_dec)
    create_node(root, 155, "Matikan Pompa Refill (AUTO OFF)\n(Relay GPIO 27 = HIGH / Berhenti)", ox + 670, oy + 1375, 230, 45, s_warn)
    create_node(root, 160, "Pertahankan Status Pompa Saat Ini\n(Kondisi Normal / Siaga)", ox + 330, oy + 1460, 240, 45, s_proc)
    create_node(root, 170, 
        "Bungkus Data JSON:\n"
        "{\"volume_jerigen\", \"volume_ml\", \"persen_mangkuk\", \"pompa1\"}\n"
        "Publish ke HiveMQ MQTT Topik: cx/petwater/telemetry", 
        ox + 270, oy + 1535, 360, 60, s_proc_blue)
    create_node(root, 180, "Siklus Pembacaan Selesai (Kembali ke Loop)", ox + 340, oy + 1625, 220, 42, s_loop)

    # Edges with explicit waypoints (Zero Overlaps)
    create_edge(root, 201, 10, 20, "", edge_std)
    create_edge(root, 202, 20, 30, "", edge_std)
    create_edge(root, 203, 30, 40, "", edge_std)
    create_edge(root, 204, 40, 45, "Tidak", edge_red)
    create_edge(root, 205, 45, 30, "", edge_red, [[ox + 80, oy + 389], [ox + 80, oy + 306]])
    create_edge(root, 206, 40, 50, "Ya", edge_green)
    create_edge(root, 207, 50, 60, "", edge_std)
    create_edge(root, 208, 60, 70, "", edge_std)
    create_edge(root, 209, 70, 80, "", edge_std)
    create_edge(root, 210, 80, 85, "Ya", edge_red)
    create_edge(root, 211, 85, 70, "", edge_red, [[ox + 80, oy + 709], [ox + 80, oy + 626]])
    create_edge(root, 212, 80, 90, "Tidak", edge_green)
    create_edge(root, 213, 90, 100, "", edge_std)
    create_edge(root, 214, 100, 70, "Belum", edge_std, [[ox + 640, oy + 874], [ox + 640, oy + 626]])
    create_edge(root, 215, 100, 110, "Ya", edge_green)
    create_edge(root, 216, 110, 120, "", edge_std)
    create_edge(root, 217, 120, 125, "Ya", edge_red, [[ox + 200, oy + 1054]])
    create_edge(root, 218, 120, 126, "Tidak", edge_green)
    create_edge(root, 219, 125, 130, "", edge_std, [[ox + 200, oy + 1219]])
    create_edge(root, 220, 126, 130, "", edge_std)
    create_edge(root, 221, 130, 135, "Ya (Manual)", edge_red)
    create_edge(root, 222, 135, 170, "", edge_red, [[ox + 785, oy + 1565]])
    create_edge(root, 223, 130, 140, "Tidak (Auto)", edge_green)
    create_edge(root, 224, 140, 145, "Ya", edge_green, [[ox + 195, oy + 1314]])
    create_edge(root, 225, 145, 170, "", edge_green, [[ox + 195, oy + 1565]])
    create_edge(root, 226, 140, 150, "Tidak", edge_std)
    create_edge(root, 227, 150, 155, "Ya", edge_red)
    create_edge(root, 228, 155, 170, "", edge_red, [[ox + 785, oy + 1565]])
    create_edge(root, 229, 150, 160, "Tidak", edge_std)
    create_edge(root, 230, 160, 170, "", edge_std)
    create_edge(root, 231, 170, 180, "", edge_blue)
    # Loopback via channel X = ox + 45
    create_edge(root, 232, 180, 70, "Ulangi Siklus Pengawasan", edge_purple, 
                [[ox + 340, oy + 1646], [ox + 45, oy + 1646], [ox + 45, oy + 626], [ox + 350, oy + 626]])

    return model

def build_web_flowchart_model(offset_x=0, offset_y=0):
    model = ET.Element('mxGraphModel', dx='1400', dy='1200', grid='1', gridSize='10', guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1', pageScale='1', pageWidth='1100', pageHeight='1400')
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')

    ox = offset_x
    oy = offset_y

    # Title Banner
    create_node(root, 2000, 
        "FLOWCHART 2: ALUR KERJA SISTEM WEB DASHBOARD (PURRFLOW)\n"
        "Komunikasi Real-Time MQTT HiveMQ, Proxy REST API, Riwayat Analitik & Sinkronisasi MySQL XAMPP", 
        ox + 50, oy + 25, 800, 55, s_title)

    # Center top nodes
    create_node(root, 301, "Pengguna Membuka Web Dashboard (localhost:3000)", ox + 280, oy + 105, 340, 45, s_start)
    create_node(root, 302, "Inisialisasi State React:\n- Tab Aktif (Dashboard / Riwayat / Sistem)\n- Telemetri Default Awal (85% ~ 7.9L, Aman)\n- Timer Polling Sinkronisasi Database", ox + 260, oy + 175, 380, 65, s_proc)

    # Dual Lanes:
    # Left Lane (MQTT): X = ox + 80, width = 320
    # Right Lane (Database): X = ox + 500, width = 340

    # Lane 1 (MQTT)
    create_node(root, 303, "Jalur 1: Real-time MQTT\nKoneksi ke Broker HiveMQ via WebSocket (Port 8884/8000)", ox + 70, oy + 270, 340, 55, s_proc_blue)
    create_node(root, 304, "Subscribe ke Topik Telemetri:\ncx/petwater/telemetry", ox + 110, oy + 355, 260, 45, s_proc_blue)
    create_node(root, 305, "Pesan Telemetri Masuk\ndari ESP32?", ox + 130, oy + 430, 220, 68, s_dec)
    create_node(root, 306, "Parse JSON Telemetri:\nUpdate Visual Ring 9,3 Liter & Bar Air Mangkuk", ox + 80, oy + 530, 320, 55, s_succ)
    create_node(root, 307, "Auto-Forward Telemetri (POST /api/telemetry)\n-> Disimpan ke Tabel telemetry_logs MySQL XAMPP", ox + 80, oy + 615, 320, 55, s_proc)

    # Lane 2 (Database)
    create_node(root, 308, "Jalur 2: Database REST API\nPanggil Endpoint: GET /api/water-logs", ox + 500, oy + 270, 340, 55, s_proc)
    create_node(root, 309, "MySQL XAMPP Aktif\n& Berisi Data?", ox + 550, oy + 355, 240, 68, s_dec)
    create_node(root, 310, "Ambil Data Asli dari MySQL XAMPP:\n- Tabel water_logs (Log Minum)\n- Tabel telemetry_logs (Sensor Terakhir)", ox + 430, oy + 460, 260, 55, s_succ)
    create_node(root, 311, "Gunakan Fallback Data Realistis 7 Hari\n(Sesuai seed_data_dummy.sql)", ox + 710, oy + 460, 250, 55, s_warn)
    create_node(root, 312, "Render Grafik Bar Konsumsi Mingguan &\nTabel Riwayat Minum Kucing", ox + 520, oy + 545, 300, 55, s_succ)
    create_node(root, 313, "Timer Polling Berkala (Tiap 4 Detik)\nSinkronisasi Ulang Database", ox + 540, oy + 630, 260, 45, s_proc)

    # User Actions (Bottom Row)
    create_node(root, 314, "Aksi Pengguna: Saklar Pompa Manual (ON / OFF)", ox + 80, oy + 730, 320, 45, s_warn)
    create_node(root, 315, "Publish MQTT: cx/petwater/control/pump1\n-> ESP32 Mengubah Status Relay GPIO 27", ox + 70, oy + 805, 340, 55, s_succ)

    create_node(root, 316, "Aksi Pengguna: Tombol 'Catat Minum' / 'Ekspor CSV'", ox + 510, oy + 730, 320, 45, s_warn)
    create_node(root, 317, "Kirim POST /api/water-logs ke MySQL XAMPP\natau Unduh Berkas CSV Riwayat Minum", ox + 490, oy + 805, 360, 55, s_succ)

    # Edges
    create_edge(root, 401, 301, 302, "", edge_std)
    create_edge(root, 402, 302, 303, "", edge_blue, [[ox + 450, oy + 250], [ox + 240, oy + 250]])
    create_edge(root, 403, 302, 308, "", edge_std, [[ox + 450, oy + 250], [ox + 670, oy + 250]])
    create_edge(root, 404, 303, 304, "", edge_blue)
    create_edge(root, 405, 304, 305, "", edge_blue)
    create_edge(root, 406, 305, 306, "Ya", edge_green)
    create_edge(root, 407, 306, 307, "", edge_std)
    create_edge(root, 408, 307, 305, "Siaga Pesan", edge_blue, [[ox + 50, oy + 642], [ox + 50, oy + 464]])
    create_edge(root, 409, 308, 309, "", edge_std)
    create_edge(root, 410, 309, 310, "Ya", edge_green, [[ox + 560, oy + 430]])
    create_edge(root, 411, 309, 311, "Belum / Offline", edge_red, [[ox + 780, oy + 430]])
    create_edge(root, 412, 310, 312, "", edge_std, [[ox + 560, oy + 530], [ox + 670, oy + 530]])
    create_edge(root, 413, 311, 312, "", edge_std, [[ox + 835, oy + 530], [ox + 670, oy + 530]])
    create_edge(root, 414, 312, 313, "", edge_std)
    create_edge(root, 415, 313, 308, "Auto-refresh", edge_std, [[ox + 890, oy + 652], [ox + 890, oy + 297]])
    create_edge(root, 416, 314, 315, "", edge_std)
    create_edge(root, 417, 316, 317, "", edge_std)

    return model

def build_side_by_side_model():
    model = ET.Element('mxGraphModel', dx='2000', dy='1400', grid='1', gridSize='10', guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1', pageScale='1', pageWidth='2000', pageHeight='2000')
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')

    # Super Title Banner
    create_node(root, 9999, 
        "DIAGRAM ALIR LENGKAP SISTEM PURRFLOW - SMART PET WATER DISPENSER\n"
        "Perbandingan Berdampingan: Alur Firmware ESP32 (Kiri) vs Alur Sistem Web Dashboard & Database MySQL (Kanan)", 
        100, 20, 1780, 60, s_title)

    # We append elements of ESP32 at offset_x = 40, offset_y = 80
    # and Web Dashboard at offset_x = 980, offset_y = 80
    esp_m = build_esp32_flowchart_model(offset_x=40, offset_y=80)
    for elem in esp_m.find('root'):
        if elem.attrib.get('id') not in ('0', '1'):
            root.append(elem)

    web_m = build_web_flowchart_model(offset_x=980, offset_y=80)
    for elem in web_m.find('root'):
        if elem.attrib.get('id') not in ('0', '1'):
            # Re-map ID with prefix 'w_'
            elem.attrib['id'] = 'w_' + elem.attrib['id']
            if 'source' in elem.attrib:
                elem.attrib['source'] = 'w_' + elem.attrib['source']
            if 'target' in elem.attrib:
                elem.attrib['target'] = 'w_' + elem.attrib['target']
            root.append(elem)

    return model

def main():
    target_dir = r"web_SmartPetWaterDispenser/diagrams_drawio"
    os.makedirs(target_dir, exist_ok=True)

    # Master File: PurrFlow_Diagram_Flowchart.drawio (1 file dengan tab terpisah dan tab berdampingan!)
    master = ET.Element('mxfile', host='app.diagrams.net', version='21.6.8')
    
    # Tab 1: Flowchart ESP32
    d1 = ET.SubElement(master, 'diagram', id='esp32_page', name='Flowchart ESP32')
    d1.append(build_esp32_flowchart_model())

    # Tab 2: Flowchart Web Dashboard
    d2 = ET.SubElement(master, 'diagram', id='web_page', name='Flowchart Web Dashboard')
    d2.append(build_web_flowchart_model())

    # Tab 3: Berdampingan (Side-by-Side 1 Lembar Luas)
    d3 = ET.SubElement(master, 'diagram', id='side_page', name='Flowchart Berdampingan (1 Lembar)')
    d3.append(build_side_by_side_model())

    tree = ET.ElementTree(master)
    master_path = os.path.join(target_dir, "PurrFlow_Diagram_Flowchart.drawio")
    tree.write(master_path, encoding='utf-8', xml_declaration=True)

    # Also overwrite PurrFlow_Semua_Diagram.drawio with this clean version
    semua_path = os.path.join(target_dir, "PurrFlow_Semua_Diagram.drawio")
    tree.write(semua_path, encoding='utf-8', xml_declaration=True)

    print("Master Draw.io file created successfully at:", master_path)

if __name__ == '__main__':
    main()
