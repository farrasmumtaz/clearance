# CLEARANCE · Phase 1D

Landing Phase 1C berpindah langsung antar-preset dan memakai pin layar tetap. Phase 1D memakai GSAP ScrollTrigger 3.15.1 dengan native scrolling. Progres lokal mengikuti posisi slot, disimpan di luar React, lalu meminta frame pada canvas on-demand. Context GSAP dan subscriber dibersihkan saat keluar dari halaman.

## Urutan adegan

1. Hero memakai reveal per baris, poster, dan dolly tiga perempat.
2. Panel terlepas sepanjang normal, lalu bergeser dan berputar ke belakang casing.
3. Kipas depan, pendingin, RAM, dan motherboard terpisah dengan urutan bertahap.
4. Kamera mendekati rakitan. Label diproyeksikan dari anchor grup 3D setelah matriks kamera dan komponen diperbarui. Desktop memakai dua lajur label. Mobile memprioritaskan komponen terpilih.
5. Demo RAM menggeser kipas depan sebesar 3 mm untuk RAM 35 mm. Dua demonstrasi mempunyai state terpisah dan CTA membawa pilihan eksplisit terakhir.
6. Grafik pengukuran memakai animasi garis dan sumber yang dapat dibuka.
7. Potongan samping memperlihatkan benturan dan memperbarui hasil saat RAM diganti.
8. Adegan penutup merakit ulang komponen. Panel tetap berjarak saat RAM 35 mm dipilih.

Offset ditulis relatif terhadap transform terpasang. Kipas depan dan klip ikut transform pendingin serta mendapatkan offset pelepasan lokal. Kamera ortografis motion memiliki target dan framing tersendiri, sementara OrbitControls tersedia pada workspace. Preferensi reduced motion memulihkan komposisi statis dan interaksi HTML. Pergantian slot masih dapat terlihat sebagai cut editorial. Preview exploded di mobile lebih rapat. Pengujian ini tidak memvalidasi seluruh mesh terhadap interpenetrasi fisik.

## Bukti

- [Storyboard desktop dan mobile](motion-storyboard.png)
- [Desktop walkthrough](desktop-walkthrough.webm)
- [Mobile walkthrough](mobile-walkthrough.webm)
- [Profil desktop](desktop.json), [profil laptop](laptop.json), [profil emulasi mobile](mobile.json)

Screenshot berada di folder `desktop/` dan `mobile/`. Video berasal dari perekaman interaksi Chrome aktual. Pengukuran menggunakan Chrome headless dengan Intel UHD, DPR 1. Median, P95, dan P99 dihitung dari interval submission aktif. Interval di atas 110 ms dikeluarkan oleh skrip, sehingga tail latency jaringan atau waktu tanpa frame di bagian HTML tidak tercermin. Sampel Phase 1C berasal dari landing statis dan pengujian sebelumnya. Perbandingan dengan hasil orbit Phase 1B hanya memberi konteks. Performa ponsel fisik dan SwiftShader pada scroll Phase 1D belum diukur.

Jalankan lokal dengan `npm.cmd run build` lalu `npm.cmd run start -- -H 127.0.0.1 -p 3252`. Gunakan `CLEARANCE_URL` untuk menunjuk server pengujian. `MOTION_PROFILE_ONLY=1` menonaktifkan perekaman dan tangkapan layar pada `node tests/motion-qa.mjs`.

Validasi akhir: lint, typecheck, build, 39 uji unit dan 9 uji browser lulus. Scroll lambat tercatat sekitar 30 FPS pada ketiga viewport. Desktop mencatat LCP 980 ms, CLS awal 0,009 dan frame WebGL pertama 4,35 detik pada sesi profil yang berjalan bersama pengujian browser. Target desktop 60 FPS belum tercapai pada sesi ini.
