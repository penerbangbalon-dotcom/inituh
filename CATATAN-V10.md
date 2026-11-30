# Orbit v10 — yang berubah

File baru: `ui5.js`, `tema5.css` (sudah dipasang di `index.html`).
File diubah: `index.html`, `app.js` (1 baris), `MainActivity.java`, `HeadlessSend.java`, `build.gradle` (versi 2.2).

## 1. Tombol panggilan (Speaker, Video, Senyapkan, Lainnya, Bagikan)
- Penyebab "tidak berfungsi": panel tombol ditulis ulang setiap `showCall()` dipanggil, sehingga ketukan yang sedang berlangsung bisa hilang. Sekarang isi panel dipertahankan bila tidak berubah (`ui5.js`).
- Senyapkan / Kamera / Speaker kini memberi umpan balik (toast + getar singkat) dan mengubah trek audio di semua sambungan.
- **Speaker (APK)**: mode audio Android diset ke mode komunikasi dan, di Android 12+, memakai `setCommunicationDevice`. Setelah panggilan selesai mode dikembalikan ke normal. **Perlu APK baru (2.2).**
- Di browser tanpa dukungan pilihan keluaran suara, tombol Speaker memberi tahu apa yang perlu dilakukan.

## 2. Balas dari notifikasi
- Mode latar (`?orbitbg=1`) sekarang tidak memuat seluruh aplikasi, hanya sesi login, sehingga balasan terkirim lebih cepat dan lebih jarang gagal.
- Skrip balasan tidak lagi bisa berjalan dua kali (pesan ganda) bila halaman memanggil `onPageFinished` berulang.
- Tombol Balas / Hapus / Tandai dibaca hanya ada di APK 2.1 ke atas. **Pasang APK 2.2 lalu coba lagi.** Bila balasan gagal, muncul notifikasi "Balasan gagal terkirim".

## 3. Stiker & kolom ketik
- Tombol stiker tidak terlihat karena ikonnya dibuat sebelum path-nya terdaftar (ikon kosong, tidak pernah diisi ulang). Diperbaiki, dan ikon stiker kini berbeda dari ikon emoji.
- Kolom ketik kini `textarea` ala WhatsApp: membesar ke bawah sampai ±6 baris lalu bisa di-scroll. Di HP, Enter = baris baru; di komputer, Enter = kirim, Shift+Enter = baris baru. Tombol kirim tidak menutup keyboard.
- Susunan baru: [emoji · stiker · ketik · lampiran] di dalam satu kapsul, tombol mikrofon/kirim bulat di kanan.

## 4. Status
- Layar Status: deretan kartu (pratinjau foto/video/teks, cincin di pojok, nama di bawah), kartu pertama "Tambah status" / "Status saya", lalu daftar "Pembaruan terbaru" dan "Sudah dilihat".
- Cincin status pada foto profil teman di daftar obrolan, header obrolan, dan kontak. Cincin berputus per status, berwarna neon bila belum dilihat dan abu-abu bila sudah.
- Ketuk foto bercincin untuk langsung membuka status tanpa ke menu Status. Foto tanpa cincin tetap membuka profil.

## 5. Tampilan tombol
- Tombol utama, ikon, chip, tombol melayang, tombol kirim/mikrofon, menu lampiran, bilah bawah (pil bercahaya pada tab aktif), dan panel panggilan dibuat lebih modern dengan gaya kaca + neon Orbit.

## Cara memasang
1. Unggah ulang proyek ke GitHub/Vercel (tidak perlu SQL baru).
2. Bangun APK baru (versi 2.2) lewat GitHub Actions agar Speaker dan tombol notifikasi aktif.
3. Muat ulang aplikasi (tutup penuh lalu buka) supaya `ui5.js` dan `tema5.css` terpakai.

## 6. Kamera dalam obrolan (`ui6.js`, `tema6.css`)
- Tombol kamera di kolom ketik (hilang saat sedang mengetik, seperti WhatsApp) dan item "Kamera" di menu lampiran.
- Mode **Foto** dan **Video** (maks. 60 detik, suara ikut), tombol galeri, ganti kamera depan/belakang.
- Pengaturan: flash (lampu kamera belakang bila didukung, layar putih untuk kamera depan), pewaktu 3/10 detik, garis bantu, kecerahan.
- 14 filter ala TikTok: Asli, Cerah, Halus, Hangat, Dingin, Retro, Drama, Pudar, Mono, Noir, Neon, Cyber, Senja, Mimpi. Pilih di deretan bawah atau geser layar kiri/kanan. Filter ikut tersimpan di foto dan video.
- Setelah ambil: layar tinjau dengan Ulangi / Kirim. Pengiriman memakai jalur unggah yang sama dengan lampiran (maks. 20 MB).
- Tidak perlu APK baru: izin kamera dan mikrofon sudah ada.
