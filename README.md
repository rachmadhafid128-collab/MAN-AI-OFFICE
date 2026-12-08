# MAN AI Office

MVP ruang misi untuk halaman kantor 3D. Berkas teks bisa ditempel/diunggah, hasil bisa ditinjau dan diedit sebelum dipakai.

## Mode pemrosesan

- **Lokal:** berjalan di browser, tanpa panggilan model.
- **Google Gemini (bawaan):** halaman mengirim instruksi dan materi ke `/api/mission`; `server.js` memanggil REST `generateContent` Gemini. Kunci hanya dibaca backend dari `GEMINI_API_KEY` dan tidak pernah dikirim ke browser.
- **OpenAI — GPT-4.1 mini (opsional, jalur lama):** masih tersedia bila `OPENAI_API_KEY` diisi dan `MISSION_PROVIDER=openai` (atau permintaan memakai `provider:"openai"`).

**Peringatan model lama:** dokumentasi OpenAI saat diperiksa mencantumkan `gpt-4.1-mini` sebagai deprecated. Jalur itu dibiarkan hanya karena permintaan pengguna; ketersediaan harus diuji di akun API dan tidak ada fallback otomatis.

## Konfigurasi Gemini

`server.js` memakai endpoint resmi `https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent` dengan header `x-goog-api-key`. Model default `gemini-3.5-flash-lite` (varian Flash-Lite: biaya/latensi terendah, cocok untuk ringkas, ekstrak tindakan, draf, dan analisis). Ganti lewat `GEMINI_MODEL`.

Untuk melihat model yang benar-benar bisa dipanggil kunci-mu (angka resmi, bukan tebakan):

```sh
GEMINI_API_KEY='…' npm run models
```

Variabel yang dibaca server:

| Variabel | Wajib | Catatan |
| --- | --- | --- |
| `GEMINI_API_KEY` | ya | dibuat di Google AI Studio (aistudio.google.com/apikey); kunci baru sejak 28 Mei 2026 berupa *authorization key* yang terikat akun |
| `APP_ACCESS_TOKEN` | ya | kode akses sederhana untuk halaman; bukan API key |
| `GEMINI_MODEL` | tidak | default `gemini-3.5-flash-lite` |
| `ALLOWED_ORIGINS` | tidak | wajib diisi bila frontend GitHub Pages memanggil backend di host lain (dipisah koma) |
| `RATE_LIMIT_PER_MINUTE` | tidak | default 10 permintaan/menit per alamat IP |
| `MAX_OUTPUT_TOKENS` | tidak | default 3000 |
| `GEMINI_API_URL` | tidak | hanya untuk uji mock/local |

Catatan kuota: halaman rate limit resmi Google mengarahkan pengguna ke dashboard AI Studio untuk melihat batas aktif, dan menyatakan batas dapat berubah; angka per model tidak lagi diterbitkan sebagai tabel statis. Batas dihitung **per project**, bukan per kunci, dan kuota harian direset tengah malam waktu Pasifik. Melewati RPM/TPM/RPD menghasilkan `429 RESOURCE_EXHAUSTED`, yang sudah dipetakan ke pesan "Batas kuota Gemini tercapai".

Catatan kebijakan data: pada **tier gratis**, Google dapat memakai prompt dan respons untuk meningkatkan produknya (termasuk peninjauan manusia). Pada **layanan berbayar** data tidak dipakai untuk peningkatan produk, dan untuk pengguna di EEA/Swiss/Inggris Raya ketentuan layanan berbayar berlaku termasuk saat memakai kuota gratis. Jangan mengirim materi sensitif lewat tier gratis.

Menjalankan lokal:

```sh
export GEMINI_API_KEY='nilai dari pengelola rahasia'
export APP_ACCESS_TOKEN='kode akses acak khusus aplikasi'
npm start
```

Buka `http://localhost:3000`, pilih mesin **Google Gemini · Flash**, lalu isi **kode akses backend**. Kolom itu bukan API key; nilainya tidak disimpan di riwayat maupun log server.

## Menjalankan lokal

Perlu Node.js 20 atau lebih baru. Siapkan environment rahasia di shell/server (jangan taruh nilainya di source atau Git):

```sh
export OPENAI_API_KEY='nilai dari pengelola rahasia OpenAI'
export APP_ACCESS_TOKEN='kode akses acak khusus aplikasi'
npm start
```

Buka `http://localhost:3000`. Pilih mode OpenAI dan masukkan `APP_ACCESS_TOKEN` pada kolom kode akses aplikasi. Kolom itu bukan API key OpenAI; isinya tidak disimpan di riwayat browser atau dicatat server. Jika variabel belum diset, endpoint memberi pesan konfigurasi yang jelas. Gunakan secret manager/env vars dari host untuk deployment.

`GET /api/health` memberi status konfigurasi non-rahasia. Jangan membuka endpoint backend tanpa perlindungan di internet: set `APP_ACCESS_TOKEN` dan batasi akses server di lapisan hosting. Server tidak menyimpan konten misi secara persisten atau mencatat request body; namun browser menyimpan materi dan hasil di localStorage sampai riwayat dihapus. Hindari perangkat bersama dan materi sensitif.

