# CLEARANCE

Prototipe teknis Fase 1C untuk memeriksa celah kipas depan Noctua NH-D15 G2 terhadap panel samping ASUS Prime AP201. Halaman `/` membuka landing. [Workspace](/configurator) tersedia di `/configurator` dan menerima `?ram=35`. Pilih RAM, putar atau perbesar model, lalu pilih **Detail celah** untuk melihat potongan dari arah sumbu Y. **Ukuran** menampilkan garis batas. Pemilih sumber hanya mengubah visualisasi. Kedua hasil selalu tersedia di tabel.

## Menjalankan secara lokal

Diuji dengan Node.js 24.12.0 dan npm 11.6.2 pada Windows. Di PowerShell gunakan `npm.cmd` jika skrip npm diblokir. Tidak memerlukan variabel lingkungan, akun, API atau basis data.

```sh
npm ci
npm run dev
```

Buka http://localhost:3000 untuk landing atau http://localhost:3000/configurator untuk workspace. Pilih menu **Rakitan CPU** di kanan atas untuk melihat casing, panel, kipas, sirip, pipa, RAM atau papan induk. Gunakan tombol panah saat area model mendapat fokus dan + atau − untuk zoom. Di ponsel, aktifkan **Putar** sebelum menggeser model. Pilih **Selesai** untuk kembali menggulir. **Coba 32 mm** mengganti RAM. **Ulangi** memulihkan pilihan awal dan fokus. Tanpa WebGL tersedia skema statis dan hasil HTML.

## Kode

- `src/app` memuat rute App Router, font lokal, token Studio v1.1 dan CSS Tailwind 4. Server membaca CSV saat pembuatan halaman statis. Bangun ulang setelah perubahan CSV.
- `src/data/profile.ts` memvalidasi kunci, satuan dan data sumber. Parser khusus untuk format delapan kolom sederhana di `docs/dimensions.csv`, tanpa koma dalam bidang. Profil mempertahankan model, ID, nilai, unit, tipe sumber, tanggal dan URL.
- `src/domain/clearance.ts` berisi fungsi TypeScript murni dan format angka Indonesia.
- `src/components` menangani pilihan, status, kontrol HTML dan fallback. React 19, Next.js 16 dan TypeScript strict. Tidak ada state global.
- `src/scene` memisahkan posisi terpasang, geometri prosedural, proyeksi label dan kendali kamera. Three.js, React Three Fiber 9 dan Drei 10 menggunakan render sesuai permintaan dengan DPR maksimum 1,5. Sirip memakai instancing.
- `tests/unit` berisi Vitest untuk profil, matematika dan geometri. `tests/e2e` berisi alur Playwright. Bukti visual tersedia di [docs/qa](docs/qa).

## Perhitungan dan sumber

[CSV](docs/dimensions.csv) memuat spesifikasi ASUS, pengukuran Noctua pada satu unit casing, spesifikasi pendingin dan kipas, profil acuan serta dimensi Corsair. Tanggal di UI berasal dari CSV. Rujukan asli dapat dibuka pada **Sumber dan batas simulasi**. Kedua PDF asli starter dipertahankan. Palet mengikuti [Studio v1.1](docs/CLEARANCE-Studio-v1.1.pdf) yang lebih baru.

Semua masukan numerik harus positif dalam mm dengan maksimal satu desimal. Mesin mengalikan masukan dengan 10 sebelum menghitung. Dalam persepuluhan mm, kenaikan = max(0, RAM − 320), tinggi efektif = 1680 + kenaikan. Selisih masing-masing = 1700 atau 1683 dikurangi tinggi efektif. Bagi hasil dengan 10 untuk tampilan. Positif berarti ada celah, nol bersentuhan, negatif benturan. Perbedaan kategori memerlukan verifikasi. Data tidak valid menghentikan perhitungan. Lihat [matriks regresi](PLAN.md) untuk empat kasus termasuk 33 dan 34 mm yang khusus uji.

## Geometri dan batas

Satu unit lokal sama dengan satu milimeter. Pusat kontak CPU adalah titik nol. +X ke depan casing, +Y ke atas, +Z ke panel. Grup induk memutar koordinat lokal agar +Z tampil tegak. Casing berpusat pada bodi, panel pada bidangnya, kipas pada poros dan RAM pada tengah sisi bawah. Kotak luar 460 × 350 × 205 mm hanya acuan visual. Batas efektif Z 170 dan 168,3 memodelkan dua skenario untuk satu panel. Area merah menandai bagian kipas yang melewati batas. Pada tampilan gabungan, area mengikuti batas terendah.

Posisi soket, papan, klip, sirip, bilah, pembagian ruang menara dan ketebalan panel bersifat ilustratif. Profil generik meminjam panjang dan lebar visual modul Corsair. Dasar RAM di Z −4 mm menyelaraskan puncak RAM acuan dengan bawah kipas nominal. Model hanya berlaku untuk dua kipas standar dengan kipas depan di atas RAM. Transformasi kamera dan interpolasi visual tidak memengaruhi angka. Toleransi, GPU, kelistrikan, termal dan kesesuaian rakitan lengkap belum dinilai.

## Verifikasi

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npm run start -- -H 127.0.0.1 -p 3210
```

Di terminal kedua jalankan `npm run test:e2e -- --workers=1` dengan Google Chrome terpasang. Variabel opsional `CLEARANCE_URL` dapat menunjuk server lokal lain. Pengujian menulis PNG ke direktori hasil Playwright. Playwright memakai Chrome headless dengan SwiftShader, desktop 1440 × 900, laptop 1366 × 768 dengan minim gerak dan emulasi sentuh 390 × 844. Ini tidak mengukur FPS perangkat fisik. Versi ESLint 9 dipertahankan karena batas peer plugin React, import dan jsx-a11y dari konfigurasi Next. Periksa kembali saat plugin mendukung ESLint 10.

[Panduan inspeksi, perbandingan model dan metode profiling](docs/qa/phase-1a/README.md). [Panduan Studio, perbandingan dan profil Phase 1B](docs/qa/phase-1b/README.md). Pilih **Studio** untuk pencahayaan produk, lalu **Inspeksi** untuk panduan ukur. Sebelum menambah animasi, tinjau bukti visual dan validasi kembali posisi ilustratif jika akan dipakai sebagai ukuran fisik.

[Review visual dan profil Phase 1C](docs/qa/phase-1c/README.md).

[Storytelling scroll, storyboard dan video Phase 1D](docs/qa/phase-1d/README.md).
