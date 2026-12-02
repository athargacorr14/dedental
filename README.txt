DE DENTAL METLAND CIBITUNG — WEBSITE FRONTEND

File:
- index.html   : struktur halaman
- style.css    : tampilan (tema emerald & gold)
- script.js    : interaksi, smooth scroll (Lenis) & animasi scroll
- antigravity.css / antigravity.js : tema "Antigravity" (lapisan di atas style.css)
    · partikel melayang naik & membentuk pusaran di sekitar kursor (klik = gelombang)
    · foto, badge & bola 3D melayang dengan bayangan di bawahnya, ikut gerak kursor
    · ikon, judul hero & watermark footer mengambang perlahan
    · untuk kembali ke tema lama: hapus <link antigravity.css>, <script antigravity.js>
      dan <canvas id="ag-field"> di index.html
- assets/      : logo & foto klinik
- manifest.webmanifest : agar website bisa "ditambahkan ke layar utama" HP
- robots.txt   : izin untuk mesin pencari
- _cadangan-desain-dinding-hijau/ : cadangan desain alternatif "dinding hijau" (tidak dipakai)

Fitur konversi:
- "Cek Keluhan" (setelah Layanan): pilih keluhan → rekomendasi perawatan → tombol
  "Buat janji untuk ini" otomatis mengisi kolom Keperluan di formulir, atau tanya via WhatsApp.
  Teks rekomendasi bisa diubah di script.js (bagian DATA pada fungsi finder).
- Tombol "Konsultasi" di kartu layanan juga otomatis memilih layanan di formulir.
- Bilah aksi cepat di HP (WhatsApp + Buat Janji), tersembunyi saat formulir sedang terlihat.
- SEO: meta Open Graph (pratinjau saat link dibagikan) + data terstruktur "Dentist" untuk Google.
  Setelah punya domain: ubah og:image & image di JSON-LD jadi URL lengkap, tambahkan telepon & alamat jalan.

Cara menjalankan:
1. Buka folder di VS Code.
2. Jalankan index.html dengan Live Server (atau buka langsung di browser).

Animasi scroll:
- Smooth scroll (Lenis, via CDN). Bila CDN gagal, scroll biasa tetap berfungsi.
- Hero memudar & bergeser (tanpa 3D), marquee mengikuti kecepatan/arah scroll.
- Teks "manifesto" menyala per kata saat di-scroll.
- Parallax foto, badge "Your Smile · Our Care" berputar, tirai section Fasilitas, kartu Booking membesar,
  garis Alur Kunjungan terisi, watermark footer bergeser.
- Semua animasi otomatis dimatikan bila pengguna memilih "reduce motion".

Catatan sebelum website dipublikasikan:
- Isi CONFIG di bagian atas script.js: whatsapp (format 628xxx tanpa +), instagram, tiktok, facebook.
- Foto hero, tentang kami, dokter & fasilitas 02–05 dari Unsplash adalah ilustrasi. Ganti dengan foto asli DE DENTAL bila ada.
- Nama dokter, jadwal, jam operasional, dan testimoni masih contoh — ganti dengan data asli.
- Jawaban FAQ bersifat umum; sesuaikan dengan kebijakan klinik.
- Lokasi diarahkan ke pencarian Google Maps "DE Dental Metland Cibitung"; verifikasi pin alamat sebelum publikasi.
