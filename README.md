# Orbit

Aplikasi chat web: kode unik, foto profil, kirim foto/dokumen/video (maks. 20 MB), dan ajakan panggilan lewat Jitsi.

## Isi folder
- `index.html`, `style.css`, `app.js` : aplikasi (tanpa proses build)
- `database/schema.sql` : skema dasar (sudah dijalankan sebelumnya)
- `database/update.sql` : tambahan untuk foto profil dan file (**jalankan dulu**)

## Langkah pemasangan
1. **Supabase**: SQL Editor > New query > tempel isi `database/update.sql` > Run.
2. **GitHub**: buat repository baru, klik *Add file > Upload files*, tarik semua isi folder ini (termasuk folder `database`), lalu *Commit changes*.
3. **Vercel**: *Add New > Project*, pilih repository tadi. Framework: **Other**. Kosongkan Build Command, lalu *Deploy*.
4. **Supabase**: Authentication > URL Configuration > isi *Site URL* dengan alamat Vercel.

Setiap kali file di GitHub diubah, Vercel otomatis memperbarui aplikasi.

## Fitur notifikasi & pengaturan
- Tombol ⚙️ di pojok kanan atas daftar obrolan: izin notifikasi, suara pesan, nada dering (3 pilihan), volume.
- Notifikasi muncul untuk pesan baru, undangan pertemanan, dan penerimaan undangan. Panggilan masuk menampilkan layar Terima/Tolak dengan nada dering.
- Panggilan suara & video langsung di dalam aplikasi (WebRTC, file `calls.js`), tanpa Jitsi. Penghubung memakai tabel `call_signals` + Supabase Realtime (**jalankan `perbaikan-panggilan.sql` dulu**). Untuk jaringan yang ketat, isi `TURN` di bagian atas `calls.js`.
- Notifikasi saat aplikasi tertutup memakai Web Push (lihat bagian di bawah).
- File tambahan: `notif.js`. SQL perbaikan: `perbaikan-profil.sql`, `perbaikan-izin.sql`.

## Panggilan grup & cadangan notifikasi
- Menu Kontak > tombol "Panggilan grup": pilih sampai 4 teman (maks. 5 orang), suara atau video. Peserta tidak harus saling berteman, cukup sama-sama diundang.
- Panggilan, pesan, dan undangan teman dicek berkala (2-4 detik) sebagai cadangan bila Realtime Supabase tidak sampai.
- Jalankan ulang `perbaikan-panggilan.sql` (aman diulang) agar tabel `call_signals` mendukung grup.

## Server TURN (agar suara tersambung di jaringan seluler)
Buka `config.js`, ikuti petunjuk di dalamnya (daftar gratis di metered.ca, tempel alamat kredensial di `ORBIT_TURN_API`), lalu unggah ulang ke GitHub.

## Notifikasi saat aplikasi tertutup (Web Push)
Perlu 3 langkah satu kali:
1. **Vercel** > Settings > Environment Variables, isi: `VAPID_PUBLIC` (sama dengan `ORBIT_VAPID` di `config.js`), `VAPID_PRIVATE`, `VAPID_SUBJECT` (mis. `mailto:emailanda@gmail.com`), `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (kunci *service_role*, rahasia), `PUSH_SECRET`. Lalu **Redeploy**.
2. **Supabase** > SQL Editor: tempel `perbaikan-push.sql`, ganti `v_url` dan `v_secret`, Run.
3. Buka Orbit di tiap perangkat, Pengaturan > Aktifkan notifikasi.
Di iPhone, Orbit harus dipasang dulu ke Layar Utama (Bagikan > Tambah ke Layar Utama).

## Cek & uji notifikasi (jika belum muncul saat aplikasi ditutup)
1. Buka `https://ALAMAT-VERCEL-ANDA/api/push` di browser: semua nilai harus `true` (terutama `pasangan_kunci_cocok` dan `supabase_terhubung`). `VAPID_SUBJECT` yang salah ketik (mis. `mailtoxxx@gmail.com`) kini diperbaiki otomatis.
2. Di HP yang akan diuji: Pengaturan > Aktifkan > **Uji notifikasi**. Hasilnya menyebut berapa perangkat yang menerima, atau kode galat dari layanan push.
3. Bila `supabase_terhubung` bernilai `false` dengan galat 403/42501: jalankan `perbaikan-push-izin.sql` di Supabase, dan pastikan `jenis_kunci_supabase` bertuliskan "benar".
4. Bila "tidak menemukan perangkat terdaftar": jalankan `perbaikan-push.sql`, lalu `diagnosa-push.sql` (blok 1-3) di Supabase.
Hemat daya Android: pada HP tertentu (Xiaomi, Oppo, Vivo, Samsung) setel baterai Chrome/Orbit ke "Tanpa batasan".

