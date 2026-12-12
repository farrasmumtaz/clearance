# CLEARANCE — Material dan pencahayaan studio

Phase 1A memakai lampu langsung. Aluminium terlihat putih dan rata, permukaan gelap di bawah sirip kehilangan detail, dan badan casing terlihat melayang. Transparansi panel meratakan kontras perforasi pada jarak sedang. Struktur model, UV sirip dan papan, pivot, dimensi dan perhitungan berasal dari Phase 1A. Referensi arah visual ada di [Studio v1.1](../../CLEARANCE-Studio-v1.1.pdf).

## Render

- Satu canvas dan satu rakitan melayani Inspeksi dan Studio. Studio menyembunyikan grid, garis ukur dan penanda benturan. Pilihan RAM, status numerik dan preset kamera tetap tersedia. Fullscreen menggunakan API browser dan dapat ditutup lewat tombol atau Escape.
- PMREM menghasilkan satu target lingkungan per canvas dari empat bidang luminan lokal. Softbox utama, fill, rim dan strip atas memberi refleksi luas dan sempit pada aluminium serta nikel. Canvas memakai output sRGB. Data tekstur prosedural diperlakukan sebagai data linear. Indikator ukur dan benturan memakai warna tanpa tone mapping.
- AgX dipilih setelah membandingkan [AgX](after/tone-agx.png), [ACES](after/tone-aces.png) dan [Neutral](after/tone-neutral.png). AgX menjaga detail permukaan perak, meredam highlight dibanding ACES, dan membuka detail polimer dibanding Neutral. Exposure 1,03 di Studio dan 1,14 di Inspeksi.
- Powder coating memakai metalness 0,08 dengan roughness map 64 × 64. Sirip memakai aluminium metalness 0,94 dan pola brushing linear. Nikel 0,97 memakai roughness 0,24. Kontak emas, anodized aluminium, polimer frame, polimer bilah, PCB dan karet memiliki respons terpisah. Tekstur dibagi oleh mesh dalam rakitan dan dibuang dengan pemiliknya.
- Panel memakai alpha test, alpha-to-coverage, mipmap dan anisotropic filtering. MSAA dan batas DPR mengikuti renderer Phase 1A. Pola perforasi dan sirip masih dapat menghasilkan aliasing pada beberapa sudut dan skala.
- Studio memakai satu bidang bayangan analitis di bawah kaki casing atau rakitan CPU, bergantung preset. Variasi gelap pada sirip memberi isyarat oklusi lokal. Bidang ini merupakan pendekatan penopang statis. Bayangan antar komponen mengikuti respons material dan pencahayaan langsung. Tidak ada shadow map tambahan atau postprocessing.

## Bukti visual

[Contact sheet](visual-comparison.png) memakai tangkapan sebelum dan sesudah dengan kamera serta viewport yang sama. Tangkapan Studio menggunakan framing rakitan bersih sebagai pembanding baseline.

| Sudut | Baseline | Phase 1B |
|---|---|---|
| Inspeksi | [Aktif](before/desktop-inspection.png) · [Tanpa panduan](before/desktop-clean.png) | [Aktif](after/desktop-inspection.png) · [Tanpa panduan](after/desktop-clean.png) |
| Studio | [Pembanding tanpa panduan](before/desktop-clean.png) | [Desktop](after/desktop-studio.png) · [Layar penuh](after/fullscreen.png) · [Mobile](after/mobile-studio.png) |
| Casing | [Tiga perempat](before/case.png) · [Samping](before/side.png) · [Terbuka](before/open.png) | [Tiga perempat](after/case.png) · [Samping](after/side.png) · [Terbuka](after/open.png) |
| Pendingin | [Sirip](before/pipes.png) · [Pipa](before/base.png) · [Bilah](before/fan.png) | [Sirip](after/pipes.png) · [Pipa](after/base.png) · [Bilah](after/fan.png) |
| Komponen | [RAM](before/ram.png) · [Papan](before/board.png) · [Mesh](before/io.png) | [RAM](after/ram.png) · [Papan](after/board.png) · [Mesh](after/io.png) |
| Pengukuran | [35 mm](before/collision.png) · [Mobile](before/mobile-inspection.png) | [35 mm](after/collision.png) · [Mobile](after/mobile-inspection.png) |

