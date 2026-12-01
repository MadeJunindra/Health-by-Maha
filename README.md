# Maha Health by Maha Digital

Aplikasi PWA untuk iPhone: langkah harian, rekam lari dengan GPS (ekspor GPX), daftar makanan, latihan, dan pencapaian hari ini.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Halaman aplikasi |
| `app.css` | Tampilan (font Plus Jakarta Sans, mode gelap otomatis) |
| `app.js` | Logika: pedometer, GPS, ekspor GPX, makanan, latihan |
| `manifest.webmanifest` | Nama & ikon saat dipasang ke Layar Utama |
| `sw.js` | Service worker agar aplikasi bisa dibuka offline |
| `icons/` | Ikon aplikasi |
| `vendor/leaflet/` | Library peta |

## Cara memasang di iPhone

GPS dan sensor langkah **wajib lewat HTTPS**, jadi folder ini harus di-hosting dulu. Cara termudah (gratis):

1. Di komputer, buka **https://app.netlify.com/drop**.
2. Seret folder `maha-health` ke halaman itu. Anda akan mendapat alamat seperti `https://nama-acak.netlify.app`.
3. Di iPhone, buka alamat itu dengan **Safari**.
4. Ketuk tombol **Bagikan**, lalu **Tambahkan ke Layar Utama**, lalu **Tambah**.
5. Buka **Maha Health** dari Layar Utama, bukan dari Safari.

Alternatif: GitHub Pages atau Vercel. Hosting apa pun yang memakai HTTPS bisa dipakai.

## Izin yang diminta

- **Sensor gerak** (Gerakan & Orientasi) saat menekan *Mulai hitung langkah*.
- **Lokasi** saat membuka tab *Lari*. Pilih **Izinkan Saat Menggunakan App**.

Bila izin pernah ditolak: Pengaturan > Privasi & Keamanan > Layanan Lokasi > Situs Web Safari.

## Batasan PWA di iOS

- GPS dan langkah **hanya merekam selama aplikasi terbuka di layar**. Aplikasi meminta layar tetap menyala saat berlari. Jangan kunci layar dan jangan pindah aplikasi. Bila terputus, lari bisa dilanjutkan saat aplikasi dibuka lagi.
- Pedometer memakai sensor HP sendiri, jadi akurasinya di bawah aplikasi Health/Apple Watch.
- Data tersimpan di HP (penyimpanan lokal aplikasi). Ekspor GPX secara berkala sebagai cadangan.

## Ekspor ke Strava

Riwayat lari > **Ekspor GPX** > lembar Bagikan iOS > **Simpan ke File**.
Lalu di browser buka strava.com > tombol **+** > **Unggah aktivitas** > **File**, dan pilih file `.gpx` tadi.
(Aplikasi Strava di iPhone tidak menerima unggahan file, jadi gunakan situs web Strava.)

## Mengubah isi

- Target langkah: `GOAL` di `app.js`.
- Daftar makanan: array `FOODS` di `app.js` (`[nama, kkal, 0=boleh 1=batasi 2=hindari]`).
- Latihan: array `EXS` di `app.js`.
- Setelah mengubah file, naikkan `CACHE` di `sw.js` (misal `maha-health-v2`) agar iPhone memuat versi baru.
