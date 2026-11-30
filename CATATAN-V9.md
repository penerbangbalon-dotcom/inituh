# Orbit v9 — yang berubah

1. **Notifikasi pesan** (APK dan web): tombol **Balas** (ketik langsung), **Hapus** (pesan disembunyikan di perangkat ini), **Tandai sudah dibaca** (centang biru terkirim ke pengirim).
   - Android: `Notifier.java`, `NotifActionReceiver.java` (baru), `HeadlessSend.java`, `AndroidManifest.xml`.
   - Server: `api/push.js` kini mengirim `mid` (id pesan). Web: `sw.js`, `notif.js`.
2. **Menu emoji**: bar reaksi di menu pesan dibuat ulang (selalu terlihat) + tombol ＋ untuk semua emoji; tombol 😊 baru di kolom ketik. (`ui4.js`, `tema.css`)
3. **Status ala WhatsApp**: cincin per status, "Status saya" dengan tombol +, "Pembaruan terbaru" / "Sudah dilihat", tombol pensil + kamera, penampil layar penuh, balas / reaksi emoji / komentar, dan **tambah musik**. (`ui4.js`, `tema.css`)

## Cara memasang
1. Supabase → SQL Editor → jalankan **`perbaikan-status-v9.sql`** (musik + balasan status).
2. Unggah ulang proyek ke GitHub/Vercel (file baru: `ui4.js`, `perbaikan-status-v9.sql`).
3. APK: build ulang (versi 2.1) agar tombol notifikasi Android aktif. Tanpa APK baru, tombol hanya ada di versi web.

## Tambahan: musik bawaan (folder `musik/`)
- 8 lagu instrumental orisinal buatan sendiri (bebas hak cipta), ±2,7 MB total, di folder `musik/`.
- Status hanya menyimpan `preset:<id>` — tidak memakai Storage Supabase. Browser/APK menyimpan file (cache 1 tahun lewat `vercel.json`).
- Lagu dari file HP tetap bisa dipilih (maks. 5 MB, dan itu yang memakai Storage Supabase).