## Metode pengukuran

`tests/lighting-qa.mjs` menguji build produksi pada Windows Chrome 158 dengan Intel UHD dan SwiftShader, DPR 1, viewport 1440 × 900 serta emulasi 390 × 844. Rotasi tombol bergantian berjalan 30 detik, menunggu canvas benar-benar mengirim frame sebelum langkah berikutnya. Median dan P95 memakai interval pengiriman aktif. FPS setara dengan 1.000 dibagi median interval. Zoom, preset kipas, perubahan RAM, perpindahan mode dan reset dijalankan sebagai siklus terpisah. Penghitung geometri serta tekstur hanya mencakup objek yang tercatat pada renderer.

Statistik per frame mencakup render utama tunggal. Studio menambah satu bidang bayangan berisi dua segitiga ketika penopang terlihat. Waktu environment berasal dari pengukuran inisialisasi PMREM tersendiri. Waktu awal termasuk navigasi, modul dan pengiriman frame pertama. Median interval tidak mengukur waktu GPU secara langsung. Profil mobile berasal dari komputer pengujian yang sama.

Produksi lokal dapat dijalankan dengan `npm.cmd run build` lalu `npm.cmd run start -- -H 127.0.0.1 -p 3232`. Untuk profil, setel CLEARANCE_URL ke alamat tersebut dan QA_STAGE ke after, lalu jalankan `node tests/lighting-qa.mjs`. `node tests/tone-qa.mjs` mengambil perbandingan tone mapping.

## Profil produksi

| Jalur | Lebar | Fase | FPS | Median ms | P95 ms | Draw calls | Segitiga | Geometri | Tekstur | Frame awal ms | PMREM ms |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Intel UHD | 1440 | [1A](before/gpu1440.json) | 59,88 | 16,70 | 17,10 | 52 | 97760 | 51 | 3 | 2513 | ? |
| Intel UHD | 1440 | [1B](after/gpu1440.json) | 59,88 | 16,70 | 17,00 | 52 | 97760 | 51 | 5 | 3967 | 629 |
| Intel UHD | 390 | [1A](before/gpu390.json) | 59,88 | 16,70 | 17,60 | 52 | 76944 | 51 | 3 | 1355 | ? |
| Intel UHD | 390 | [1B](after/gpu390.json) | 59,88 | 16,70 | 16,90 | 52 | 76944 | 51 | 5 | 1480 | 70 |
| SwiftShader | 1440 | [1A](before/software1440.json) | 2,38 | 420,00 | 433,40 | 52 | 97760 | 51 | 3 | 4137 | ? |
| SwiftShader | 1440 | [1B](after/software1440.json) | 3,54 | 282,70 | 295,60 | 52 | 97760 | 51 | 5 | 1312 | 23 |
| SwiftShader | 390 | [1A](before/software390.json) | 5,98 | 167,20 | 184,30 | 52 | 76944 | 51 | 3 | 1802 | ? |
| SwiftShader | 390 | [1B](after/software390.json) | 9,25 | 108,10 | 115,80 | 52 | 76944 | 51 | 5 | 626 | 22 |

Setelah modul kedua tampil, pengujian lima siklus berakhir pada 56 geometri dan 5 tekstur di keempat profil final. Casing utuh mencapai 89 draw calls dan 112.860 segitiga. Casing terbuka mencapai 85 dan 112.146. Kamera pendingin mencapai 31 dan 82.412. Pengambilan awal di desktop GPU memerlukan waktu lebih lama pada run ini. Variasi SwiftShader terlihat antar run, sehingga kenaikan FPS di tabel hanya hasil sesi pengukuran tersebut. FPS ponsel fisik belum diukur.

Lint, typecheck, 36 unit test dan build produksi lulus. Enam alur browser mencakup ketiga viewport, reduced motion, fallback tanpa WebGL, pilihan RAM, inspeksi aset dan pergantian mode. Peringatan internal THREE.Clock dan Chromium ReadPixels masih muncul. Pemeriksaan visual menemukan moire yang tersisa pada mesh tampak samping dan sirip kecil. Bayangan statis cocok untuk framing fase ini. Phase 1C dapat memakai kedua rig dan model yang sama.
