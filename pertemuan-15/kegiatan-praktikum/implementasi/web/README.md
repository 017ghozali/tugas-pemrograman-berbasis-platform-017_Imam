# Web Svelte Praktikum — Mulai dari Sini

Paket web berisi `package.json`, `package-lock.json`, `.env` konfigurasi lokal, `.env.example`, `index.html`, konfigurasi Vite/Svelte/TypeScript, dan folder `src/`.

Jika mengunduh **ZIP web terpisah**, package.json dan package-lock.json berada langsung pada tingkat utama hasil ekstraksi. Jika mengunduh ZIP lengkap, buka `lampiran-kode-lengkap/web/`. Semua perintah berikut dijalankan dari folder yang memuat **package.json web**.

## Instalasi

```bash
npm install
npm run dev
```

ZIP sudah menyertakan `.env` dengan `VITE_API_URL=http://localhost:3000/api/v1`. Jika memakai source Git, buat `.env` dari `.env.example` dengan `cp .env.example .env` atau PowerShell `Copy-Item .env.example .env`. Berkas yang diawali titik dapat tersembunyi di file manager; pada Finder gunakan Cmd+Shift+. untuk melihatnya. Buka alamat yang dicetak Vite, biasanya `http://localhost:5173`.

Backend terpisah harus aktif pada `http://localhost:3000/api/v1`, dengan MySQL, migrasi, dan seed sudah siap. Atur VITE_API_URL dalam `.env` jika alamat berbeda, lalu restart Vite. Semua nilai VITE_* dapat dibaca browser; jangan menaruh JWT_SECRET di sini.

Akun latihan: admin `2026001/admin123`, mahasiswa `2026002/mhs123` atau `2026003/mhs123`. Halaman tetap dapat dibuka ketika backend mati, tetapi pengambilan data dan login akan menampilkan kegagalan koneksi.

## Pemeriksaan

```bash
npm run check
npm run build
```

Hasil build berada di `dist/`. Jika npm tidak menemukan package.json, terminal belum berada di folder web yang benar. Kedua berkas package disertakan di arsip; jangan menjalankan npm pada folder terluar ZIP lengkap yang hanya berisi folder lampiran.
