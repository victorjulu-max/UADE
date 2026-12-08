/* data uji */
var UADE_SAMPLE = {
  // contoh wajib C.7 butir 1
  C7: [
    ["subjudul", "Geometri"],
    ["paragraf", "Pengantar"],
    ["paragraf", "Pengertian segitiga", {"dokumen": false}],
    ["paragraf", "Jenis segitiga"],
    ["subjudul", "Segitiga Sama Sisi"],
    ["paragraf", "Penjelasan"]
  ],
  BENAR: [
    ["judul", "Contoh"],
    ["paragraf", "Teks dengan **tebal** dan $x^2$."],
    ["slide-baru", "Satu"],
    ["subjudul", "Bagian"],
    ["daftar", ["a", "b"]],
    ["tabel", {"kolom": ["K1", "K2"], "baris": [["1", "2"]]}],
    ["gambar", {"src": "assets/images/x.webp", "alt": "contoh"}],
    ["video", "https://youtu.be/ABCDEFGHIJK"],
    ["rumus", "x^2"],
    ["tautan", {"url": "https://example.com", "teks": "Contoh"}],
    ["pemisah"]
  ],
  SALAH: [
    ["paragraf", "ok"],
    ["grafik", "x"],
    ["tabel", {"kolom": ["A", "B"], "baris": [["1"]]}],
    ["video", "pendek"],
    ["gambar", "assets/images/x.webp"],
    ["paragraf", "[x](javascript:alert(1))"]
  ]
};