## Kantor 3D yang terhubung misi (FASE 3)

Scene Three.js bukan lagi dekorasi statis: ruangan mengikuti riwayat misi di browser ini.

- Empat robot berdiri di stasiun kerjanya masing-masing (MAN DIRECTOR, PROGRAMMER, ANALYST, CREATIVE) dan diberi warna keadaan: biru = siap, kuning = bekerja, hijau = selesai, merah = gagal.
- Label melayang di atas robot hanya muncul saat agen bekerja, selesai, gagal, atau dipilih, sehingga layar dinding tidak tertutup.
- Layar aktivitas di dinding belakang menampilkan mesin aktif, penghitung misi, keadaan tiap agen, dan log enam misi terakhir.
- Robot mengetik, melambai, memancarkan percikan data, dan layar mejanya menyala ketika misinya berjalan; rak server di sudut berkedip.
- Ketuk robot pada scene untuk memilihnya: kamera bergerak ke agen itu dan formulir misi otomatis memakai agen tersebut.
- Panel **Kantor 3D · Status nyata** di sisi kanan berisi mesin aktif, aktivitas, agen terpilih, tombol fokus per agen, dan sakelar "kamera mengikuti agen yang bekerja".
- Status dipulihkan dari riwayat localStorage saat halaman dimuat ulang.

Jembatan yang dipakai: `window.MANOffice3D` dengan `agents()`, `setState(nama, keadaan, info)`, `board(data)`, `focus(nama)`, `select(nama)`, `follow(boolean)`, `info()`, `screenPos(nama)`. Event `manoffice3d:ready` dan `manoffice:select` menghubungkan modul 3D dengan skrip misi.

Jika Three.js tidak dapat diunduh dari CDN (misalnya jaringan memblokir `cdn.jsdelivr.net`), kanvas disembunyikan dengan pesan yang jelas dan ruang misi tetap berfungsi penuh.

Catatan: robot adalah visualisasi status, bukan agen otonom. Penugasan agen berasal dari pilihan pada formulir misi dan riwayat browser.

## GitHub Pages + backend terpisah

GitHub Pages hanya menyajikan file statis, jadi `server.js` tidak berjalan di sana. Halaman kini punya kolom **URL backend** di panel misi: isi dengan origin backend (mis. `https://man-ai-office.onrender.com`), nilai itu disimpan di localStorage browser, lalu origin yang sama harus diizinkan lewat `ALLOWED_ORIGINS` di server (CORS + preflight sudah ditangani `server.js`). Tanpa kolom ini, halaman memakai origin-nya sendiri (same-origin).

Host Node yang dipilih: **Render (Free tier)** — konfigurasi siap pakai ada di `render.yaml` dan panduan langkah demi langkah (termasuk daftar Environment Variables dan cara mengisi kolom URL backend) ada di `RENDER.md`. Perbandingan host gratis lainnya tetap tersedia di `DEPLOYMENT-GEMINI.md`. Jangan pernah memasukkan `GEMINI_API_KEY` (atau kunci apa pun) ke HTML, JavaScript frontend, atau Git. Perubahan ini tidak melakukan deployment apa pun.

## Menjalankan dari ZIP sumber

Ekstrak `MAN-AI-OFFICE-MVP-source.zip`, masuk ke folder yang memuat `package.json`, lalu siapkan secrets di terminal/hosting:

```sh
export OPENAI_API_KEY='…'
export APP_ACCESS_TOKEN='…'
npm start
```

Buka `http://localhost:3000`. Di halaman, pilih mesin **OpenAI · GPT-4.1 mini**, lalu masukkan nilai `APP_ACCESS_TOKEN` pada kolom kode akses backend. Jangan pernah mengisi kolom ini dengan API key OpenAI. Secret `OPENAI_API_KEY` hanya tinggal di environment backend. Sebelum konfigurasi, `/api/health` akan menunjukkan `configured: false` dan permintaan misi AI akan ditolak dengan pesan konfigurasi.

Untuk server yang dapat diakses dari internet, gunakan HTTPS, simpan kedua secret di secret manager hosting, batasi akses server, dan tinjau kebijakan penanganan data OpenAI sebelum mengirim materi. `APP_ACCESS_TOKEN` pada UI ialah gerbang sederhana untuk demo, bukan sistem identitas pengguna atau autentikasi produksi lengkap. Endpoint dibatasi 10 permintaan per menit per alamat IP secara default; sesuaikan `RATE_LIMIT_PER_MINUTE` atau terapkan kontrol tambahan pada hosting jika diperlukan.

Model ID `gpt-4.1-mini` belum otomatis berarti model tersedia pada setiap akun/project. Dokumentasi OpenAI yang diperiksa saat pengerjaan menandai model tersebut sebagai deprecated; uji di project API yang akan dipakai. Tidak ada fallback otomatis ke model lain. GitHub Pages statis tidak dapat menjalankan server ini; perlu host Node.js, tanpa mengubah deployment GitHub Pages yang ada.
