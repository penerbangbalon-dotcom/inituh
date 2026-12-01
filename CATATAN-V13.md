# Orbit v13

File baru: `ui8.js`, `tema8.css`, `android/.../Mutes.java`.
File diubah: `index.html`, `app.js`, `notif.js`, `sw.js`, `ui.js`, `ui6.js`, `tema6.css`, `Notifier.java`, `NotifActionReceiver.java`, `MainActivity.java`, `build.gradle` (versi 2.3).

## Cara memasang
1. Unggah SEMUA isi folder ke GitHub (termasuk `android` dan `.github`). Vercel memperbarui web.
2. GitHub > Actions > "Bangun APK Orbit" selesai (centang hijau), lalu pasang APK 2.3 dari Releases. Tidak perlu SQL baru.
3. Tutup penuh Orbit lalu buka lagi.

## Perubahan
- Notifikasi: Balas, Senyapkan, Hapus. Tarik notifikasi ke bawah bila tombol belum terlihat. "Tandai sudah dibaca" diganti "Senyapkan".
  Di Chrome/PWA Android hanya dua tombol pertama yang ditampilkan browser.
- Tambah kontak ada di dalam menu Kontak.
- Kamera: bingkai "Utuh" (tanpa potongan) sebagai bawaan, bisa diubah ke "Penuh".
- Tema: Pengaturan > Tema & tampilan > Galaxy Permen.

## v14
Kamera: gambar "play" sebelum kamera menyala dihilangkan (`ui6.js`, `tema6.css`, `MainActivity.java`).

## v15
Menu baru "Media & unduhan" (menu titik tiga di daftar obrolan dan di dalam obrolan), serta "Unduh" saat pesan media ditekan lama (`ui8.js`, `tema8.css`). Tidak perlu SQL atau APK baru khusus untuk fitur ini.

## v16
- Seru bareng (menu titik tiga di obrolan, atau lampiran > Seru): Kanvas Bareng, Tic-tac-toe, Suit, Stiker Wajah Planet, Peliharaan Orbit.
- Orbit Teman: tombol planet di atas daftar obrolan, atau menu titik tiga.
- Tanpa SQL baru. Kanvas dan permainan butuh kedua orang membuka ruang bersamaan (pengajak harus di ruang untuk permainan).
- Susunan Orbit, skor, nama peliharaan tersimpan di perangkat masing-masing.
- Di GitHub, unggah isi folder `inituh-main` (kurang dari 100 file), termasuk folder tersembunyi `.github`.

## v17
Tic-tac-toe dan Suit kini punya musik latar dan efek suara (bisa dimatikan terpisah). Dibuat dengan Web Audio, tanpa file tambahan. File diubah: `ui8.js`, `tema8.css`.
