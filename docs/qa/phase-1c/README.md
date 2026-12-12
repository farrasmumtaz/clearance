# CLEARANCE · Phase 1C

## Art direction

Prinsip utama adalah membuat selisih milimeter terbaca dalam tiga cara: bentuk rakitan, gerak kipas, dan angka. Hero memakai satu komposisi tipografi dan casing tiga perempat. Versi terbuka dipilih karena langsung memperlihatkan pendingin, posisi RAM dan struktur casing. Versi tertutup memberi siluet produk yang lebih tenang dan tersedia lewat tombol panel. Bagian data beralih ke off-white agar perbedaan dua sumber mendapat ruang tersendiri. Sisi berwarna merah hanya muncul ketika nilai negatif atau geometri bertabrakan.

Referensi visual meliputi framing produk dari [Apple Mac Studio](https://www.apple.com/mac-studio/) dan [Fractal Design](https://www.fractal-design.com/), ritme editorial dari [Nothing](https://nothing.tech/) dan [teenage engineering](https://teenage.engineering/), serta pendekatan presentasi interaktif dari [Lusion](https://lusion.co/) dan [Active Theory](https://activetheory.net/). Semua visual produk berasal dari render model CLEARANCE.

## Rute dan integrasi

- `/` berisi hero, anatomi, pergeseran kipas, data pengukuran, benturan dan CTA.
- `/configurator` memuat workspace teknis. `?ram=35` memilih RAM tinggi. Nilai lain dan parameter ganda jatuh ke 32 mm.
- State pergeseran dan benturan terpisah untuk menjaga contoh pembuka masing-masing. CTA akhir membawa pilihan RAM eksplisit terakhir.
- Slot visual beridentitas `hero-model`, `anatomy-model`, `lift-model` dan `collision-model`. Satu canvas on-demand diposisikan pada slot paling dekat pusat viewport. Geometry, material, PMREM, posisi terpasang dan preset kamera berasal dari scene yang ada. Bagian data dan CTA memakai grafik dan poster.
- Poster WebP berasal dari screenshot canvas asli. Poster hero dimuat prioritas. Poster lainnya memakai lazy loading. Canvas dimuat secara dinamis. Poster memudar setelah frame aktif. Tanpa WebGL, konten dan perhitungan HTML tetap berfungsi.
- Untuk Phase 1D, ID section dan peta konfigurasi visual dapat menjadi acuan timeline. Animasi nantinya perlu menentukan kepemilikan kamera dan visibilitas bersama pengendali section ini.

## Bukti visual

| Bagian | Tangkapan |
|---|---|
| Hero | [Terbuka](hero-desktop-open.png) · [Tertutup](hero-desktop-closed.png) · [Final](hero-desktop-final.png) · [Laptop](hero-laptop.png) · [Mobile](hero-mobile.png) |
| Anatomi | [Desktop](anatomy-desktop.png) · [Mobile](anatomy-mobile.png) |
| Pergeseran | [32 mm](displacement-32.png) · [35 mm](displacement-35.png) |
| Data | [ASUS dan Noctua](evidence-desktop.png) |
| Benturan | [35 mm](collision-35.png) · [32 mm](collision-32.png) |
| Akhir | [CTA](final-cta.png) |
| Workspace | [Baseline Phase 1B](workspace-baseline.png) · [Regresi workspace](configurator-regression.png) |
| Halaman penuh | [Desktop](fullpage-desktop.png) · [Mobile](fullpage-mobile.png) |

[Contact sheet visual](visual-review.png) dan [perbandingan hero desktop dan mobile](hero-review.png).

## Profil lokal

Chrome 158 headless dengan akselerasi Intel UHD, DPR 1, build produksi. Browser context baru per ukuran. Satuan waktu dalam ms.

| Metrik | Desktop 1440 × 900 | Emulasi 390 × 844 |
|---|---:|---:|
| LCP | 292 | 112 |
| CLS | 0,0060 | 0 |
| Tanda hidrasi landing | 245 | 137 |
| Respons JavaScript terakhir | 291 | 183 |
| Transfer JavaScript sampai scene siap | 418.914 B | 418.914 B |
| Pembuatan hardware dan tekstur CPU | 72 | 64 |
| Inisialisasi PMREM | 206 | 17 |
| Pemanggilan render WebGL awal | 448 | 57 |
| Frame WebGL pertama | 1.420 | 719 |
| Draw calls hero terbuka | 86 | 86 |
| Segitiga hero terbuka | 112.148 | 91.332 |

Waktu render awal mencakup biaya pengiriman render. Kompilasi shader tidak diukur terpisah. Data tersimpan di [performance.json](performance.json). Pada perpindahan hero, anatomi, pergeseran dan benturan yang diulang dua kali, penghitung kembali ke 85 geometri dan 6 tekstur di hero. Angka lokal dipengaruhi cache dan penjadwalan. Baseline Phase 1B mencatat frame awal workspace 3.967 ms pada Intel UHD desktop. Kamera, rute dan sesi berbeda, sehingga selisih hanya memberi konteks. Data lapangan, FPS orbit ulang dan FPS perangkat mobile fisik belum diukur. Landing memakai preset statis dan render sesuai permintaan.

## Pengujian dan batas

Lint, TypeScript, 36 unit test dan build produksi lulus. Delapan pengujian browser mencakup workspace, mode Studio, fallback WebGL, navigasi mobile dan Escape, demonstrasi RAM, tautan sumber, parameter RAM, serta overflow di delapan viewport. Chromium masih dapat mencatat peringatan internal THREE.Clock, ReadPixels dan preload CSS. Moire pada mesh dan sirip masih terlihat pada skala tertentu. Label pin anatomi mengikuti framing tetap. Ukuran komponen internal yang bersifat ilustratif tetap mengikuti catatan Phase 1A.
