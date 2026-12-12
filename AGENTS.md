# CLEARANCE

Baca [PRD v1.0](docs/CLEARANCE-PRD.pdf), [panduan visual dan aset](docs/CLEARANCE-Studio.pdf), [data komponen](docs/dimensions.csv) dan [rencana](PLAN.md) sebelum mengubah proyek. Kerjakan fase yang diminta. Jika tugasnya “mulai proyek”, mulai dari Fase 0.

## Keputusan yang harus bisa diambil pengguna

Periksa apakah kenaikan kipas depan NH-D15 G2 untuk memberi ruang bagi RAM menghabiskan celah ke panel AP201. Berikan angka dari dua sumber dan jelaskan perbedaannya. Versi awal hanya berlaku untuk dua kipas standar dengan kipas depan di atas slot RAM. Jangan menjanjikan kompatibilitas seluruh rakitan.

## Stack dan struktur usulan

- Next.js App Router, TypeScript strict, React, Tailwind CSS, Three.js, React Three Fiber dan Drei. Gunakan GSAP ScrollTrigger mulai Fase 1. Tambahkan Lenis hanya bila manfaatnya teruji dan tidak mengganggu keyboard, sentuhan, atau navigasi.
- Pertahankan pengelola paket dan struktur yang sudah ada. Untuk repo baru, gunakan npm dan simpan satu lockfile. Catat versi runtime setelah inisialisasi. Jangan menimpa perubahan pengguna.
- src/app/ untuk rute, metadata dan halaman. src/components/ untuk kontrol HTML, teks, tabel sumber dan status yang tetap berfungsi tanpa WebGL.
- src/scene/ untuk kamera, lampu, mesh, pivot, dan timeline. Pasang canvas di sisi klien. Pisahkan aset dari komponen antarmuka.
- src/domain/ untuk hitungan murni dan status. src/data/ untuk profil terverifikasi yang diturunkan dari docs/dimensions.csv. tests/ untuk uji numerik dan alur. public/models/ untuk GLB teroptimasi beserta catatan asal dan izin jika ada.
- Sebelum Fase 3, gunakan data lokal. Tunda akun, database, API, PSU, pengukuran GPU, prediksi suhu, dan rekomendasi pembelian.

## Aturan hitung

1. Baca satuan milimeter, simpan hitungan dalam sepersepuluh mm sebagai bilangan bulat. Tampilkan desimal dengan koma Indonesia. Jangan ubah data hilang, tak hingga, negatif atau unit tidak dikenali menjadi nol. Jangan bulatkan sebelum menentukan status.
2. Kenaikan kipas adalah selisih positif tinggi RAM terhadap 32 mm, minimal nol. Tinggi efektif adalah 168 mm ditambah kenaikan. Aturan ini khusus preset NH-D15 G2 di atas. Tawarkan 32 dan 35 mm saja. Tinggi 33 dan 34 mm adalah nilai uji.
3. Hitung dua kali, masing-masing untuk 170 mm (ASUS) dan 168,3 mm (pengukuran unit Noctua). Selisih = batas dikurangi tinggi efektif. Positif berarti “Ada celah”, nol “Bersentuhan”, negatif “Benturan”. Tampilkan kedua hasil bertanda. Bila kategori berbeda, pakai ringkasan “Perlu verifikasi”. Jangan merata-ratakan nilai.
4. Bila bidang wajib hilang atau tidak valid, tampilkan “Data belum lengkap” dan nama bidang tanpa hasil numerik palsu. Bila konfigurasi berbeda dari cakupan, tampilkan “Konfigurasi belum didukung”. Sertakan catatan toleransi fisik belum dimodelkan.
5. Untuk 35 mm, fokuskan kamera ke kipas dan panel. Tampilkan teks “Kipas naik 3 mm. Tinggi menjadi 171 mm.” dan aksi “Coba 32 mm”. Tombol itu hanya mengganti RAM. Tombol “Ulangi” juga mengembalikan kamera dan fokus ke awal.

## Aturan antarmuka dan 3D

- Gunakan bahasa Indonesia, angka tabular dan unit mm. Salin token dari panduan. Gunakan bidang gelap, teks terang, aksen oranye untuk ukuran dan pilihan aktif. Hindari glow, carousel otomatis dan halaman pembuka yang memblokir akses.
- Satu unit scene = 1 mm. Bila aset menggunakan meter, konversi satu kali saat impor dan uji satu ukuran acuan. Tetapkan transformasi rakitan terpasang terpisah dari transformasi animasi. Ukuran untuk penilaian selalu berasal dari data, bukan kotak pembatas visual.
- Satu pengendali kamera aktif pada satu waktu. Bersihkan timeline, event listener, dan sumber daya WebGL milik komponen saat unmount. Jangan memicu render React setiap frame. Hentikan loop saat adegan diam jika memungkinkan.
- Pertahankan kontrol HTML berlabel, fokus terlihat, navigasi keyboard, dan area sentuh minimum 44 px. Status harus terbaca dengan teks. Gunakan pengumuman sopan untuk perubahan hasil pilihan. Mode minim gerak melompati gerakan kamera. Sediakan ilustrasi statis dan hasil tabel saat WebGL gagal.
- Gunakan geometri prosedural atau aset dengan izin jelas. Gambar moodboard hanya acuan material. Jangan menyalin logo, situs referensi, atau menggunakan gambarnya sebagai tekstur produk.

## Verifikasi sebelum serah terima

Jalankan skrip lint, typecheck, test, dan build yang tersedia di repo. Untuk proyek baru, buat skrip tersebut pada Fase 0. Uji matriks di PLAN.md, tampilan 390 dan 1440 px, mode minim gerak, dan tanpa WebGL. Catat perintah, hasil, batas pengujian, dan perubahan file. Laporkan pengukuran perangkat fisik terpisah dari emulasi. Jangan mengklaim hasil uji atau deployment yang belum dijalankan.
