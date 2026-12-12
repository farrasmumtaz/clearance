# CLEARANCE — rencana implementasi

Status awal per 12 Desember 2026: praproduksi. Belum ada aplikasi. Batas tiap fase adalah hasil yang dapat didemokan. Durasi merupakan perkiraan solo pada 15–20 jam per minggu.

## Fase 0 — validasi geometri (3–7 hari)

- [x] Inisialisasi aplikasi TypeScript, pengujian, lint, typecheck, build. Buat satu rute uji lokal. Jangan menghabiskan waktu pada aset detail.
- [x] Turunkan profil dari [data dimensi](docs/dimensions.csv). Simpan sumber, tanggal, unit, varian, dan jenis pengukuran. Pastikan tes mendeteksi perbedaan angka di CSV dan profil aplikasi.
- [x] Buat perhitungan murni sesuai AGENTS.md. Jalankan seluruh kasus berikut sebelum menghubungkannya ke canvas.
- [x] Tampilkan balok sirip, kipas depan, RAM, dan dua garis batas dalam potongan samping. Gunakan skala dan pivot di halaman 3 [panduan studio](docs/CLEARANCE-Studio.pdf).
- [x] Ubah RAM 32 → 35 → 32 mm. Kipas depan naik 3 mm lalu kembali. Sirip dan kipas tengah tidak bergeser. Hasil tetap sama saat posisi visual komponen diubah.
- [x] Simpan bukti dua tangkapan layar, hasil pengujian dan catatan perangkat. Fase selesai bila angka, status, dan geometri ilustratif konsisten.

### Bukti Fase 0 — 12 Desember 2026

Lint dan typecheck lulus. Vitest lulus 19 kasus sebelum integrasi dan 20 setelah uji posisi rakitan ditambahkan. Build produksi berhasil. Playwright lulus 4/4 pada Windows, Chrome headless 158 dengan SwiftShader dan DPR 1. Seluruh sembilan tangkapan layar ditinjau. Penghapusan destructuring yang tidak digunakan setelah build diuji ulang dengan lint, typecheck dan Vitest.

| Viewport | RAM acuan | Corsair | Benturan |
| --- | --- | --- | --- |
| 1440 × 900 | [32 mm](docs/qa/desktop-32.png) | [35 mm](docs/qa/desktop-35.png) | [Detail](docs/qa/desktop-detail.png) |
| 1366 × 768, minim gerak | [32 mm](docs/qa/laptop-32.png) | [35 mm](docs/qa/laptop-35.png) | [Detail](docs/qa/laptop-detail.png) |
| 390 × 844, emulasi sentuh | [32 mm](docs/qa/mobile-32.png) | [35 mm](docs/qa/mobile-35.png) | [Detail](docs/qa/mobile-detail.png) |

Alur meliputi pilihan RAM, kamera, garis ukur, sumber, reset, fokus, lebar halaman dan fallback tanpa WebGL. Tangkapan ponsel mencakup seluruh halaman. Tidak ada error konsol pada tiga alur 3D terakhir. Ada peringatan THREE.Clock dan ReadPixels. Belum mengukur FPS perangkat fisik, toleransi atau pemasangan nyata. [Cara mengulang pengujian](README.md).

### Matriks regresi dalam mm

| RAM | Kipas naik | Total | ASUS | Noctua | Ringkasan |
| --- | ---: | ---: | ---: | ---: | --- |
| 32 | 0 | 168 | +2 | +0,3 | Ada celah |
| 33 (uji) | 1 | 169 | +1 | −0,7 | Perlu verifikasi |
| 34 (uji) | 2 | 170 | 0 | −1,7 | Perlu verifikasi |
| 35 | 3 | 171 | −1 | −2,7 | Benturan |

Uji khusus: 34 mm menghasilkan “Bersentuhan” pada kolom ASUS. Profil tanpa batas Noctua menghasilkan “Data belum lengkap”. Profil kipas yang tidak menutupi RAM menghasilkan “Konfigurasi belum didukung”. Perubahan kamera, kualitas render, dan progres scroll tidak boleh mengubah hasil.

## Fase 1A - aset prosedural (12 Desember 2026)

- [x] Pertahankan [Studio v1.0](docs/CLEARANCE-Studio.pdf) untuk arsip dan gunakan [Studio v1.1](docs/CLEARANCE-Studio-v1.1.pdf) untuk palet, penanda dan koordinat. PRD tetap v1.0.
- [x] Susun casing, panel, kipas, rotor, sirip, pipa, modul RAM dan papan dengan pivot terpisah. Ukur envelope dan uji penggantian RAM.
- [x] Periksa sepuluh arah inspeksi tambahan. Simpan [bukti dan profil](docs/qa/phase-1a/README.md) terpisah dari Fase 0.
- [x] Build, lint, typecheck, 36 uji unit serta 5 alur browser lulus. Kamera statis mendukung inspeksi. Animasi gulir, pencahayaan final dan rilis demo masih terbuka.

