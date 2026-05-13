// ============================================
// DATA MODEL - BAHAN, PRESET, REKOMENDASI
// ============================================

// Daftar bahan baku AB Mix
const BAHAN = [
  { id: 0, nama: "Kalium Klorida (KCl)", n: 0, p: 0, k: 60, s: 0, mg: 0, ca: 0, bagian: "A", deskripsi: "KCl - sumber K" },
  { id: 1, nama: "Kalium Sulfat (K₂SO₄)", n: 0, p: 0, k: 52, s: 18, mg: 0, ca: 0, bagian: "A", deskripsi: "K₂SO₄ - K & S" },
  { id: 2, nama: "Mono Kalium Fosfat (MKP)", n: 0, p: 52, k: 34, s: 0, mg: 0, ca: 0, bagian: "A", deskripsi: "MKP - P & K" },
  { id: 3, nama: "Magnesium Sulfat (MgSO₄)", n: 0, p: 0, k: 0, s: 13, mg: 16, ca: 0, bagian: "A", deskripsi: "MgSO₄ - Mg & S" },
  { id: 4, nama: "Mono Amonium Fosfat (MAP)", n: 12, p: 61, k: 0, s: 0, mg: 0, ca: 0, bagian: "A", deskripsi: "MAP - N & P" },
  { id: 5, nama: "Kalsium Nitrat (Ca(NO₃)₂)", n: 15.5, p: 0, k: 0, s: 0, mg: 0, ca: 26, bagian: "B", deskripsi: "CaNO₃ - Ca & N" },
  { id: 6, nama: "Kalium Nitrat (KNO₃)", n: 13, p: 0, k: 46, s: 0, mg: 0, ca: 0, bagian: "B", deskripsi: "KNO₃ - N & K" }
];

// Rekomendasi PPM & EC per fase
const REKOMENDASI_FASE = {
  semai: { n: [40, 80], p: [20, 40], k: [40, 60], ec: [0.4, 0.8], label: "🌱 Semai", icon: "🌱", urutan: 1 },
  vegetatif_akar: { n: [80, 120], p: [40, 60], k: [80, 100], ec: [0.8, 1.2], label: "🌿 Vegetatif Akar", icon: "🌿", urutan: 2 },
  vegetatif_batang_daun: { n: [120, 200], p: [30, 50], k: [150, 200], ec: [1.2, 1.8], label: "🍃 Vegetatif Daun", icon: "🍃", urutan: 3 },
  generatif_bunga: { n: [80, 140], p: [80, 120], k: [200, 250], ec: [1.8, 2.2], label: "🌸 Generatif Bunga", icon: "🌸", urutan: 4 },
  generatif_pembentukan_buah: { n: [60, 120], p: [70, 100], k: [250, 350], ec: [2.0, 2.5], label: "🍅 Pembentukan Buah", icon: "🍅", urutan: 5 },
  generatif_pembesaran_buah: { n: [40, 80], p: [40, 60], k: [300, 400], ec: [2.2, 2.8], label: "🍉 Pembesaran Buah", icon: "🍉", urutan: 6 },
  generatif_rasa_buah: { n: [20, 50], p: [30, 50], k: [350, 500], ec: [2.0, 2.5], label: "🍯 Rasa / Panen", icon: "🍯", urutan: 7 }
};

// Preset Formula (gram untuk 7 bahan)
const PRESET_BAWAAN = {
  semai: { values: [30, 20, 0, 40, 40, 180, 30], description: "🌱 Fase semai - nutrisi ringan untuk akar awal" },
  vegetatif_akar: { values: [40, 50, 40, 40, 50, 200, 50], description: "🌿 Fokus perkembangan akar & tunas" },
  vegetatif_batang_daun: { values: [120, 30, 100, 40, 70, 200, 100], description: "🍃 Nitrogen tinggi untuk daun & batang" },
  generatif_bunga: { values: [80, 60, 150, 40, 100, 180, 150], description: "🌸 P & K untuk pembungaan optimal" },
  generatif_pembentukan_buah: { values: [60, 70, 180, 40, 100, 180, 160], description: "🍅 Pembentukan buah awal" },
  generatif_pembesaran_buah: { values: [50, 80, 200, 40, 100, 180, 180], description: "🍉 Pembesaran buah & kalium tinggi" },
  generatif_rasa_buah: { values: [40, 60, 220, 40, 100, 180, 200], description: "🍯 Meningkatkan rasa & kualitas panen" },
  
  // Melon specific
  melon_semai: { values: [35, 25, 5, 60, 40, 200, 30], description: "🍈 Melon semai - ringan & aman" },
  melon_vegetatif_akar: { values: [50, 40, 10, 100, 50, 250, 50], description: "🍈 Melon - penguatan akar" },
  melon_vegetatif_batang_daun: { values: [120, 40, 60, 100, 60, 250, 90], description: "🍈 Melon - daun lebat & batang kuat" },
  melon_generatif_bunga: { values: [85, 60, 80, 100, 80, 250, 140], description: "🍈 Melon - pembungaan masif" },
  melon_generatif_pembentukan: { values: [65, 70, 100, 120, 80, 280, 160], description: "🍈 Melon - pembentukan buah" },
  melon_generatif_pembesaran: { values: [55, 80, 100, 150, 70, 300, 180], description: "🍈 Melon - pembesaran maksimal" },
  melon_generatif_manis: { values: [700, 80, 100, 250, 50, 400, 210], description: "🍈 Melon - rasa super manis" },
  
  // Sayuran
  sayuran_semai: { values: [30, 20, 0, 40, 40, 180, 30], description: "🥬 Sayuran semai" },
  sayuran_vegetatif_akar: { values: [40, 50, 30, 40, 50, 200, 50], description: "🥬 Sayuran - akar kuat" },
  sayuran_vegetatif_batang_daun: { values: [140, 0, 130, 40, 80, 150, 130], description: "🥬 Sayuran daun - pertumbuhan cepat" }
};

// Daftar fase untuk dropdown (urut berdasarkan urutan)
const DAFTAR_FASE = Object.keys(REKOMENDASI_FASE).sort((a, b) => 
  REKOMENDASI_FASE[a].urutan - REKOMENDASI_FASE[b].urutan
);