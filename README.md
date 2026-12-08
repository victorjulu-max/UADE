# UADE v1.3

Acuan: Blueprint v1.3 + Lampiran B, C (C.7), D.

# Tahap 1 - Fondasi dan validasi

## Cara memakai
- Buka `pratinjau.html` langsung di browser (tanpa server), tempel Array JSON, klik **Periksa**.
- Buka `tests/test.html` langsung di browser untuk menjalankan semua uji.
- Tidak ada penyimpanan apa pun; tidak ada token; tidak ada backend.

## Berkas
| Berkas | Fungsi |
|---|---|
| app/registry.js | Registry blok + pembantu validasi (teks, tautan, kontrol LaTeX) |
| blocks/*.js | Satu berkas per jenis blok: validasi + normalisasi bentuk ringkas |
| app/validator.js | parseAlamat, parseJson (dengan petunjuk), validateManifest, validateIstilah |
| app/document-model.js | Array JSON -> Document Model: kode lokasi, id, kelompok slide, data Daftar Isi |
| pratinjau.html | Tempel, periksa, lihat galat dan Document Model sebagai teks |
| tests/ | test.html, sample-data.js, expected-model.js, cases.js (kasus uji) |
| data/ | manifest.json, matematika-001.json, istilah.json (contoh) |

## Keputusan teknis Tahap 1
- Skrip klasik (bukan ES module) agar Pratinjau dan tes jalan dari file lokal; modul ES diblokir browser pada file://.
- Field `jenis` pada catatan (info/peringatan) disimpan di model sebagai `jenisCatatan` agar tidak bentrok dengan `jenis` blok.
- Gambar bentuk ringkas: `["gambar", "assets/images/parabola.webp", {"alt": "Grafik parabola"}]` lolos; tanpa `alt` ditolak (Bab 6.4). Bentuk objek `{"src", "alt"}` tetap sah dan menghasilkan model yang sama.
- Kode subjudul melewati huruf `P` (A-O, Q, R, ...); `P` hanya untuk Pembuka. Subjudul ke-16 berkode `Q`; setelah Z menjadi AA.

---
# Tahap 2 - Dokumen dan navigasi

## Cara menjalankan
Aplikasi memuat data lewat `fetch`, sehingga harus dibuka lewat **GitHub Pages atau server statis lokal** (bukan `file://`; halaman akan menampilkan petunjuk bila begitu).
Contoh server lokal tanpa Python: ekstensi "Live Server" di VS Code, atau server statis apa pun yang melayani folder ini.
`pratinjau.html` dan `tests/test.html` tetap bisa dibuka langsung dari file.

## Berkas baru
| Berkas | Fungsi |
|---|---|
| app/config.js | `BASE_URL` (dihitung dari alamat halaman), batas tautan otomatis (`BATAS_TAUTAN`), lama sorotan |
| app/reader.js | Reader: manifest `?t=`, dokumen/istilah `?v=rev`, cache model, resolver alamat |
| app/markdown-inline.js | Parser Markdown inline buatan sendiri (token -> DOM, tanpa innerHTML) |
| app/autolink.js | Tautan otomatis dari Tabel Istilah (terpanjang dulu, kata utuh, -nya/-lah/-kah/-pun) |
| app/refs.js | Dirujuk dari / Dirujuk di; peringatan butir 7 |
| app/router.js | Router hash `#/`, `#/istilah`, `#/id-materi/tampilan/blok` |
| app/main.js, app/dom.js, app/clipboard.js | Cangkang aplikasi, sorotan blok, bantuan DOM, salin teks |
| views/dokumen-view.js, daftar-isi-view.js, istilah-view.js | Tampilan Dokumen, Daftar Isi (perpustakaan + per materi), Daftar Istilah |
| blocks/*.js | Setiap blok kini juga memuat fungsi `dokumen` |
| styles/main.css, content.css | Gaya (terang/gelap, responsif) |
| tests/cases2.js | Uji Tahap 2 |
| data/geometri-001.json | Materi contoh kedua (untuk uji tautan antar materi) |

## Keputusan teknis Tahap 2
- Alamat halaman: `#/id-materi/dokumen/F23`, `#/id-materi/daftar-isi`, `#/istilah`. `istilah` tidak boleh jadi id materi (ditolak validator manifest).
- Blok `{"dokumen": false}` tidak tampil di Dokumen tetapi tetap bernomor; tautan ke blok itu diperlakukan sebagai tujuan tak ditemukan (teks biasa + tanda peringatan).
- (Saat Tahap 2) gambar, video, dan rumus berupa penanda tempat; gambar dan video selesai di Tahap 3, rumus menunggu Tahap 4. `$rumus$` inline tampil sebagai teks mentah.
- "Dirujuk dari/di" dihitung dengan aturan yang sama persis dengan tautan yang tampil (batas satu tautan per istilah per bagian), dan hanya dari blok yang tampil di Dokumen.
- Tombol "Muat ulang data" mengosongkan cache dan memuat ulang manifest (`?t=`) serta berkas ber-`rev` terbaru.

---
# Tahap 3 - Media

## Yang dikerjakan
- Gambar: `alt` wajib, caption (Markdown inline, tanpa tautan otomatis), `lebar` opsional dalam piksel (tidak melebihi layar), `loading="lazy"`, jalur relatif dibentuk dari `BASE_URL`, pesan bila gagal dimuat.
- Video: ID divalidasi (11 karakter), sematan hanya `www.youtube-nocookie.com`, iframe baru dibuat saat tombol ditekan. Sebelum itu tidak ada permintaan ke YouTube. Judul dan tautan `https://youtu.be/ID` selalu tampil (informasi untuk PDF). Tanpa judul dipakai "Video YouTube".
- Materi contoh `matematika-001` memakai gambar dan video final; `rev` dinaikkan menjadi 2.
- Uji: `tests/cases3.js`.

## Belum dikerjakan
- KaTeX (Tahap 4). `print.css` dan gambar mini YouTube (Tahap 6).
- Utang: pengaturan ukuran huruf (Bab 8.2), dikerjakan di Tahap 7 / penyelesaian akhir.
- Pemutaran video dan uji GitHub Pages (Tahap 7) belum diverifikasi di lingkungan pengembang.

## Revisi blueprint (DISETUJUI pemilik, 2026-12-05)
- C.1: "Kode subjudul melewati huruf P (A-O, Q, R, ..., Z, AA). P hanya untuk blok Pembuka."
- Bab 4.2 dan Lampiran A.1: "Gambar bentuk ringkas wajib menulis alt di opsi: [\"gambar\", \"path\", {\"alt\": \"...\"}]. Pada bentuk objek, alt ditulis di dalam objek."

---
# Tahap 4 - Rumus

## Yang dikerjakan
- KaTeX 0.19.1 disimpan di `vendor/katex/` (JS, CSS, font, lisensi); tidak ada CDN.
- Rumus blok dan rumus inline `$...$` (paragraf, daftar, kutipan, catatan, sel tabel, caption, keterangan tabel/gambar/rumus). `\$` tetap tanda dolar biasa.
- Rumus gagal: LaTeX mentah + pesan bernomor blok di bawah blok itu; blok lain tetap tampil.
- LaTeX mentah dapat disalin: tombol "Salin LaTeX" pada rumus blok; menyeleksi dan menyalin rumus yang tampil menghasilkan LaTeX (`copy-tex`).
- Pratinjau ikut memeriksa "rumus dapat diproses"; Document Model tidak berubah.
- Uji: `tests/cases4.js`.

## Batasan
- Judul, subjudul, judul kolom tabel, dan sumber kutipan tetap teks polos (rumus tidak dirender di sana).
- Daftar Isi menampilkan ringkasan sebagai teks mentah.

## Belum dikerjakan
- Isi Slide (Tahap 5). `print.css` dan gambar mini (Tahap 6). Pengaturan ukuran huruf (utang Tahap 7).

## Catatan untuk Tahap 6 (temuan uji cetak, belum diperbaiki)
- Tanpa `print.css`, rumus blok yang lebih lebar dari halaman A4 terpotong di tepi kanan.
- Tombol dan navigasi masih ikut tercetak.
---
# Tahap 5 - Isi Slide

**Status: LULUS (dinyatakan pemilik 2026-12-06 setelah uji ulang di Google Slides + GitHub Pages). Catatan: sempat muncul peringatan Blok 9 "KaTeX tidak termuat" di GitHub Pages; penyebabnya unggahan `vendor/katex/katex.min.js` yang gagal, bukan kode atau data. Setelah diunggah ulang (KaTeX 0.19.1) peringatan hilang.**

## Yang dikerjakan
- Tampilan `#/id-materi/isi-slide`: satu kartu per slide dari penanda `slide-baru`; blok sebelum penanda pertama masuk kartu Pembuka; `{"slide": false}` tidak masuk; `{"dokumen": false}` tetap masuk.
- Tombol **Salin** per kartu dan **Salin semua**: `text/html` + `text/plain` lewat Clipboard API, cadangan `execCommand`.
- Uji: `tests/cases5.js`.

## Aturan salin yang dipakai
| Blok | Disalin |
|---|---|
| judul, subjudul, paragraf, catatan | teks polos tanpa penanda Markdown; rumus inline `$...$` menjadi LaTeX mentah tanpa tanda `$` |
| kutipan | teks, lalu baris sumber bila ada |
| daftar | satu baris per poin, tanpa tanda poin atau nomor |
| tabel | tabel HTML; cadangan teks berpemisah tab |
| rumus | LaTeX mentah |
| gambar | URL lengkap dari `BASE_URL`; harus `.png` atau `.jpg` (Google Slides menolak `.webp`) |
| video | `https://youtu.be/ID` |
| tautan | `teks - url` |
| pemisah | tidak disalin |

- Judul slide ikut disalin sebagai baris pertama kartu (kartu Pembuka tidak).
- Keterangan rumus, keterangan tabel, caption, `alt`, dan judul video tampil di kartu bila ada, tetapi TIDAK ikut disalin (mengikuti Bab 6.7).
- Teks tautan Markdown disalin tanpa alamatnya.

## Cara uji tempel (diisi pemilik)
Buka materi **Persamaan Kuadrat > Isi Slide**, salin, tempel ke kotak teks atau kanvas Google Slides.
URL gambar hanya bisa diuji bila situs dapat diakses publik (misalnya GitHub Pages); alamat localhost tidak dapat diambil Google.

| No | Konten | Langkah | Harapan | Hasil (perangkat, browser, tanggal) |
|---|---|---|---|---|
| 1 | Judul dan paragraf | Slide 1 > Salin, tempel di kotak teks | teks tanpa `**`; rumus inline tanpa `$` | LULUS putaran 1 (kecuali `$` pada rumus inline); uji ulang |
| 2 | Daftar poin | Slide 2 > Salin, tempel di kotak isi | satu poin per baris | LULUS putaran 1 |
| 3 | Tabel | Slide 3 > Salin, tempel di kanvas (tidak di dalam kotak teks) | catat: menjadi tabel atau teks | LULUS putaran 1 |
| 4 | Rumus (LaTeX mentah) | Slide 3 > Salin | `ax^2 + bx + c = 0` utuh | LULUS putaran 1 |
| 5 | URL gambar | salin URL di bawah gambar; Sisipkan > Gambar > Dengan URL | gambar masuk | GAGAL putaran 1 (.webp); uji ulang dengan .png |
| 6 | Tautan video | salin tautan; Sisipkan > Video > tempel URL | video masuk | LULUS putaran 1 |
| 7 | Salin semua | tombol Salin semua | semua kartu tertempel berurutan | uji ulang |

## Perbaikan setelah uji tempel pertama (2026-12-06)
Hasil uji pemilik di Google Slides asli + GitHub Pages: LULUS untuk tabel (menjadi tabel), daftar (baris teks, poin diaktifkan manual), rumus blok, dan tautan video (Insert > Video > By URL, bisa diputar). Perbaikan:
1. Rumus inline disalin tanpa `$` (sebelumnya `adalah $ax^2 + bx + c = 0$`).
2. URL gambar GAGAL karena `.webp`: gambar contoh diganti `assets/images/parabola.png` (berkas `.webp` dihapus); kartu memberi peringatan bila URL gambar `.webp`, `.avif`, atau `.svg`.
3. Judul ganda: subjudul "Pengertian" dan "Bentuk Umum" diberi `{"slide": false}` (BUKAN dihapus, karena menghapusnya menggeser kode lokasi dan merusak alamat `matematika-001#B2` di `istilah.json`, serta menghilangkan judul bagian di Dokumen). Hasil salin sama: judul hanya sekali.
Uji ulang oleh pemilik: rumus inline, URL gambar `.png`, dan judul tidak ganda. Status Tahap 5 tetap BELUM LULUS sampai itu berhasil.

## Perbaikan kecil
- Parser Markdown (sejak Tahap 2): `**tebal *miring***` kini terbaca benar; sebelumnya satu tanda `*` tersisa.

## Syarat yang dibawa ke Tahap 6
- Rumus panjang tidak terpotong di cetak.
- Tombol tidak tercetak.

## Belum dikerjakan
- `print.css`, gambar mini (Tahap 6); pengaturan ukuran huruf (utang Tahap 7).
- Bab VIII menyebut Pratinjau menampilkan hasil dalam tampilan Dokumen dan Isi Slide; Pratinjau masih validasi + Document Model dan belum dijadwalkan di tahap mana pun.


---
# Tahap 6 - PDF (cetak)

Status: **LULUS** (dinyatakan pemilik 7 Des 2026; baris 11 peramban selain Chromium belum diuji).

**Status: kode selesai; uji cetak oleh pemilik belum diisi. Tahap ini belum LULUS sebelum tabel uji di bawah terisi.**

## Yang dikerjakan
- `styles/print.css`, dimuat dengan `media="print"` di `index.html`. PDF tetap dibuat lewat Ctrl+P / Simpan sebagai PDF; tidak ada mesin PDF.
- Tidak tercetak: navigasi, tab, tombol Salin, tombol Salin LaTeX, tombol video, pesan status, peringatan URL, dan kode lokasi di margin.
- Kertas A4, margin 18 mm / 16 mm. Judul tidak ditinggal di akhir halaman; tabel (baris tidak dipotong), gambar, rumus blok, kutipan, catatan, dan video tidak terpotong antarhalaman. Kartu Isi Slide dijaga utuh bila muat satu halaman.
- Rumus blok panjang pindah baris di operator (tidak terpotong di tepi kanan). Tabel dan gambar selalu muat lebar halaman.
- Video: iframe tidak pernah tercetak. Tercetak: gambar mini + judul + tautan `https://youtu.be/ID`.
- Gambar mini (disetujui pemilik): `<img>` dari `https://i.ytimg.com/vi/ID/hqdefault.jpg`, tanpa API key, tanpa referrer, **tidak lazy** (`loading="eager"`): gambar lazy yang belum digulir ke layar tidak ikut tercetak. Konsekuensinya semua gambar mini di satu materi diminta saat halaman dibuka. Bila gagal dimuat, gambar dihapus diam-diam; judul dan tautan tetap. Iframe YouTube tetap hanya dibuat setelah tombol ditekan.
- **Perubahan terhadap Tahap 3:** halaman kini meminta satu gambar ke server i.ytimg.com (Google) saat video tampil di layar, sebelum tombol ditekan. Ini keputusan pemilik; pemutar tetap tidak dimuat sebelum tombol ditekan.
- Uji: `tests/cases6.js`; uji cetak otomatis (emulasi cetak A4 + PDF) ada di arsip bukti.

## Batasan yang diketahui
- Rumus tanpa titik pindah baris (mis. satu `\overline{...}` yang sangat panjang, atau matriks yang lebar) tidak dapat dipecah dan bisa melebihi tepi kanan. Pecah rumus menjadi beberapa blok `rumus`.
- Tabel dengan banyak kolom tetap muat halaman, tetapi sel menjadi sempit dan teks turun banyak baris.
- Pengujian otomatis hanya di Chromium. Gambar mini diuji dengan gambar pengganti karena lingkungan uji tidak dapat menjangkau YouTube; gambar asli dari YouTube belum terverifikasi di sana.
- Ukuran huruf pada cetak tetap 11 pt; pengaturan ukuran huruf (Bab 8.2) adalah utang Tahap 7.

## Uji cetak oleh pemilik (diisi pemilik)
Buka materi, tekan Ctrl+P, tujuan "Simpan sebagai PDF", kertas A4, aktifkan "Grafik latar belakang". Ulangi untuk tampilan Dokumen dan Isi Slide.

| No | Cek | Harapan | Hasil (perangkat, browser, tanggal) |
|---|---|---|---|
| 1 | Navigasi, tab, tombol | tidak ada yang tercetak | BELUM DIUJI |
| 2 | Kode lokasi di margin | tidak tercetak | BELUM DIUJI |
| 3 | Rumus blok panjang | pindah baris, tidak terpotong | BELUM DIUJI |
| 4 | Rumus inline | tampil, tidak terpotong | BELUM DIUJI |
| 5 | Tabel | tidak terpotong di tepi kanan/antarhalaman | BELUM DIUJI |
| 6 | Gambar | utuh, tidak terpotong | BELUM DIUJI |
| 7 | Video | gambar mini + judul + tautan youtu.be; tanpa pemutar | BELUM DIUJI |
| 8 | Video setelah tombol ditekan lalu cetak | sama seperti baris 7 | BELUM DIUJI |
| 9 | Isi Slide | kartu rapi, tanpa tombol | BELUM DIUJI |
| 10 | Ukuran huruf terbaca | layak untuk dibaca | BELUM DIUJI |
| 11 | Peramban lain (Safari/Firefox) | catat bila berbeda | BELUM DIUJI |

## Belum dikerjakan
- Lihat Tahap 7 di bawah.


# Tahap 7 - Penyelesaian (sedang dikerjakan, BELUM LULUS)
Verifikasi HP oleh pemilik sudah LULUS (Dokumen, Isi Slide, Salin, rumus, gambar, video di HP asli). Dua sisa pekerjaan:

## 1. Pengaturan ukuran huruf (Bab 8.2)
- Tombol `A-` / `A` / `A+` di kepala materi (Dokumen, Isi Slide, Daftar Isi). Lima tingkat: 85, 100, 115, 130, 150 persen; `A` mengembalikan ke 100.
- File baru `app/huruf.js` (`UADE.Huruf`). Memasang `data-huruf` pada `<html>`; seluruh ukuran memakai `rem`, jadi teks, rumus KaTeX, tabel, dan kartu ikut berubah. `body` kini `1rem` (dulu `16px`, hasil sama pada 100 persen).
- Pilihan disimpan di `localStorage` (kunci `uade.huruf`); bila penyimpanan tidak tersedia, berlaku sampai halaman ditutup.
- **Tidak memengaruhi cetak**: aturan ukuran hanya di `@media screen` (main.css), tombol disembunyikan di `print.css`, cetak tetap 11pt. Terukur: PDF dengan huruf 150 persen dan 100 persen identik (2 halaman, teks sama).
- Tidak ada gulir horizontal pada 130 persen (1100 px) maupun 150 persen (HP 390 px) di Chromium.
- Uji: `tests/cases7.js` (2 uji), `tests/test.html` kini 84 dari 84.

## 2. Sinkron blueprint (`Blueprint_uade_v_1_3.txt`)
- C.1: huruf `P` dilewati pada kode subjudul (A sampai O, lalu Q); `P` hanya untuk pembuka.
- Bab 4.2 (tabel skema): `alt` gambar bentuk ringkas ditulis di opsi; pada bentuk objek di dalam objek.
- Hanya dua perubahan itu; bagian lain tidak disentuh (akhir baris CRLF dipertahankan).

## Uji oleh pemilik (diisi pemilik)
| # | Uji | Hasil |
|---|-----|-------|
| 1 | Tombol A+ / A- mengubah ukuran di Dokumen dan Isi Slide | BELUM DIUJI |
| 2 | Pilihan bertahan setelah muat ulang | BELUM DIUJI |
| 3 | Cetak (Ctrl+P) pada huruf besar: tampilan sama seperti huruf normal | BELUM DIUJI |
| 4 | HP: tombol terjangkau, tidak ada gulir horizontal pada huruf besar | BELUM DIUJI |

## Masih tersisa di Tahap 7
- Uji waktu publikasi GitHub Pages (Lampiran B-E butir 4), verifikasi kolom Dirujuk dari di situs sungguhan, uji peramban selain Chromium. Hanya dikerjakan bila pemilik meminta.
- LULUS - laptop + HP, Chrome, 7 Des 2026