## Pesan suara
Tombol mikrofon di sebelah kolom pesan (muncul saat kolom kosong): ketuk untuk merekam, ikon tempat sampah untuk batal, panah hijau untuk kirim. Disimpan di bucket `files` (tidak perlu SQL baru). Rekaman Android/Chrome berformat WebM, iPhone M4A; iPhone lama (di bawah iOS 18.4) belum bisa memutar WebM.

## APK Android (native, dengan panggilan layar penuh)
Folder `android/` adalah aplikasi Android: membuka Orbit di WebView, menerima pesan & panggilan lewat Firebase Cloud Messaging (FCM). Panggilan masuk berdering dan tampil layar penuh walau HP terkunci (Android 14+: izinkan "Layar penuh" bila diminta).
Yang perlu disiapkan sekali:
1. Supabase > SQL Editor: jalankan `perbaikan-fcm.sql`.
2. Vercel > Environment Variables: `FIREBASE_SERVICE_ACCOUNT` = seluruh isi file JSON kunci server dari Firebase (Project settings > Service accounts > Generate new private key). Lalu Redeploy.
3. Unggah SEMUA isi folder ini ke GitHub (termasuk `.github`, `android`, `vercel.json`).
4. GitHub > Actions > **Bangun APK Orbit** > Run workflow. Hasil: Releases > "Orbit APK terbaru" (unduh dari HP).
Cek: buka `/api/push` — `firebase_oauth_ok` harus `true`; setelah APK dipasang dan masuk akun, `jumlah_android_terdaftar` bertambah. Di APK, Pengaturan > "Uji notifikasi" mengirim ke HP itu.
`android/app/google-services.json` milik proyek Firebase `orbit-ccea2` (paket `id.orbit.obrolan`). Kunci tanda tangan APK: `android/orbit.jks`.

## Pembaruan: tampilan neon + fitur baru
Tampilan baru mengikuti logo Orbit (biru tua, cyan, ungu) dengan bubble neon untuk tema Gelap dan Terang (Pengaturan > Tema). Posisi menu tidak berubah; ditambah satu tab **Panggilan**.

**Pasang (urutan penting):**
1. Supabase > SQL Editor: jalankan `perbaikan-fitur-baru.sql` (aman diulang). Tanpa ini, pesan biasa tetap jalan, tetapi balas/hapus/lokasi/kontak/status/terakhir dilihat/riwayat panggilan akan menampilkan pesan galat.
2. Unggah SEMUA isi folder ini ke GitHub (menimpa file lama). Vercel otomatis memperbarui web.
3. APK: karena `android/` berubah (izin lokasi), GitHub Actions otomatis membangun APK baru; unduh dari Releases > "Orbit APK terbaru" lalu pasang di atas yang lama.

**Fitur:**
- Balas pesan & hapus pesan: tekan lama sebuah pesan (di komputer: klik kanan). Pilihan: Balas, Salin, Hapus untuk saya, Hapus untuk semua orang (hanya pesan milik sendiri). Ketuk kutipan balasan untuk melompat ke pesan asli.
- "mengetik…", online, dan "terakhir dilihat" di judul obrolan dan daftar obrolan. Bisa disembunyikan di Pengaturan (berlaku timbal balik).
- Ikon klip: Foto/File, Lokasi (kartu peta + tombol "Buka di Peta"), dan Kontak (kirim kontak temanmu atau "Kontak saya"; penerima bisa langsung "Tambah teman").
- Status ("Sibuk", "Di kantor", dll.) diatur di tab Profil, tampil di tab Kontak.
- Tab Panggilan: masuk, keluar, tak terjawab, ditolak, durasi, tombol telepon balik, dan badge merah untuk panggilan tak terjawab.
- Ketuk foto profil mana pun (daftar, kontak, judul obrolan) untuk melihatnya besar.
- Ikon aplikasi, ikon PWA, dan ikon APK sudah diganti dengan logo baru.

