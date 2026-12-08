# Panduan backend Gemini di host Node gratis (Des 2026)

**Host yang dipilih: Render Free tier** → ikuti `RENDER.md` (file `render.yaml` sudah disertakan). Dokumen ini tetap berguna sebagai perbandingan antar host.

Frontend tetap di GitHub Pages; backend `server.js` dijalankan terpisah. Halaman punya kolom **URL backend** (disimpan di localStorage browser) dan server harus mengizinkan origin itu lewat `ALLOWED_ORIGINS`.

## 1. Siapkan kunci & model (sudah kamu punya kunci AI Studio, tier gratis)

- Kunci dibuat/dilihat di `aistudio.google.com/apikey`. Kunci baru sejak 28 Mei 2026 berupa *authorization key* yang terikat akun; kunci standar tanpa pembatasan ditolak Google.
- Cek model yang benar-benar tersedia untuk kunci-mu:

  ```sh
  GEMINI_API_KEY='…' npm run models
  ```

- Default paket ini: `gemini-3.5-flash-lite` (Flash-Lite = biaya/latensi terendah, cukup untuk ringkas/ekstraksi/draf/analisis). Ganti dengan `GEMINI_MODEL` bila daftar menunjukkan model lain.
- `gemini-2.5-flash` dan `gemini-2.5-pro` sudah deprecated (dialihkan sejak 1 Des 2026) — jangan dipakai di config baru.
- Model kelas Pro/`gemini-4-*` dilaporkan tidak tersedia di tier gratis; pakai hanya bila billing aktif.

## 2. Uji lokal dulu

```sh
export GEMINI_API_KEY='nilai asli'
export APP_ACCESS_TOKEN='kode acak'
npm start    # http://localhost:3000
```

## 3. Pilihan host Node gratis (tanpa kartu kredit untuk memulai)

| Host | Bentuk tier gratis | Yang perlu diketahui |
| --- | --- | --- |
| Render | Web service gratis (Node/Python/dll.) | Spin-down setelah ±15 menit tanpa trafik, bangun ±1 menit; 750 jam instans/workspace/bulan; HTTPS & TLS otomatis; tanpa disk persisten/SSH |
| Koyeb | 1 web service gratis, 512 MB RAM, 0,1 vCPU | Wajib scale-to-zero (turun setelah ±1 jam, cold start beberapa detik); 100 GB egress/bulan; SSL Let's Encrypt otomatis; aplikasi harus stateless; region Frankfurt / Washington D.C. |
| Railway | Rencana Free $0, dapat $5 kredit pemakaian/bulan, tanpa kartu | Service tidur setelah 5–10 menit tanpa trafik; maks 1 vCPU / 0,5 GB RAM; domain `*.up.railway.app` per service |
| Google Cloud Run | 2 juta request/bulan gratis (kuota compute juga gratis) | Tetap butuh akun billing aktif; egress gratis 1 GB/bulan (region Amerika Utara); perubahan env membuat revisi baru |
| Oracle Cloud Always Free | VM selalu gratis (2 AMD micro; hingga 4 OCPU/24 GB ARM) | Kamu mengelola OS, Node, HTTPS, dan firewall sendiri |
| Fly.io | tidak ada tier gratis untuk akun baru | pemakaian berbayar (mulai ±$2,19/bulan) |
| Glitch | sudah tutup (hosting dihentikan 8 Juli 2025) | tidak lagi dipakai |
| Vercel / Netlify | fungsi serverless gratis | butuh adapter fungsi (paket ini berisi server HTTP biasa): Vercel Hobby maks 300 detik/fungsi; Netlify fungsi sync 60 detik, payload 6 MB |

Rekomendasi untuk kasus ini: **Render** (sudah disiapkan lewat `render.yaml` + `RENDER.md`) atau **Koyeb** — keduanya HTTPS otomatis dan gratis, dengan catatan cold start ±1 menit setelah idle. **Railway** nyaman tapi kuota gratisnya berbentuk kredit $5/bulan. Butuh proses selalu aktif tanpa cold start → **Oracle Always Free** atau **Cloud Run** (keduanya butuh setup lebih panjang; Cloud Run perlu billing).

## 4. Environment yang diisi di dashboard host

```
GEMINI_API_KEY      = nilai kunci dari AI Studio (secret, jangan di-commit)
APP_ACCESS_TOKEN    = kode acak untuk halaman
ALLOWED_ORIGINS     = https://rachmadhafid128-collab.github.io
GEMINI_MODEL        = gemini-3.5-flash-lite  (opsional)
RATE_LIMIT_PER_MINUTE = 10                   (opsional)
```

Build command: `npm install` (tanpa dependensi, boleh dikosongkan). Start command: `node server.js`. Port dibaca dari `PORT` yang disediakan host.

Cara menyimpan secret per host: Render → *Environment Variables* / secret files + environment groups (jangan menaruh nilai di `render.yaml` yang di-commit); Koyeb → control panel atau `--env` pada CLI; Railway → tab Variables (juga via `railway up`); Cloud Run → `--set-env-vars` atau Secret Manager (konsol/CLI/YAML; hati-hati, `--set-env-vars` mengganti seluruh daftar); Netlify → dashboard (file `.env` tidak dibaca saat build cloud); Vercel → Environment Variables dengan tipe Secret/Sensitive.

## 5. Setelah backend hidup

1. Buka `https://<backend-mu>/api/health` → harus `{"status":"ok","provider":"gemini",…,"configured":true}`.
2. Buka situs Pages, isi **URL backend**, pilih mesin **Google Gemini · Flash**, masukkan kode akses, jalankan misi non-sensitif.
3. Robot agen yang ditugasi berubah kuning → hijau; layar dinding dan panel tim ikut berubah.
4. Bila gagal, pesan backend sudah berbahasa Indonesia: 401/403 → kunci/API belum aktif atau dibatasi (perubahan pembatasan kunci butuh ±60–90 detik untuk tersebar); 429 → kuota RPM/TPM/RPD habis (reset harian tengah malam waktu Pasifik, dihitung per project); 402 → model butuh billing; 422 → materi ditolak filter keamanan.
5. Beberapa project baru bisa meminta verifikasi telepon (`403 FREE_TIER_VERIFICATION_REQUIRED`).

## 6. Batas yang perlu kamu terima

- Tier gratis: prompt & respons dapat dipakai Google untuk meningkatkan produk (termasuk peninjauan manusia). Untuk materi sensitif, aktifkan billing (data tidak dipakai untuk peningkatan produk) — di EEA/Swiss/Inggris Raya ketentuan layanan berbayar berlaku termasuk pada kuota gratis.
- Angka RPM/TPM/RPD tidak lagi diterbitkan Google sebagai tabel statis; sumber resmi mengarahkan ke dashboard AI Studio dan menyatakan batas dapat berubah. Angka yang beredar di blog pihak ketiga (mis. Flash-Lite ±15 RPM / 500 RPD, Flash ±5 RPM / 20 RPD) tidak terverifikasi resmi.
- `APP_ACCESS_TOKEN` hanya gerbang demo, bukan sistem identitas. Batasi akses host bila perlu.
- Tidak ada deployment yang dijalankan dokumen ini; push/deploy tetap butuh persetujuan eksplisit.
