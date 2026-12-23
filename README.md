# Maha Health by Maha Digital

Aplikasi PWA untuk iPhone. Fitur utama: **foto makanan/minuman → AI langsung membaca gizinya** (kalori, protein, karbo, lemak, gula, garam, nilai sehat, dan saran pengganti). Ditambah langkah harian, rekam lari GPS (ekspor GPX), jurnal makan dengan evaluasi harian, dan jadwal gym.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Halaman aplikasi |
| `app.css` | Tampilan (font Plus Jakarta Sans, mode gelap otomatis) |
| `app.js` | Logika: kamera & hasil analisis foto, pedometer, GPS, ekspor GPX, evaluasi makanan, gym |
| `api/analyze.js` | Fungsi server (Vercel) yang mengirim foto ke AI (Gemini gratis, atau Claude) dan mengembalikan data gizi |
| `package.json` | Daftar library untuk fungsi server |
| `data.js` | Database makanan, gerakan gym, dan program latihan |
| `manifest.webmanifest` | Nama & ikon saat dipasang ke Layar Utama |
| `sw.js` | Service worker agar aplikasi bisa dibuka offline |
| `icons/` | Ikon aplikasi |
| `vendor/leaflet/` | Library peta |

## Cara memasang (Vercel, agar fitur foto AI aktif)

Fitur foto butuh **server kecil** yang menyimpan kunci API secara rahasia. Vercel menjalankannya gratis (paket Hobby, untuk pemakaian pribadi), dan AI-nya memakai **Google Gemini dengan kuota gratis**. Cloudflare Pages / GitHub Pages hanya bisa file statis: aplikasi tetap jalan, tapi foto masuk **mode contoh**.

### 1. Buat kunci API Gemini (gratis)
1. Buka **https://aistudio.google.com** > masuk dengan akun Google.
2. Klik **Get API key** > **Create API key** > salin kuncinya. Jangan taruh kunci ini di file aplikasi.
3. Tidak perlu kartu kredit. Kuota gratis punya batas harian (reset sekitar jam 14–15 WIB). Kalau habis, aplikasi menampilkan pesan "kuota habis".

Penting: di paket gratis, **foto dan teks yang dikirim boleh dipakai Google untuk meningkatkan produknya**. Jangan memotret hal pribadi selain makanan.

Pilihan berbayar: isi `ANTHROPIC_API_KEY` (Claude, dari console.anthropic.com, ± Rp 500–800 per foto) dan **jangan** isi `GEMINI_API_KEY`. Bila keduanya diisi, Gemini yang dipakai.

### 2. Upload ke Vercel
1. Buat repo GitHub (mis. `maha-health`) lalu upload isi folder ini (tanpa `node_modules`).
2. Di **https://vercel.com** > **Add New** > **Project** > pilih repo tadi > **Deploy** (Framework: *Other*, tanpa build command).
3. Proyek > **Settings** > **Environment Variables**, tambahkan:
   - `GEMINI_API_KEY` = kunci dari langkah 1 (**wajib**)
   - `GEMINI_MODEL` = opsional. Bawaan `gemini-flash-latest` (selalu model Flash terbaru). Isi nama lain bila Google mengganti nama model.
   - `APP_PASSCODE` = kode bebas, mis. `maha2026` (**disarankan**, agar orang lain yang tahu alamatnya tidak bisa memakai saldo Anda)
4. **Deployments** > titik tiga > **Redeploy** agar variabel terbaca.
5. Cek: buka `https://nama-proyek.vercel.app/api/analyze` → harus tampil `{"ok":true,"ready":true,"ai":"gemini:...",...}`.

Alternatif tanpa GitHub (perlu Node.js di laptop): di folder ini jalankan `npx vercel --prod`, lalu isi Environment Variables seperti di atas dan deploy ulang.

### 3. Pasang di iPhone
1. Buka alamat Vercel dengan **Safari** > **Bagikan** > **Tambahkan ke Layar Utama**.
2. Bila memakai `APP_PASSCODE`: tab **Hari ini** > **Profil & target** > isi **Kode akses AI** dengan kode yang sama.
3. Ketuk tombol kamera oranye di tengah menu bawah, foto makanan, lalu **Catat ke jurnal**.

Update aplikasi: push perubahan ke GitHub, Vercel otomatis deploy ulang.

## Tips foto
- Foto dari atas, seluruh piring dan gelas terlihat, cahaya cukup.
- Bila hasil kurang tepat, buka **Beri koreksi** (mis. "lelenya dibakar, nasi setengah, teh tawar") lalu **Analisis ulang**.
- Porsi tiap item bisa diubah (−/+ per ½ porsi) atau dijadikan 0 bila tidak dimakan.
- Angka gizi adalah perkiraan AI dari foto, bukan hasil laboratorium.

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
- Cara AI menilai makanan: teks `SYSTEM` di `api/analyze.js`.
- Setelah mengubah file, naikkan `CACHE` di `sw.js` (misal `maha-health-v5`) agar iPhone memuat versi baru.