## Fase 1C - landing page

- [x] Sajikan landing di / dan workspace di /configurator dengan parameter RAM tervalidasi.
- [x] Gunakan satu canvas on-demand, poster WebP, enam bagian editorial dan demonstrasi RAM interaktif.
- [x] Simpan [review visual dan profil](docs/qa/phase-1c/README.md). Lint, typecheck, 36 unit test, 8 uji browser dan build produksi lulus.
- [ ] Ukur FPS perangkat mobile fisik.

## Fase 1D - storytelling scroll

- [x] Integrasikan ScrollTrigger, kamera dan offset rakitan yang dapat diputar balik.
- [x] Hubungkan label dinamis, demo RAM dan reassembly. Simpan [storyboard dan video](docs/qa/phase-1d/README.md).
- [ ] Validasi FPS dan gesture di perangkat mobile fisik.

## Fase 1 — rilis demo visual (3–5 minggu)

- [ ] Buat satu casing prosedural, panel terpisah, pendingin dua menara, kipas dan RAM. Uji kesesuaian dimensi sebelum menambah detail. GPU dan motherboard hanya elemen konteks bila diperlukan.
- [ ] Terapkan tiga adegan PRD. Pada 0–30% kamera mendekat. Pada 30–65% panel, pendingin dan RAM terurai berurutan. Pada 65–100% rakitan menyatu, lalu kamera masuk ke celah. Gerakan harus dapat diputar balik tanpa loncatan.
- [ ] Buat aksi “Lihat komponen”, inspeksi tiga komponen dan “Ulangi”. Detail tetap bisa dibuka dengan keyboard dan sentuhan. Hilangkan kontrol yang belum memiliki aksi. Sediakan poster saat 3D tidak tersedia.
- [ ] Uji tampilan 390 × 844 dan 1440 × 900, perubahan ukuran layar, reload, scroll balik dan reduced motion. Periksa label tidak menutupi objek utama.
- [ ] Catat hasil build produksi, video singkat, serta pengukuran performa awal. Siapkan deployment demo dan catat URL ketika sudah dirilis. Demonstrasikan rilis ini sebelum memperluas konfigurator.

## Fase 2 — MVP fungsional (3–5 minggu)

- [ ] Ubah CTA utama menjadi “Coba simulasi”. Buka kondisi terpasang tanpa menunggu gulir. Pertahankan akses ke inspeksi dan sumber.
- [ ] Hubungkan pilihan 32/35 mm ke perhitungan Fase 0. Tampilkan dua nilai, kategori masing-masing, sumber, tanggal, catatan toleransi dan pilihan perbaikan. Bedakan keadaan bersentuhan, benturan, data kurang dan konflik sumber.
- [ ] Uji “Coba 32 mm” dan “Ulangi”. Seluruh pilihan berfungsi dalam mode tanpa WebGL. Uji kembali matriks numerik dan pastikan nilai yang dibaca pembaca layar sama dengan tampilan.
- [ ] Ukur median fps saat interaksi 30 detik pada build produksi setelah aset siap. Ulangi tiga kali dengan pola gulir turun, ubah RAM, reset. Catat perangkat, browser, resolusi, DPR, mode kualitas, dan median per sesi. Target 60 fps laptop dan 30 fps ponsel. Jika rendah, kurangi DPR, bayangan, lalu detail mesh. Jangan mengurangi ketepatan hitungan.
- [ ] Minta lima perakit melakukan tugas “Ganti RAM ke 35 mm, jelaskan hasilnya dan cari opsi dengan celah positif.” Target minimal empat dapat menjelaskan kenaikan kipas dan benturan tanpa bantuan dalam 60 detik. Catat waktu dan titik bingung secara anonim.
- [ ] Sebelum rilis, dokumentasikan hasil pengujian nyata dan keterbatasan yang tersisa. Jangan tandai target yang belum diukur sebagai lulus.

## Lanjutan setelah MVP

Fase 3 mencakup katalog terverifikasi, ERD, API NestJS dan PostgreSQL, riwayat revisi sumber, serta simpan dan bagikan. Fase 4 menguji GPU terhadap radiator dengan aturan terpisah per casing dan posisi pemasangan. Tunda dua fase ini sampai alur pertama terbukti berguna.
