import { WaterLog, DailyWaterStat, TelemetryData } from "@/types/iot";

/**
 * Menghasilkan statistik 7 hari konsumsi air kucing secara dinamis sesuai tanggal hari ini
 */
export function generateSeedDailyStats(): DailyWaterStat[] {
  const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  // Konsumsi dari 6 hari lalu sampai hari ini (ml)
  const volumes = [155, 115, 160, 100, 160, 155, 130];
  const stats: DailyWaterStat[] = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayName = dayNames[d.getDay()];
    const dateStr = `${d.getDate()}/${d.getMonth() + 1}`;
    stats.push({
      hari: dayName,
      tanggal: dateStr,
      konsumsi_ml: volumes[6 - i],
    });
  }

  return stats;
}

/**
 * Menghasilkan 10 log minum terakhir realistis dengan timestamp dinamis
 */
export function generateSeedWaterLogs(): WaterLog[] {
  const now = new Date();

  const makeIso = (daysAgo: number, hoursAgo: number, minsAgo: number) => {
    const d = new Date(now.getTime() - (daysAgo * 86400000 + hoursAgo * 3600000 + minsAgo * 60000));
    return d.toISOString();
  };

  return [
    {
      id: 1,
      waktu: makeIso(0, 0, 25),
      konsumsi_ml: 45,
      keterangan: "Kucing Minum - Sesi Siang",
      cat_status: "Selesai Minum",
    },
    {
      id: 2,
      waktu: makeIso(0, 3, 10),
      konsumsi_ml: 35,
      keterangan: "Kucing Minum - Sesi Pagi",
      cat_status: "Selesai Minum",
    },
    {
      id: 3,
      waktu: makeIso(0, 6, 45),
      konsumsi_ml: 50,
      keterangan: "Kucing Minum - Subuh",
      cat_status: "Selesai Minum",
    },
    {
      id: 4,
      waktu: makeIso(1, 2, 15),
      konsumsi_ml: 60,
      keterangan: "Kucing Minum - Sesi Malam",
      cat_status: "Selesai Minum",
    },
    {
      id: 5,
      waktu: makeIso(1, 8, 30),
      konsumsi_ml: 40,
      keterangan: "Kucing Minum - Sesi Siang",
      cat_status: "Selesai Minum",
    },
    {
      id: 6,
      waktu: makeIso(1, 15, 5),
      konsumsi_ml: 55,
      keterangan: "Kucing Minum - Sesi Pagi",
      cat_status: "Selesai Minum",
    },
    {
      id: 7,
      waktu: makeIso(2, 3, 20),
      konsumsi_ml: 65,
      keterangan: "Kucing Minum - Sesi Malam",
      cat_status: "Selesai Minum",
    },
    {
      id: 8,
      waktu: makeIso(2, 10, 0),
      konsumsi_ml: 50,
      keterangan: "Kucing Minum - Sesi Siang",
      cat_status: "Selesai Minum",
    },
    {
      id: 9,
      waktu: makeIso(2, 16, 40),
      konsumsi_ml: 45,
      keterangan: "Kucing Minum - Sesi Pagi",
      cat_status: "Selesai Minum",
    },
    {
      id: 10,
      waktu: makeIso(3, 4, 15),
      konsumsi_ml: 55,
      keterangan: "Kucing Minum - Sesi Sore",
      cat_status: "Selesai Minum",
    },
  ];
}

let currentSeedTelemetry: TelemetryData = {
  volume_jerigen: 0,
  volume_ml: 0,
  persen_mangkuk: 0,
  mangkuk_ml: 0,
  status_mangkuk: "MENUNGGU",
  pompa1_status: "OFF",
  last_updated: undefined,
};

/**
 * Telemetri dummy awal untuk tampilan dashboard saat hardware / database baru pertama dibuka
 */
export function getSeedTelemetry(): TelemetryData {
  return { ...currentSeedTelemetry };
}

/**
 * Memperbarui nilai telemetri di memori (agar konsisten tersimpan di dashboard saat disimulasikan)
 */
export function updateSeedTelemetry(partial: Partial<TelemetryData>): TelemetryData {
  currentSeedTelemetry = {
    ...currentSeedTelemetry,
    ...partial,
    last_updated: new Date().toLocaleTimeString("id-ID"),
  };
  return { ...currentSeedTelemetry };
}
