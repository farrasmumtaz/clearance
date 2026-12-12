# CLEARANCE · Pemeriksaan aset Fase 1A

Pilih **Sudut inspeksi** di kanan atas area 3D. **Rakitan CPU** memperlihatkan hubungan kipas dengan RAM. **Casing utuh**, **Port dan kisi**, **Tampak samping** dan **Panel terbuka** memakai sumbu Y sebagai arah atas. Sudut lain menampilkan komponen terpisah. Inspeksi RAM mengisolasi modul agar kontak emas dan takik dapat dilihat. **Ukuran** mengembalikan pengukuran ke rakitan CPU. **Ulangi** memulihkan kamera, RAM dan sumber. Ini merupakan inspeksi statis dengan orbit, tanpa urutan animasi gulir.

## Bukti visual

| Pemeriksaan | Fase 0, pengambilan ulang | Fase 1A |
| --- | --- | --- |
| 1440 × 900 | [32](before/desktop-32.png) · [35](before/desktop-35.png) · [Detail](before/desktop-detail.png) | [32](after/desktop-32.png) · [35](after/desktop-35.png) · [Detail](after/desktop-detail.png) |
| 1366 × 768, minim gerak | [32](before/laptop-32.png) · [35](before/laptop-35.png) · [Detail](before/laptop-detail.png) | [32](after/laptop-32.png) · [35](after/laptop-35.png) · [Detail](after/laptop-detail.png) |
| 390 × 844, halaman penuh | [32](before/mobile-32.png) · [35](before/mobile-35.png) · [Detail](before/mobile-detail.png) | [32](after/mobile-32.png) · [35](after/mobile-35.png) · [Detail](after/mobile-detail.png) |

Tampilan baru pada 1680 × 1050 meliputi [casing](after/case.png), [port dan kisi](after/io.png), [samping](after/side.png), [panel terbuka](after/open.png), [pendingin](after/cooler.png), [sirip dan pipa](after/pipes.png), [dasar](after/base.png), [kipas](after/fan.png), [RAM](after/ram.png) dan [papan](after/board.png). Fase 0 belum menyediakan kamera tersebut.

## Audit model awal

Garis rangka dan dua batang tidak menjelaskan bagaimana panel ditopang. Silinder pipa berhenti di atas pelat CPU. Blok inti mengisi rongga sirip. Geometri bilah dibuat berulang, bentuk hub melampaui tebal nominal dan belum ada sumbu rotor terpisah. Objek RAM lama berubah melalui skala tunggal. Pengujian awal memeriksa matematika dan koordinat target, belum mengukur vertex model.

## Sumber dan interpretasi