## Tampilan baru ala WhatsApp (tema.css + ui.js)
- Menu titik tiga di daftar obrolan: Panggilan grup, Tambah teman, Pesan berbintang, Baca semua, Diarsipkan, Tema & tampilan, Pengaturan, Keluar.
- Menu titik tiga di obrolan: Info kontak, Cari, Favorit, Bisukan notifikasi, Tema obrolan, Bersihkan obrolan, Laporkan, Blokir. Menu kini selalu tampil di atas bubble dan menutup bila ketuk di luar.
- Tekan lama sebuah obrolan untuk memilih (favorit/pin, bersihkan, bisukan, arsipkan). Tombol bulat obrolan baru ada di kanan bawah.
- Tekan lama sebuah pesan: Balas, Salin, Beri bintang, Teruskan, Hapus.
- Tema & tampilan: 7 warna (Orbit Neon, Samudra, Hutan, Senja, Sakura, Galaksi, Hitam Pekat) x mode Gelap/Terang/Otomatis, 6 latar obrolan, ukuran teks, gaya gelembung.
- Favorit, arsip, bisukan, bintang, dan pembersihan obrolan tersimpan di perangkat ini saja (localStorage). Bisukan hanya menahan notifikasi di dalam aplikasi.
- File baru: `tema.css`, `ui.js`. Tidak perlu SQL baru.
- Ubah nama kontak: Info kontak > "Ubah nama kontak", atau menu ⋮ di obrolan, atau tekan lama obrolan lalu ⋮. Nama panggilan hanya tersimpan di perangkat ini dan tidak terlihat oleh teman.

## Batch 2 (tema neon, geser balas, kunci PIN)
- Balas pesan: geser pesan ke kanan (tombol Balas di menu tekan-lama dihapus).
- Tema baru: Biru & Pink, Biru Neon, Hijau Neon. Warna gelembung bisa dipilih terpisah dari tema (Biru neon, Pink neon, Hijau neon, Biru-Pink).
- Animasi pesan baru (Pop / Meluncur) dan bingkai avatar (Cahaya / Cincin).
- Privasi & keamanan: kunci aplikasi dengan PIN 4-6 angka (kunci otomatis Langsung / 1 / 5 menit) dan Chat Terkunci. PIN hanya tersimpan di perangkat; keluar dari akun mereset kunci.

## Batch 2b (butuh perbaikan-batch2.sql + build APK ulang untuk unduh native)
- SQL: jalankan `perbaikan-batch2.sql` sekali di Supabase (reaksi, ubah, sematkan, pesan sementara, sinkron pengaturan, Status, stiker).
- Reaksi emoji, ubah pesan (15 menit), sematkan pesan, pesan sementara (24 jam / 7 hari / 90 hari).
- Sinkron pengaturan antar perangkat: favorit, arsip, bisukan, nama kontak, bintang, tema.
- Link undangan `https://orbit-obrolan.vercel.app/?add=KODE` (menu ⋮ > Undang teman, atau di tab Tambah).
- Status 24 jam: foto/video (durasi putar maks. 30/60/90 detik), teks berlatar neon, daftar yang melihat. Media status di bucket `stories`, otomatis dihapus pemilik setelah kedaluwarsa.
- Stiker bawaan Orbit dan stiker buatan sendiri dari foto.
- Foto/video di chat tampil sebagai thumbnail; ketuk untuk membuka penampil dengan tombol Unduh. Unduh native (folder Download/Orbit) butuh APK baru; di browser memakai unduhan biasa.
- Android: DownloadManager + berbagi + deep link undangan (folder android/ berubah, jadi APK dibangun otomatis oleh GitHub Actions).

## Batch 3 (balas dari notifikasi, hub Pengaturan)
- Balas dari notifikasi (APK): notifikasi pesan punya tombol "Balas". Balasan dikirim lewat WebView tak terlihat yang memuat Orbit dengan sesi login yang sama (`ReplyReceiver`, `HeadlessSend`, `quickReply()` di ui2.js). Butuh APK baru.
- Pengaturan ala WhatsApp (`hubOpen()`): Akun & privasi, Obrolan, Notifikasi, Penyimpanan & data, Undang teman, Bantuan, Keluar.
- Baru: tanda sudah dibaca (on/off), kontak diblokir + buka blokir, jangan ganggu (jam), getar, pratinjau pesan, bisukan 8 jam / 1 minggu / selalu, unduh otomatis media (Selalu / Wi-Fi / Jangan), kualitas foto kirim, ekspor obrolan, bersihkan cache.
- Judul layar utama sekarang "Orbit".

## Layar panggilan ala WhatsApp (ui3.js)
- Tombol kecilkan (kiri atas) mengubah panggilan menjadi bilah hijau mengambang; ketuk untuk kembali.
- Tombol tambah peserta (kanan atas): ajak teman lain saat panggilan berjalan (maks. 5 orang). Butuh `perbaikan-panggilan-tambah.sql`.
- Avatar besar dan panel 6 tombol: Speaker, Video (nyala/mati kamera atau ubah suara jadi video), Senyapkan, Lainnya (tambah peserta, ganti kamera, keluaran suara, kirim pesan), Bagikan (berbagi layar bila didukung), Akhiri.
- Speaker memakai `OrbitNative.setSpeaker` (APK baru) atau pemilih keluaran suara di browser.
