# Deploy backend MAN AI Office di Render (Free tier)

Dokumen ini khusus jalur yang kamu pilih: frontend tetap di GitHub Pages, `server.js` berjalan sebagai **Free web service** di Render. Fakta Render di bawah berasal dari `render.com/docs/free`, `docs/blueprint-spec`, `docs/web-services`, `docs/health-checks`, dan `docs/node-version` (dibaca 8 Des 2026).

## 0. Prasyarat — baca dulu

1. **Render membangun dari repo Git.** Tidak ada jalur unggah file langsung. Jadi kode varian Gemini (`server.js`, `index.html`, `package.json`, `render.yaml`, `.node-version`) harus ada di repo yang bisa dibaca akun Render-mu:
   - opsi A: push varian Gemini ke repo publik `rachmadhafid128-collab/MAN-AI-OFFICE` (butuh persetujuanmu; situs publik ikut berubah), atau
   - opsi B: repo **private** khusus backend yang berisi `server.js`, `package.json`, `render.yaml`, `.node-version` — frontend tetap dari Pages, tanpa mengubah situs publik.
2. Render akun (dashboard.render.com/register). Halaman `docs/free` tidak menyebut syarat kartu; Render hanya menjelaskan bahwa tanpa metode pembayaran, melewati batas bulanan berakibat suspensi service gratis.
3. Kunci Gemini AI Studio (sudah kamu punya, tier gratis). Nilai kunci tidak pernah masuk chat, HTML, maupun Git.

## 1. File yang sudah disiapkan

| File | Isi |
| --- | --- |
| `render.yaml` | Blueprint Render: 1 web service `man-ai-office-backend`, `plan: free`, `runtime: node`, region `singapore`, build/start command, `healthCheckPath: /api/health`, 6 environment variables (2 di antaranya `sync: false` untuk secret) |
| `.node-version` | `24.22.1` — pin versi Node (Render memakai file ini; default Render untuk service baru per 21 Okt 2026 juga 24.22.1) |
| `server.js` | Sudah siap Render: membaca `PORT` bawaan Render (default 10000), bind `0.0.0.0`, `/api/health` selalu 2xx, CORS dari `ALLOWED_ORIGINS`, dan otomatis memakai IP klien dari header proxy Render (deteksi `RENDER=true`) |

## 2. Cara A — Blueprint dari `render.yaml` (disarankan)

1. Render Dashboard → **New** → **Blueprint** → hubungkan repo, pilih branch yang berisi `render.yaml`.
2. Render membaca file dan menampilkan rencana service. Karena `GEMINI_API_KEY` dan `APP_ACCESS_TOKEN` memakai `sync: false`, Render **meminta nilainya saat pembuatan awal** — isi nilai asli di form itu (bukan di file).
3. Klik **Create Blueprint** → deploy berjalan otomatis.
4. Setelah **Live**, URL service: `https://man-ai-office-backend.onrender.com`.

Catatan Blueprint: saat *update* Blueprint, Render mengabaikan variabel `sync: false` — jadi untuk mengganti kunci, edit lewat dashboard (bagian Environment Below). Region tidak bisa diubah setelah service dibuat.

## 3. Cara B — Web Service manual

**New → Web Service** → pilih repo & branch, lalu isi:

| Field | Nilai |
| --- | --- |
| Name | `man-ai-office-backend` |
| Region | **Singapore** (terdekat dari Indonesia; tidak bisa diganti setelah dibuat) |
| Branch | `main` |
| Runtime | Node |
| Build command | `npm install --no-audit --no-fund` (boleh dikosongkan: tidak ada dependensi) |
| Start command | `node server.js` |
| Instance Type | **FREE** (0,1 CPU / 512 MB) |
| Advanced → Health Check Path | `/api/health` (bisa juga diset di Settings → Health Checks setelah service ada) |

Lalu tambahkan Environment Variables di langkah yang sama (tabel di bawah), lalu **Create Web Service**.

## 4. Environment Variables yang perlu diisi

