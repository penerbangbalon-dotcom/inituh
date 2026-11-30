# Orbit: perbaikan speaker, menu pengaturan, dan ikon

File baru: `ikon.js`, `ui7.js`, `tema7.css`.
File diubah: `index.html`, `app.js` (1 baris: fungsi `ic`), `ui2.js` (baris jam "Jangan ganggu").

## Speaker
Di APK tanpa `OrbitNative.setSpeaker` (atau di Chrome/PWA) tombol hanya menampilkan pesan.
Sekarang jalur suara diganti dengan membuka ulang mikrofon "Speakerphone" / "Headset earpiece" / headset.
Panggilan suara mulai di telinga, panggilan video di speaker. Tidak perlu APK baru atau SQL.

## Menu pengaturan
Layar "Notifikasi & suara" disusun ulang, pilihan perangkat selebar kartu, jam "Jangan ganggu" pas di layar,
sakelar baru, pesan melayang (toast) tidak lagi berbentuk lingkaran, lembar pengaturan tidak tertutup judul.

## Ikon
Ikon garis di `ikon.js` untuk bilah bawah dan menu pengaturan.

## Cara memasang
Unggah semua file ke GitHub (Vercel memperbarui otomatis), lalu tutup penuh aplikasi dan buka lagi.
