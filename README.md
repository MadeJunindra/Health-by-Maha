# Maha Health by Maha Digital

Aplikasi PWA untuk iPhone: langkah harian, rekam lari dengan GPS (ekspor GPX), daftar makanan, latihan, dan pencapaian hari ini.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Halaman aplikasi |
| `app.css` | Tampilan (font Plus Jakarta Sans, mode gelap otomatis) |
| `app.js` | Logika: pedometer, GPS, ekspor GPX, evaluasi makanan, gym |
| `data.js` | Database makanan, gerakan gym, dan program latihan |
| `manifest.webmanifest` | Nama & ikon saat dipasang ke Layar Utama |
| `sw.js` | Service worker agar aplikasi bisa dibuka offline |
| `icons/` | Ikon aplikasi |
| `vendor/leaflet/` | Library peta |

## Cara memasang di iPhone

GPS dan sensor langkah **wajib lewat HTTPS**, jadi folder ini harus di-hosting dulu. Rekomendasi: **Cloudflare Pages** (gratis, tanpa watermark/banner).

1. Daftar gratis di **https://dash.cloudflare.com/sign-up**.
2. Menu **Workers & Pages** > **Create** > tab **Pages** > **Upload assets** (Drag and drop your files).
3. Nama proyek: `maha-health`, lalu seret folder `maha-health` > **Deploy site**.
   Alamatnya: `https://maha-health.pages.dev` (bila nama sudah dipakai, Cloudflare menambah akhiran).
4. Di iPhone, buka alamat itu dengan **Safari**.
5. Ketuk **Bagikan** > **Tambahkan ke Layar Utama** > **Tambah**.
6. Buka **Maha Health** dari Layar Utama. Tampil layar penuh, tanpa bilah alamat.

Update aplikasi: di proyek Cloudflare Pages > **Create new deployment** > seret folder lagi.

Alternatif tanpa watermark: **GitHub Pages** (repo publik > Settings > Pages > Deploy from branch `main` / root) dengan alamat `https://username.github.io/maha-health/`.

Domain sendiri (mis. `health.mahadigital.com`): Cloudflare Pages > proyek > **Custom domains**.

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

- Target langkah, kalori, dan berat badan: di aplikasi, tab **Hari ini** > **Profil & target**.
- Daftar makanan: `MH_FOODS` di `data.js` (`[nama, kategori, porsi, kkal, protein, karbo, lemak, gula, natrium, nilai 0–4, flag]`). Makanan juga bisa ditambah langsung dari aplikasi.
- Gerakan gym: `MH_EX`. Isi sesi latihan: `MH_SESS`. Program mingguan: `MH_PROGRAMS` (semuanya di `data.js`). Jadwal per hari juga bisa diatur dari aplikasi.
- Setelah mengubah file, naikkan `CACHE` di `sw.js` (misal `maha-health-v3`) agar iPhone memuat versi baru.
