# Checklist integrasi OpenAI (jalur lama, opsional)

Paket ini kini memakai **Google Gemini** sebagai provider bawaan — lihat `DEPLOYMENT-GEMINI.md`. Jalur OpenAI tetap ada bila `OPENAI_API_KEY` diisi dan `MISSION_PROVIDER=openai` (atau permintaan mengirim `provider:"openai"`).

- [ ] Buat/siapkan environment Node.js 20+ untuk menjalankan `node server.js`.
- [ ] Simpan `OPENAI_API_KEY` dan `APP_ACCESS_TOKEN` melalui secret manager host; jangan taruh dalam Git, HTML, atau chat.
- [ ] Pastikan aplikasi memakai HTTPS dan akses publik dibatasi/diamankan.
- [ ] Buka `/api/health`; pastikan `configured: true` hanya di lingkungan yang memang telah dikonfigurasi.
- [ ] Periksa ketersediaan model `gpt-4.1-mini` dan billing/izin pada OpenAI project yang digunakan. Dokumentasi saat tugas ini dikerjakan menandainya deprecated, dan tidak ada fallback otomatis ke model lain.
- [ ] Pilih OpenAI pada UI dan uji input contoh yang tidak sensitif.
- [ ] Verifikasi respons ditampilkan dan hasil dapat ditinjau sebelum digunakan.
- [ ] Setujui deployment secara eksplisit sebelum menerbitkan apa pun ke situs publik.