| Nama | Nilai | Tipe di Render | Keterangan |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | kunci dari AI Studio | **Secret** | wajib; tidak bisa dibaca ulang setelah disimpan |
| `APP_ACCESS_TOKEN` | kode acak buatanmu | **Secret** | wajib; ini yang diketik di kolom "Kode akses backend" pada halaman |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Standard | opsional (default server sama); ubah sesuai hasil `npm run models` |
| `ALLOWED_ORIGINS` | `https://rachmadhafid128-collab.github.io` | Standard | **wajib** karena frontend Pages memanggil backend lintas origin; tanpa trailing slash |
| `RATE_LIMIT_PER_MINUTE` | `10` | Standard | opsional; batas per IP klien |
| `MAX_OUTPUT_TOKENS` | `3000` | Standard | opsional |
| `PORT` | **jangan diisi** | — | Render menyediakan sendiri (default 10000) dan `server.js` membacanya |
| `NODE_VERSION` | **jangan diisi** | — | sudah dipin lewat `.node-version` |
| `TRUST_PROXY` | **tidak wajib** | — | otomatis aktif karena Render menyetel `RENDER=true` |

Cara membuat kode akses yang kuat (jalankan di terminal lokal):

```sh
node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
```

Menyimpan secret: dashboard service → **Environment** → Add Environment Variable → pilih tipe **Secret**. Nilai Secret tidak ditampilkan lagi setelah disimpan; kalau perlu diganti, isi nilai baru (Render akan redeploy).

## 5. Verifikasi backend

```sh
curl -s https://man-ai-office-backend.onrender.com/api/health
```

Harus berisi `"status":"ok"`, `"provider":"gemini"`, `"model":"gemini-3.5-flash-lite"`, `"configured":true`. Bila `configured:false` → `GEMINI_API_KEY` atau `APP_ACCESS_TOKEN` belum terisi benar. Permintaan pertama setelah idle bisa memakan ±1 menit (cold start) dan Render menampilkan halaman loading; itu normal, bukan kegagalan.

## 6. Memasukkan URL backend ke halaman

1. Buka **https://rachmadhafid128-collab.github.io/MAN-AI-OFFICE/**
2. Panel **✦ Buat misi** → **Mesin pemrosesan** → pilih **Google Gemini · Flash**. Panel backend otomatis tampil.
3. Kolom **URL backend (kosong = origin halaman)**: isi `https://man-ai-office-backend.onrender.com`
   - cukup nama origin: **tanpa** `/api/mission`, **tanpa** garis miring di akhir (kalau ada, halaman menghapusnya sendiri)
   - simpan dengan menekan **Enter** atau klik luar kolom; catatan di bawah akan berubah menjadi `URL backend disimpan di browser ini: https://…`
   - halaman langsung menguji ulang: kalau berhasil, catatan berubah menjadi `Backend siap: Gemini · gemini-3.5-flash-lite · butuh kode akses`
4. Kolom **Kode akses backend**: tempel nilai `APP_ACCESS_TOKEN`. Ini **bukan** API key; nilainya dipakai untuk permintaan itu saja dan tidak disimpan di riwayat.
5. Isi instruksi misi + materi, lalu **▶ Jalankan via Gemini**. Robot agen yang ditugasi berubah kuning (bekerja) → hijau (selesai); panel tinjau menampilkan hasil Gemini; HUD dan layar dinding ikut membaca provider Gemini.
6. Penyimpanan & perangkat: URL backend tersimpan di **localStorage browser** itu saja. Di browser/HP lain isi ulang kolomnya. Untuk melepas: kosongkan kolom → catatan menjadi `URL backend dikosongkan; memakai origin halaman.`
7. Kalau catatan berbunyi `Backend tidak dapat dijangkau. Jalankan server.js atau isi URL backend di atas.` → cek ejaan `https://`, status service di Render (Live/L spinning down), dan `ALLOWED_ORIGINS`.

## 7. Batas Free tier Render yang menyanggong proyek ini

