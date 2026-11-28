import os
import xml.etree.ElementTree as ET

def create_edge(root, edge_id, source_id, target_id, label="", style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=#4a5568;strokeWidth=2;"):
    edge = ET.SubElement(root, 'mxCell', id=str(edge_id), value=label, style=style, edge='1', parent='1', source=str(source_id), target=str(target_id))
    ET.SubElement(edge, 'mxGeometry', relative='1', attrib={'as': 'geometry'})
    return edge

def create_node(root, node_id, value, x, y, width, height, style):
    node = ET.SubElement(root, 'mxCell', id=str(node_id), value=value, style=style, vertex='1', parent='1')
    ET.SubElement(node, 'mxGeometry', x=str(x), y=str(y), width=str(width), height=str(height), attrib={'as': 'geometry'})
    return node

def build_esp32_model():
    model = ET.Element('mxGraphModel', dx='1200', dy='1000', grid='1', gridSize='10', guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1', pageScale='1', pageWidth='900', pageHeight='1800')
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')

    # Styles
    s_start = "ellipse;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontStyle=1;fontSize=13;fontColor=#274e13;"
    s_proc = "rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=12;fontColor=#1c3d5a;shadow=1;"
    s_dec = "rhombus;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontStyle=1;fontSize=12;fontColor=#7f6000;"
    s_warn = "rounded=1;whiteSpace=wrap;html=1;fillColor=#f8cecc;strokeColor=#b85450;fontSize=12;fontColor=#660000;"
    s_succ = "rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=12;fontColor=#274e13;"
    s_loop = "ellipse;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;fontStyle=1;fontSize=12;fontColor=#351c75;"

    # Nodes
    create_node(root, 101, "Mulai (Power ON ESP32)", 310, 30, 240, 50, s_start)
    create_node(root, 102, "Inisialisasi Serial (115200), GPIO 27 Relay (Active-LOW HIGH), LED & Buzzer", 250, 110, 360, 60, s_proc)
    create_node(root, 103, "Koneksi ke Jaringan WiFi (SSID / Password)", 290, 200, 280, 50, s_proc)
    create_node(root, 104, "WiFi Terhubung?", 340, 280, 180, 80, s_dec)
    create_node(root, 105, "Tunggu 500ms & Coba Ulang", 100, 295, 170, 50, s_warn)
    create_node(root, 106, "Nyalakan LED Hijau (GPIO 22 - Online)", 290, 390, 280, 50, s_succ)
    create_node(root, 107, "Koneksi ke Broker HiveMQ (Port 1883) & Subscribe Topik Kontrol", 260, 470, 340, 60, s_proc)
    create_node(root, 108, "Masuk Loop Utama (loop)", 330, 560, 200, 50, s_loop)
    create_node(root, 109, "Koneksi Terputus?", 340, 640, 180, 80, s_dec)
    create_node(root, 110, "Hubungkan Ulang WiFi / MQTT", 100, 655, 170, 50, s_warn)
    create_node(root, 111, "client.loop() (Cek Perintah MQTT Masuk)", 290, 750, 280, 50, s_proc)
    create_node(root, 112, "Interval 3 Detik Terpenuhi?", 330, 830, 200, 80, s_dec)
    create_node(root, 113, "Baca Sensor Ultrasonik SRF05 (Wadah 9.3L)\n& Sensor Water Level Merah (Mangkuk)", 260, 940, 340, 60, s_proc)
    create_node(root, 114, "Volume Wadah <= 20%?", 340, 1030, 180, 80, s_dec)
    create_node(root, 115, "Nyalakan LED Merah (GPIO 23)\nPeringatan Air Kritis", 120, 1130, 200, 50, s_warn)
    create_node(root, 116, "Matikan LED Merah", 420, 1130, 180, 50, s_proc)
    create_node(root, 117, "Status Saklar Manual Web Aktif?", 320, 1210, 220, 80, s_dec)
    create_node(root, 118, "Lewati Logika Otomatis\n(Ikuti Saklar Pengguna)", 620, 1225, 200, 50, s_warn)
    create_node(root, 119, "Air Mangkuk <= 30% DAN Cadangan > 5%?", 300, 1320, 260, 80, s_dec)
    create_node(root, 120, "Nyalakan Pompa Refill\n(Relay GPIO 27 = LOW)", 120, 1420, 200, 50, s_succ)
    create_node(root, 121, "Air Mangkuk >= 85% ATAU Cadangan <= 5%?", 370, 1420, 260, 80, s_dec)
    create_node(root, 122, "Matikan Pompa Refill\n(Relay GPIO 27 = HIGH)", 660, 1435, 190, 50, s_warn)
    create_node(root, 123, "Bungkus Data JSON (volume_jerigen, volume_ml, persen_mangkuk, pompa1)\n& Publish ke Topik: cx/petwater/telemetry", 230, 1540, 400, 60, s_succ)

    # Edges
    create_edge(root, 201, 101, 102)
    create_edge(root, 202, 102, 103)
    create_edge(root, 203, 103, 104)
    create_edge(root, 204, 104, 105, "Tidak")
    create_edge(root, 205, 105, 103)
    create_edge(root, 206, 104, 106, "Ya")
    create_edge(root, 207, 106, 107)
    create_edge(root, 208, 107, 108)
    create_edge(root, 209, 108, 109)
    create_edge(root, 210, 109, 110, "Ya")
    create_edge(root, 211, 110, 108)
    create_edge(root, 212, 109, 111, "Tidak")
    create_edge(root, 213, 111, 112)
    create_edge(root, 214, 112, 108, "Belum", "edgeStyle=orthogonalEdgeStyle;curved=1;entryX=1;entryY=0.5;exitX=1;exitY=0.5;strokeColor=#999999;")
    create_edge(root, 215, 112, 113, "Ya")
    create_edge(root, 216, 113, 114)
    create_edge(root, 217, 114, 115, "Ya")
    create_edge(root, 218, 114, 116, "Tidak")
    create_edge(root, 219, 115, 117)
    create_edge(root, 220, 116, 117)
    create_edge(root, 221, 117, 118, "Ya (Override)")
    create_edge(root, 222, 117, 119, "Tidak (Auto)")
    create_edge(root, 223, 119, 120, "Ya")
    create_edge(root, 224, 119, 121, "Tidak")
    create_edge(root, 225, 121, 122, "Ya")
    create_edge(root, 226, 120, 123)
    create_edge(root, 227, 121, 123, "Tidak (Tetap)")
    create_edge(root, 228, 122, 123)
    create_edge(root, 229, 118, 123)
    create_edge(root, 230, 123, 108, "Kembali ke Loop", "edgeStyle=orthogonalEdgeStyle;curved=1;entryX=0;entryY=0.5;exitX=0;exitY=0.5;strokeColor=#9673a6;strokeWidth=2;")

    return model

def build_web_model():
    model = ET.Element('mxGraphModel', dx='1200', dy='1000', grid='1', gridSize='10', guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1', pageScale='1', pageWidth='1100', pageHeight='1200')
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')

    s_start = "ellipse;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontStyle=1;fontSize=13;fontColor=#274e13;"
    s_proc = "rounded=1;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontSize=12;fontColor=#1c3d5a;shadow=1;"
    s_dec = "rhombus;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontStyle=1;fontSize=12;fontColor=#7f6000;"
    s_succ = "rounded=1;whiteSpace=wrap;html=1;fillColor=#d5e8d4;strokeColor=#82b366;fontSize=12;fontColor=#274e13;"
    s_warn = "rounded=1;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;fontSize=12;fontColor=#7f6000;"

    # Nodes
    create_node(root, 301, "Pengguna Membuka Web Dashboard (localhost:3000)", 370, 30, 340, 50, s_start)
    create_node(root, 302, "Inisialisasi State React (Tab, Telemetri Awal, Riwayat, Polling Timer)", 350, 110, 380, 50, s_proc)
    
    # Jalur 1: MQTT
    create_node(root, 303, "Jalur 1: Real-time MQTT\nKoneksi ke Broker HiveMQ via WebSocket (Port 8884/8000)", 120, 200, 340, 60, s_proc)
    create_node(root, 304, "Subscribe Topik: cx/petwater/telemetry", 160, 290, 260, 50, s_proc)
    create_node(root, 305, "Data Telemetri Masuk dari ESP32?", 180, 370, 220, 80, s_dec)
    create_node(root, 306, "Parse JSON & Perbarui Visual UI Dashboard\n(Ring 9.3L & Bar Air Mangkuk)", 130, 480, 320, 60, s_succ)
    create_node(root, 307, "Auto-Forward Telemetri (POST /api/telemetry)\n-> Simpan ke MySQL XAMPP", 130, 570, 320, 60, s_proc)

    # Jalur 2: Database MySQL XAMPP
    create_node(root, 308, "Jalur 2: Database REST API\nPanggil GET /api/water-logs", 620, 200, 320, 60, s_proc)
    create_node(root, 309, "MySQL XAMPP Aktif & Berisi Data?", 660, 290, 240, 80, s_dec)
    create_node(root, 310, "Tampilkan Data Asli dari MySQL XAMPP\n(Tabel water_logs & telemetry_logs)", 540, 400, 270, 60, s_succ)
    create_node(root, 311, "Gunakan Fallback Data Realistis 7 Hari\n(Sesuai seed_data_dummy.sql)", 830, 400, 250, 60, s_warn)
    create_node(root, 312, "Render Grafik Konsumsi Mingguan &\nTabel Log Riwayat Minum Kucing", 660, 490, 280, 60, s_succ)
    create_node(root, 313, "Timer Polling Berkala (Tiap 4 Detik)\nSinkronisasi Ulang Database", 670, 580, 260, 50, s_proc)

    # User Actions Bar
    create_node(root, 314, "Aksi Pengguna: Saklar Pompa Manual (ON / OFF)", 200, 710, 300, 50, s_warn)
    create_node(root, 315, "Publish MQTT Topik: cx/petwater/control/pump1\n-> ESP32 Mengubah Status Relay GPIO 27", 180, 790, 340, 60, s_succ)
    create_node(root, 316, "Aksi Pengguna: Tombol 'Catat Minum' / 'Ekspor CSV'", 620, 710, 330, 50, s_warn)
    create_node(root, 317, "Kirim POST /api/water-logs ke MySQL / Unduh File CSV Riwayat", 600, 790, 370, 60, s_succ)

    # Edges
    create_edge(root, 401, 301, 302)
    create_edge(root, 402, 302, 303)
    create_edge(root, 403, 302, 308)
    create_edge(root, 404, 303, 304)
    create_edge(root, 405, 304, 305)
    create_edge(root, 406, 305, 306, "Ya")
    create_edge(root, 407, 306, 307)
    create_edge(root, 408, 307, 305, "Listen", "edgeStyle=orthogonalEdgeStyle;curved=1;entryX=0;entryY=0.5;exitX=0;exitY=0.5;strokeColor=#6c8ebf;")
    create_edge(root, 409, 308, 309)
    create_edge(root, 410, 309, 310, "Ya")
    create_edge(root, 411, 309, 311, "Belum / Offline")
    create_edge(root, 412, 310, 312)
    create_edge(root, 413, 311, 312)
    create_edge(root, 414, 312, 313)
    create_edge(root, 415, 313, 308, "Auto-refresh", "edgeStyle=orthogonalEdgeStyle;curved=1;entryX=1;entryY=0.5;exitX=1;exitY=0.5;strokeColor=#6c8ebf;")
    create_edge(root, 416, 314, 315)
    create_edge(root, 417, 316, 317)

    return model

def build_dfd_model():
    model = ET.Element('mxGraphModel', dx='1200', dy='1000', grid='1', gridSize='10', guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1', pageScale='1', pageWidth='1100', pageHeight='850')
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')

    s_entity = "rounded=0;whiteSpace=wrap;html=1;fillColor=#e1d5e7;strokeColor=#9673a6;fontStyle=1;fontSize=12;fontColor=#351c75;"
    s_proc = "ellipse;whiteSpace=wrap;html=1;fillColor=#dae8fc;strokeColor=#6c8ebf;fontStyle=1;fontSize=12;fontColor=#1c3d5a;"
    s_store = "shape=partialRectangle;whiteSpace=wrap;html=1;left=0;right=0;fillColor=#fff2cc;strokeColor=#d6b656;fontStyle=1;fontSize=12;fontColor=#7f6000;"

    # Entities
    create_node(root, 501, "Sensor Hardware\n- Ultrasonik SRF05 (9.3L)\n- Water Level Merah (Mangkuk)", 40, 100, 220, 90, s_entity)
    create_node(root, 502, "Aktuator Fisik\n- Relay Pompa Refill (GPIO 27)\n- Buzzer Alarm (GPIO 14)", 40, 340, 220, 90, s_entity)
    create_node(root, 503, "Pengguna / Pemilik Kucing\n(Web Browser Client)", 820, 100, 220, 90, s_entity)

    # Processes
    create_node(root, 504, "1.0 Akuisisi & Otomasi\n(ESP32 Firmware)", 360, 220, 180, 100, s_proc)
    create_node(root, 505, "2.0 Broker Pesan IoT\n(HiveMQ MQTT Cloud)", 620, 220, 170, 100, s_proc)
    create_node(root, 506, "3.0 Web Dashboard\n(Next.js React Client)", 820, 340, 190, 100, s_proc)
    create_node(root, 507, "4.0 REST API Service\n(PHP purrflow_api)", 580, 480, 180, 90, s_proc)

    # Data Store
    create_node(root, 508, "D1: water_logs (Riwayat Minum Kucing)", 220, 500, 260, 40, s_store)
    create_node(root, 509, "D2: telemetry_logs (Riwayat Sensor & Pompa)", 220, 560, 260, 40, s_store)

    # Edges
    create_edge(root, 601, 501, 504, "Sinyal Pulsa & ADC")
    create_edge(root, 602, 504, 502, "Active-LOW / Beep")
    create_edge(root, 603, 504, 505, "Publish Telemetri\n(MQTT: 1883)")
    create_edge(root, 604, 505, 504, "Kontrol Pompa\n(Subscribe)")
    create_edge(root, 605, 505, 506, "Telemetri Live\n(WSS: 8884/8000)")
    create_edge(root, 606, 506, 505, "Perintah Saklar\n(Publish)")
    create_edge(root, 607, 503, 506, "Interaksi UI /\nKontrol Manual")
    create_edge(root, 608, 506, 503, "Visualisasi Dashboard\n& Grafik Mingguan")
    create_edge(root, 609, 506, 507, "HTTP GET / POST\n(/api/water-logs)")
    create_edge(root, 610, 507, 508, "INSERT / SELECT")
    create_edge(root, 611, 507, 509, "INSERT Telemetri")

    return model

def main():
    target_dir = r"web_SmartPetWaterDispenser/diagrams_drawio"
    os.makedirs(target_dir, exist_ok=True)

    # 1. Flowchart ESP32
    f_esp = ET.Element('mxfile', host='app.diagrams.net', version='21.0.0')
    d1 = ET.SubElement(f_esp, 'diagram', id='esp32', name='Flowchart ESP32')
    d1.append(build_esp32_model())
    tree1 = ET.ElementTree(f_esp)
    p1 = os.path.join(target_dir, "Flowchart_ESP32.drawio")
    tree1.write(p1, encoding='utf-8', xml_declaration=True)

    # 2. Flowchart Web
    f_web = ET.Element('mxfile', host='app.diagrams.net', version='21.0.0')
    d2 = ET.SubElement(f_web, 'diagram', id='web', name='Flowchart Web Dashboard')
    d2.append(build_web_model())
    tree2 = ET.ElementTree(f_web)
    p2 = os.path.join(target_dir, "Flowchart_Web.drawio")
    tree2.write(p2, encoding='utf-8', xml_declaration=True)

    # 3. DFD Konektivitas
    f_dfd = ET.Element('mxfile', host='app.diagrams.net', version='21.0.0')
    d3 = ET.SubElement(f_dfd, 'diagram', id='dfd', name='DFD Konektivitas')
    d3.append(build_dfd_model())
    tree3 = ET.ElementTree(f_dfd)
    p3 = os.path.join(target_dir, "DFD_Konektivitas.drawio")
    tree3.write(p3, encoding='utf-8', xml_declaration=True)

    # 4. Multi-Page file (All 3 in 1 file!)
    f_all = ET.Element('mxfile', host='app.diagrams.net', version='21.0.0')
    da1 = ET.SubElement(f_all, 'diagram', id='page1', name='1. Flowchart ESP32')
    da1.append(build_esp32_model())
    da2 = ET.SubElement(f_all, 'diagram', id='page2', name='2. Flowchart Web')
    da2.append(build_web_model())
    da3 = ET.SubElement(f_all, 'diagram', id='page3', name='3. DFD Konektivitas')
    da3.append(build_dfd_model())
    tree_all = ET.ElementTree(f_all)
    p_all = os.path.join(target_dir, "PurrFlow_Semua_Diagram.drawio")
    tree_all.write(p_all, encoding='utf-8', xml_declaration=True)

    print("Drawio files generated successfully!")

if __name__ == '__main__':
    main()