- [Data lokal](../../dimensions.csv) tetap menjadi sumber hitungan. Semua ukuran berikut memakai urutan X × Y × Z dalam mm. Satu unit lokal = 1 mm. +X menuju depan, +Y ke atas dan +Z ke panel samping. Pusat bidang kontak CPU adalah titik nol.
- [ASUS Prime AP201](https://www.asus.com/motherboards-components/cases/prime/asus-prime-ap201-microatx-case/) berukuran 460 × 350 × 205. Pola nominal 1,5 mm digambar dengan tekstur berulang dan mipmap. Jarak antarlubang, jumlah, bentuk rangka, kaki, bracket, rel, port dan panel merupakan interpretasi visual. Panel kiri terpisah, dengan sisi dalam di Z 170. Garis Noctua 168,3 adalah skenario ukur alternatif pada sampel.
- [Spesifikasi Noctua](https://www.noctua.at/en/products/nh-d15-g2/specifications) dan [gambar dimensi](https://cdn.noctua.at/media/noctua_nh_d15_g2_infosheet_en_web.pdf) memberi ukuran 152 × 150 × 168, kipas bulat 25 × 140 × 140, delapan pipa 6 mm, 58 sirip, basis 44,6 × 51,6 dan jarak lubang 78 mm. Model menafsirkan 58 lapisan per menara. Ketebalan, jarak, lintasan, klip, takikan, sudut bilah dan lebar relatif kedua menara bersifat ilustratif. Warna grafit mengikuti [Studio v1.1](../../CLEARANCE-Studio-v1.1.pdf). Tidak ada logo atau model pihak ketiga.
- [Corsair Vengeance DDR5 CMK](https://help.corsair.com/hc/en-us/articles/34381966388881-RAM-Memory-Module-Dimensions) memakai 7 × 135 × 35. Acuan generik hanya menetapkan tinggi 32. Dimensi melintang generik meminjam CMK. PCB, kontak, alur dan takik bersifat ilustratif. Kedua modul berpangkal di Z −4 sehingga puncaknya 28 atau 31. Kipas depan berpusat di Z 98 atau 101. Kipas tengah tetap di Z 98.
- Papan, soket, posisi CPU terhadap casing, dudukan serta jumlah dan letak pin hanya konteks visual. Potongan detail memakai pelat referensi dan penanda merah skematis. Geometri bukan CAD produksi. Pengujian envelope tidak menjamin bebas benturan untuk seluruh pasangan mesh. Hasil hanya untuk pendingin terhadap panel. Toleransi, komponen listrik dan suhu belum tercakup.

## Teknik

`pc.ts` menyusun grup dengan nama stabil, posisi awal dan pivot lokal. Transformasi rakitan di `assembly.ts` dan hasil domain terpisah dari orientasi tampilan. `hardware/parts.ts` mengelompokkan mesh kaku per material dan pivot, membuat instance dan melepas sumber daya. Sirip, rotor, kapasitor dan kontak kecil memakai instancing. Bilah memiliki dua permukaan dan tepi tertutup. Batas instance rotor dihitung dari vertex setelah rotasi agar kotak dari satu bilah tidak membesar secara semu. Panel dan PCB memakai tekstur prosedural. Pencahayaan langsung sederhana menggantikan shadow pass berulang. DPR dibatasi dan jumlah segmen berkurang untuk kanvas kecil. Kedua modul dibuat sekali per model. Pemilihan RAM mengubah visibilitas dan posisi kipas beserta klipnya.

## Pengukuran

Gunakan build produksi lokal. Di PowerShell tetapkan `$env:CLEARANCE_URL='http://127.0.0.1:3222'`, `$env:QA_STAGE='after'` lalu jalankan `npm.cmd run test:e2e -- --workers=1` dan `node tests/profile.mjs`. Jangan gunakan tahap before untuk build baru. Chrome headless di Windows memakai DPR 1. Pengukuran memisahkan SwiftShader dan driver terdeteksi dengan akselerasi. Lebar 390 adalah emulasi pada komputer yang sama.

Probe hanya aktif dengan `?profile=1`. Sampel diambil pada rakitan awal. Hitungan berasal dari renderer.info setelah render. Pengujian mengirim 40 rotasi tombol panah bergantian dalam kelompok empat, membuang empat awal, lalu menghitung 35 interval antarsubmisi. Angka FPS berlaku untuk pola interaksi singkat ini. Waktu submit adalah median durasi pemanggilan render di CPU, bukan pengukur waktu GPU. Waktu awal dihitung dari navigasi sampai pengiriman frame pertama dan termasuk pemuatan modul. Cache serta beban komputer dapat memengaruhi hasil. Memori dicatat setelah siklus 1, 5 dan 10 perpindahan 35 mm dan reset. Penghitung geometri dan tekstur tidak mengukur seluruh heap atau VRAM.

R3F 9.8.2 memakai THREE.Clock yang ditandai usang oleh Three.js. Chrome juga melaporkan ReadPixels pada pengujian SwiftShader dengan screenshot. Kode aplikasi tidak memanggil readPixels langsung. Penyebab pasti peringatan kedua belum diisolasi.

## Hasil produksi lokal

Chrome 158 di Windows. Rakitan CPU awal, RAM 32 mm. Tautan per baris memuat data mentah.

| Jalur | Lebar | Tahap | Draw calls | Segitiga | Geometri | Tekstur | FPS | Interval ms | Submit ms | Awal ms |
|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Intel UHD | 1440 | [Awal](before/gpu1440.json) | 122 | 32688 | 75 | 3 | 60,02 | 16,66 | 3,80 | 3447 |
| Intel UHD | 1440 | [Akhir](after/gpu1440.json) | 52 | 97760 | 51 | 3 | 60,07 | 16,65 | 2,00 | 3122 |
| Intel UHD | 390 | [Awal](before/gpu390.json) | 122 | 32688 | 75 | 3 | 60,00 | 16,67 | 3,90 | 1294 |
| Intel UHD | 390 | [Akhir](after/gpu390.json) | 52 | 76944 | 51 | 3 | 60,00 | 16,67 | 2,20 | 1458 |
| SwiftShader | 1440 | [Awal](before/software1440.json) | 122 | 32688 | 75 | 3 | 2,80 | 357,07 | 36,10 | 4483 |
| SwiftShader | 1440 | [Akhir](after/software1440.json) | 52 | 97760 | 51 | 3 | 2,34 | 427,81 | 2,40 | 4561 |
| SwiftShader | 390 | [Awal](before/software390.json) | 122 | 32688 | 75 | 3 | 6,40 | 156,19 | 114,90 | 2129 |
| SwiftShader | 390 | [Akhir](after/software390.json) | 52 | 76944 | 51 | 3 | 5,58 | 179,11 | 144,10 | 2266 |

Casing utuh dan tampak samping mencapai 89 draw calls dan 112.860 segitiga pada 1680 x 1050. Panel terbuka 85 dan 112.146. Kipas bersama pendingin 31 dan 82.412. RAM 5 dan 4.032. Papan 18 dan 15.380. Performa SwiftShader menurun seiring penambahan geometri. Intel UHD tetap sekitar 60 FPS dalam lintasan singkat. Ini belum membuktikan performa ponsel fisik atau kestabilan sesi panjang.

Setelah modul kedua dipakai, geometri naik dari 51 ke 56 dan tekstur tetap 3 pada siklus 1, 5, 10 di empat profil. Belum terlihat pertumbuhan lanjutan. Baseline tetap 75/3. Lint, typecheck dan build lulus. Baseline 20 unit dan 4 alur browser. Akhir 36 unit dan 5 alur browser. Tidak ada error runtime pada alur 3D terakhir.