- **750 jam instans gratis per workspace per bulan.** Satu service yang menyala terus ≈ 744 jam/bulan (Juli/Agustus) — praktis habis, tanpa ruang untuk service gratis kedua. Karena Render spin-down setelah 15 menit tanpa trafik, pemakaian normal biasanya jauh di bawah itu. Kalau 750 jam terpakai, semua web service gratis **disuspend sampai awal bulan berikutnya** (tidak ada carry-over).
- **Spin-down 15 menit / spin-up ±1 menit.** Permintaan pertama setelah idle bisa terasa lama; pengguna bisa diminta menekan jalankan ulang sekali.
- **0,1 CPU & 512 MB RAM**, dan Render bisa me-restart service gratis kapan saja.
- **Tanpa persistent disk**; filesystem hilang tiap redeploy/restart/spin-down. Aman untuk proyek ini karena riwayat misi disimpan di browser, bukan di server.
- **TLS/HTTPS dikelola otomatis**; HTTP diarahkan ke HTTPS. Load balancer Render mengakhiri SSL lalu meneruskan HTTP ke port `PORT` — karena itu `server.js` memakai IP dari header proxy untuk rate limit.
- Render bisa menangguhkan service gratis yang **mengirim trafik keluar** sangat tinggi (mis. memanggil API eksternal berlebihan). Panggilan ke Gemini termasuk trafik keluar, jadi jaga `RATE_LIMIT_PER_MINUTE`.
- Melewati kuota bandwidth keluar tanpa metode pembayaran → service gratis disuspend sisanya bulan itu.
- Fitur yang tidak ada di gratis: scaling, disk persisten, edge caching, one-off jobs, akses SSH, menerima trafik private network.
- Kalau ingin backend selalu hangat, kamu bisa menambahkan GitHub Actions terjadwal yang memanggil `/api/health` tiap 10 menit — tapi itu membuat service menyala terus dan menghabiskan hampir seluruh 750 jam, jadi pakai hanya bila perlu.

## 8. Troubleshooting cepat

| Gejala | Penyebab paling mungkin | Tindakan |
| --- | --- | --- |
| `Backend tidak dapat dijangkau…` | URL salah / service spun down / CORS | cek `https://`, buka `/api/health` langsung, pastikan `ALLOWED_ORIGINS` = origin Pages |
| `Blocked by CORS` di console browser | `ALLOWED_ORIGINS` tidak persis sama | isi `https://rachmadhafid128-collab.github.io` (tanpa `/`) |
| `Gemini menolak kredensial…` | `GEMINI_API_KEY` salah/terpotong | isi ulang sebagai Secret; tunggu ±60–90 detik bila baru mengubah pembatasan kunci |
| `Gemini menolak akses…` | Generative Language API belum aktif / kunci dibatasi / perlu verifikasi tier gratis | aktifkan API di project, cek pesan `403` di dashboard AI Studio |
| `Model Gemini "…" tidak tersedia` | `GEMINI_MODEL` bukan model untuk kunci ini | jalankan `GEMINI_API_KEY=… npm run models`, pakai ID dari daftar |
| `Batas kuota Gemini tercapai` | RPM/TPM/RPD free tier habis | tunggu; angka resmi hanya di dashboard AI Studio; reset harian tengah malam waktu Pasifik |
| `Batas N permintaan per menit tercapai` | rate limit internal server | naikkan `RATE_LIMIT_PER_MINUTE` atau beri jeda |
| Deploy "timed out" di health check | `/api/health` tidak 2xx dalam 5 detik | pastikan start command `node server.js` dan tidak menyetel `PORT` sembarangan |
| Build gagal | runtime/versi Node | biarkan `npm install --no-audit --no-fund` atau kosongkan; `.node-version` sudah mempin 24.22.1 |

## 9. Keamanan

- Jangan pernah menaruh `GEMINI_API_KEY` atau `APP_ACCESS_TOKEN` di `render.yaml`, commit, atau frontend. Keduanya `sync: false` / Secret.
- `APP_ACCESS_TOKEN` hanya gerbang demo: siapa pun yang tahu kode + URL backend bisa memakai kuotamu. Rotasi bila bocor (ganti Secret → redeploy), dan naikkan `RATE_LIMIT_PER_MINUTE` hanya bila perlu.
- Rate limit berbasis IP bersifat best-effort: Render **menambahkan** IP pengunjung ke `X-Forwarded-For` tanpa menghapus nilai bawaan klien, jadi header bisa dipalsukan untuk menghindari pembatasan. Ini pelindung pemakaian berlebihan tidak sengaja, bukan pertahanan penuh.
- Tier gratis Gemini: prompt & respons dapat dipakai Google untuk meningkatkan produk (termasuk peninjauan manusia). Jangan kirim materi sensitif sebelum billing aktif.
