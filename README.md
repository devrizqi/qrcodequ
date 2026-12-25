# QrCodeQu

Generator QR Code Statis & Dinamis dengan desain **Animated Night-to-Dawn Sky Canvas**, dukungan kustomisasi penuh (warna, gradasi, dot/corner styles, logo, frame), export PNG/SVG/PDF, serta dashboard analitik scan.

## Fitur Utama
- **Static QR (Instan tanpa login)**: URL/Link, Wi-Fi, vCard, WhatsApp, Email, Teks Biasa, dan Social Media.
- **Dynamic QR (Dengan akun & Dashboard)**: Shortlink `/r/<slug>`, edit URL tujuan kapan saja, toggle aktif/nonaktif, dan grafik statistik scan (harian, device, OS, browser).
- **Kustomisasi & Export**: Warna solid/gradasi, gaya titik & sudut, upload/preset logo tengah, frame "SCAN ME", serta export **PNG**, **SVG**, dan **PDF**.
- **Tema & Bahasa**: Dark Mode (default) + Light Mode toggle, serta Bahasa Indonesia (default) + English toggle.

## Menjalankan dengan Docker Compose (Host Nginx Ready)

1. Salin `.env.example` menjadi `.env` dan sesuaikan variabelnya:
   ```bash
   cp .env.example .env
   ```
   Pastikan `AUTH_SECRET` diisi string acak yang kuat dan `NEXT_PUBLIC_APP_URL` sesuai domain Anda.
   Port default di host adalah `127.0.0.1:3090` (bisa diubah via `APP_PORT` di `.env`).

2. Build dan jalankan container:
   ```bash
   docker compose up -d --build
   ```

3. Konfigurasikan Nginx di host (lihat contoh di `nginx/qrcodequ.example.conf`) untuk meneruskan traffic domain ke `http://127.0.0.1:3090`.
