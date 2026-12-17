# Laporan Praktikum Pertemuan 04

| Identitas | Keterangan |
|---|---|
| Nama | Imam Ghozeli |
| NIM | 2024520017 |
| Program Studi | Informatika, Fakultas Teknik, Universitas Madura |
| Topik | Backend Express + Prisma + MySQL (Docker): penyimpanan permanen, relasi, dan seed |

> **Petunjuk bukti:** Gambar pada laporan ini akan tampil apabila file screenshot tersedia di folder `lampiran-kode-lengkap/kegiatan-praktikum/screenshots/` dan menggunakan nama file yang tercantum. Simpan dokumen Markdown di direktori utama proyek supaya alamat gambar tetap sesuai.

## 1. Ringkasan Praktikum

Pada praktikum ini, backend berbasis Express dihubungkan dengan MySQL 8 yang dijalankan melalui Docker. Prisma digunakan sebagai penghubung antara aplikasi dan database. Dengan penyimpanan tersebut, data pengguna, jadwal, serta pendaftaran tidak hilang ketika server API dihentikan lalu dijalankan kembali.

Beberapa kegiatan yang dikerjakan dalam praktikum ini yaitu:

1. Menguji apakah data pendaftaran masih tersimpan setelah API direstart dengan cara login kembali dan melihat daftar pendaftaran.
2. Memeriksa kesesuaian foreign key pada berkas migrasi SQL dengan relasi yang ditulis di `schema.prisma`, serta memastikan proses seed ulang tidak mengganti data lama.
3. Membandingkan pengaturan `DATABASE_URL` dengan konfigurasi MySQL pada Docker Compose.
4. Menguji proses login, validasi token, pendaftaran pada jadwal penuh, pendaftaran berulang, dan pendaftaran pada jadwal yang tidak tersedia.

## 2. Lokasi Berkas Proyek

Seluruh berkas backend yang menjadi bahan praktikum berada di direktori:

`lampiran-kode-lengkap/backend/`

Berkas yang diperiksa atau digunakan antara lain:

- `src/server.js`
- `src/app.js`
- `src/db.js`
- `prisma/schema.prisma`
- `prisma/seed.js`
- `prisma/seed-data.js`
- `prisma/fixtures.json`
- `docker-compose.yml`
- `.env`

## 3. Penjelasan Fitur Utama

### 3.1 Proses Login

Proses login menggunakan endpoint berikut:

`POST /api/v1/auth/login`

Pengguna mengirimkan NIM dan password. Backend mencocokkan informasi tersebut dengan data pada tabel pengguna. Apabila data login benar, server memberikan token JWT beserta informasi pengguna. Sebaliknya, login akan ditolak apabila kredensial yang dikirim tidak sesuai.

### 3.2 Autentikasi Menggunakan Token

Endpoint yang dilindungi membutuhkan token pada header request dengan format:

`Authorization: Bearer <token>`

Token diperiksa oleh middleware autentikasi. Request yang tidak menyertakan token atau menggunakan token yang tidak valid akan mendapatkan respons `401 Unauthorized`.

### 3.3 Pendaftaran Peserta pada Jadwal

Endpoint untuk mendaftarkan pengguna ke suatu jadwal adalah:

`POST /api/v1/jadwal/:id/peserta`

Sebelum pendaftaran dimasukkan ke database, backend melakukan beberapa pemeriksaan:

- Memastikan jadwal dengan ID yang diminta tersedia.
- Memastikan pengguna belum tercatat sebagai peserta pada jadwal tersebut.
- Memeriksa agar jumlah peserta tidak melampaui kapasitas jadwal.

Pengecekan dan penyimpanan dilakukan dalam transaksi database. Jika pendaftaran berhasil, API memberikan status `201 Created`. Jika jadwal tidak ditemukan, responsnya `404 Not Found`. Sementara itu, pendaftaran yang sama untuk kedua kalinya atau jadwal yang sudah penuh ditolak dengan status `409 Conflict`.

### 3.4 Seed yang Mempertahankan Data Lama

Pada berkas `prisma/seed-data.js`, penyimpanan data pengguna menggunakan operasi `upsert` seperti berikut:

```javascript
const stored = await tx.user.upsert({
  where: { nim: user.nim },
  update: {},
  create: user
});
```

Pengaturan `update: {}` membuat data yang sudah ditemukan tidak diperbarui oleh proses seed. Apabila NIM belum ada di database, data pengguna baru akan dibuat melalui bagian `create`. Dengan demikian, menjalankan seed kembali tidak mengganti data pengguna yang sebelumnya sudah tersimpan.

## 4. Langkah Menjalankan Proyek

Perintah berikut dijalankan melalui terminal dari direktori backend:

```powershell
cd "lampiran-kode-lengkap\backend"

# Menjalankan layanan MySQL di Docker
docker compose up -d

# Memasang dependency dan menyiapkan Prisma
npm install
npx prisma generate
npx prisma migrate deploy

# Menambahkan data awal ke database
npm run db:seed

# Menjalankan backend API
npm run dev
```

API menggunakan port `3000`. Untuk mempersingkat penulisan alamat endpoint ketika melakukan pengujian melalui PowerShell, gunakan variabel berikut:

```powershell
$U = "http://localhost:3000/api/v1"
```

Akun mahasiswa yang dipakai pada pengujian:

- NIM: `2026002`
- Password: `mhs123`

## 5. Latihan 1 – Memastikan Data Tetap Tersimpan Setelah Restart

Pengujian pertama bertujuan mengetahui apakah pendaftaran benar-benar tersimpan di MySQL. Langkahnya dimulai dengan login sebagai mahasiswa, kemudian melakukan pendaftaran pada jadwal dengan ID `1003`. Setelah pendaftaran berhasil, server API dihentikan dan dijalankan kembali.

Sesudah API aktif, pengguna melakukan login ulang. Data pendaftaran kemudian diperiksa melalui endpoint:

`GET /api/v1/peserta/me`

Apabila data pendaftaran masih dapat ditampilkan setelah server dimulai ulang, hal tersebut menunjukkan bahwa data tersimpan secara permanen di database, bukan hanya disimpan sementara di memori aplikasi.

### Bukti 01 – Login dan pendaftaran jadwal

![Bukti 01 - Login dan pendaftaran jadwal](kegiatan-praktikum/screenshots/01-login-daftar.png)

### Bukti 02 – Data pendaftaran setelah API dijalankan kembali

![Bukti 02 - Setelah restart](kegiatan-praktikum/screenshots/02-setelah-restart.png)

## 6. Latihan 2 – Pemeriksaan Foreign Key dan Seed

### 6.1 Memeriksa Relasi Foreign Key

Relasi pada tabel `Peserta` diperiksa dengan membandingkan definisi di berkas SQL migrasi dan `schema.prisma`. Dua hubungan yang menjadi perhatian adalah:

- Kolom `jadwalId` merujuk pada `Jadwal(id)`.
- Kolom `userId` merujuk pada `User(id)`.

Kedua relasi tersebut dikonfigurasi menggunakan aturan penghapusan berantai, yaitu `onDelete: Cascade`, sesuai dengan konfigurasi schema yang diperiksa.

### Bukti 03 – Relasi foreign key

![Bukti 03 - Foreign key](kegiatan-praktikum/screenshots/03-foreign-key.png)

### 6.2 Memastikan Seed Ulang Tidak Mengganti Data

Berkas `seed.js` menjalankan fungsi `seedDemo(db)` yang berasal dari `seed-data.js`. Pada fungsi tersebut, data pengguna dan jadwal dimasukkan menggunakan `upsert` dengan nilai `update: {}`.

Artinya, ketika data dengan NIM atau ID jadwal yang sama sudah tersedia, proses seed tidak mengubah field yang telah tersimpan. Data hanya ditambahkan apabila data dengan identitas tersebut belum ditemukan.

Pengecekan dilakukan dengan menjalankan perintah seed sekali lagi, kemudian login dan melihat data akun. Nama akun yang telah tersimpan seharusnya tidak berubah akibat proses seed ulang.

### Bukti 04 – Pengujian seed ulang

![Bukti 04 - Seed ulang](kegiatan-praktikum/screenshots/04-seed-ulang.png)

## 7. Latihan 3 – Memeriksa DATABASE_URL dan Docker Compose

Pengaturan koneksi database pada `.env` dibandingkan dengan konfigurasi layanan MySQL yang terdapat di `docker-compose.yml`. Bagian yang diperiksa meliputi:

- Nama database yang digunakan.
- Username dan password database.
- Host serta port MySQL yang dipublikasikan oleh Docker.

Konfigurasi dapat dianggap cocok apabila Prisma berhasil menjalankan migrasi dan seed, serta API mampu membaca maupun menyimpan data tanpa mengalami kegagalan autentikasi database.

## 8. Tabel Hasil Pengujian API

| No. | Kasus pengujian | Input atau tindakan | Hasil yang diharapkan | Hasil aktual | Bukti |
|---:|---|---|---|---|---|
| 1 | Login dan pendaftaran berhasil | Login sebagai mahasiswa, kemudian `POST /jadwal/1003/peserta` | Login berhasil dan pendaftaran tersimpan (`200` dan `201`) | Pendaftaran berhasil dan ID pendaftaran ditampilkan | ![Bukti 01](kegiatan-praktikum/screenshots/01-login-daftar.png) |
| 2 | Data setelah restart | Restart API, login kembali, lalu `GET /peserta/me` | Data pendaftaran tetap tersedia (`200`) | Data pendaftaran masih dapat dilihat setelah server aktif kembali | ![Bukti 02](kegiatan-praktikum/screenshots/02-setelah-restart.png) |
| 3 | Pemeriksaan foreign key | Membandingkan SQL migrasi dengan `schema.prisma` | Relasi `Peserta` dengan `Jadwal` dan `User` sesuai | Relasi foreign key ditemukan pada SQL migrasi dan schema | ![Bukti 03](kegiatan-praktikum/screenshots/03-foreign-key.png) |
| 4 | Seed dijalankan ulang | Menjalankan `npm run db:seed`, lalu memeriksa akun | Data yang sudah ada tidak berubah | Nama akun tetap `Citra Contoh` setelah seed dijalankan ulang | ![Bukti 04](kegiatan-praktikum/screenshots/04-seed-ulang.png) |
| 5 | Password tidak sesuai | Mencoba login dengan password yang salah | `401 Unauthorized` | Login ditolak karena password tidak benar | ![Bukti 05](kegiatan-praktikum/screenshots/05-gagal-login.png) |
| 6 | Request tanpa token | Membuka `GET /peserta/me` tanpa header Authorization | `401 Unauthorized` | Request ditolak karena token tidak disertakan | ![Bukti 06](kegiatan-praktikum/screenshots/06-tanpa-token.png) |
| 7 | Jadwal sudah penuh | Mendaftar ke jadwal yang kapasitasnya telah terpenuhi | `409 Conflict` | Perlu dicocokkan kembali dengan respons terminal atau screenshot pengujian | ![Bukti 07](kegiatan-praktikum/screenshots/07-jadwal-penuh.png) |
| 8 | Pendaftaran dilakukan dua kali | Mengirim pendaftaran dua kali pada jadwal yang sama | Pendaftaran kedua ditolak (`409 Conflict`) | Pendaftaran kedua ditolak karena mahasiswa sudah terdaftar | ![Bukti 08](kegiatan-praktikum/screenshots/08-daftar-dua-kali.png) |
| 9 | ID jadwal tidak tersedia | Mencoba mendaftar menggunakan ID jadwal yang tidak ada | `404 Not Found` | Pendaftaran ditolak karena jadwal tidak ditemukan | ![Bukti 09](kegiatan-praktikum/screenshots/09-jadwal-tidak-ada.png) |


## 9. Dokumentasi Screenshot

Pastikan sembilan gambar bukti telah diletakkan di folder `kegiatan-praktikum/screenshots/` dengan nama file yang sesuai.

### Bukti 01 – Login dan pendaftaran

![Bukti 01](kegiatan-praktikum/screenshots/01-login-daftar.png)

### Bukti 02 – Data setelah restart

![Bukti 02](kegiatan-praktikum/screenshots/02-setelah-restart.png)

### Bukti 03 – Foreign key

![Bukti 03](kegiatan-praktikum/screenshots/03-foreign-key.png)

### Bukti 04 – Seed ulang

![Bukti 04](kegiatan-praktikum/screenshots/04-seed-ulang.png)

### Bukti 05 – Login gagal

![Bukti 05](kegiatan-praktikum/screenshots/05-gagal-login.png)

### Bukti 06 – Request tanpa token

![Bukti 06](kegiatan-praktikum/screenshots/06-tanpa-token.png)

### Bukti 07 – Jadwal penuh

![Bukti 07](kegiatan-praktikum/screenshots/07-jadwal-penuh.png)

### Bukti 08 – Pendaftaran ganda

![Bukti 08](kegiatan-praktikum/screenshots/08-daftar-dua-kali.png)

### Bukti 09 – Jadwal tidak ditemukan

![Bukti 09](kegiatan-praktikum/screenshots/09-jadwal-tidak-ada.png)

## 10. Pembahasan Kode

**1. Dari mana data untuk pendaftaran diperoleh dan pada bagian mana data tersebut diperiksa?**

ID jadwal diambil dari parameter URL melalui `req.params.id`. Sementara itu, identitas pengguna diperoleh dari token JWT yang dikirim pada header `Authorization`. Middleware autentikasi memeriksa token tersebut, kemudian menyimpan informasi pengguna ke dalam `req.user`. Selanjutnya, handler pendaftaran menggunakan informasi itu untuk memeriksa ID dan keberadaan jadwal, status pendaftaran pengguna, serta kapasitas yang masih tersedia.

**2. Operasi apa yang menyimpan pendaftaran dan kapan API mengirim respons?**

Data peserta disimpan menggunakan operasi Prisma `create` pada tabel peserta. Respons berhasil baru dikirim setelah transaksi database selesai dijalankan. Dengan urutan tersebut, API tidak menyatakan pendaftaran berhasil sebelum proses penyimpanan selesai.

**3. Bagaimana penanganan jika request mengalami kegagalan sebelum atau sesudah penyimpanan?**

Jika masalah terjadi sebelum data disimpan, misalnya token tidak valid, jadwal tidak tersedia, pengguna sudah terdaftar, atau kapasitas telah penuh, sistem tidak membuat data pendaftaran baru dan mengirimkan status error yang sesuai.

Apabila transaksi mengalami kegagalan sebelum commit, perubahan di dalam transaksi dibatalkan. Namun, jika commit sudah berhasil sementara respons tidak diterima oleh klien, data pendaftaran mungkin tetap tersimpan di database. Ketika request yang sama dikirim kembali, sistem akan mengenalinya sebagai pendaftaran ganda dan menolaknya.

## 11. Kendala dan Cara Mengatasinya

| Kendala | Langkah penyelesaian |
|---|---|
| Perintah `docker` tidak dikenali | Pastikan Docker Desktop sudah terpasang dan sedang berjalan sebelum menjalankan perintah Docker. |
| Perintah seed tidak ditemukan | Periksa bagian `scripts` pada `package.json`. Pada proyek ini, seed dijalankan dengan `npm run db:seed`. |
| Muncul `MODULE_NOT_FOUND` | Periksa keberadaan file yang dipanggil dan kesesuaian path import pada `src/server.js`. |
| Muncul `ENOENT package.json` | Pastikan terminal berada di folder `lampiran-kode-lengkap/backend` ketika menjalankan perintah npm. |
| Port 3000 mengalami `EADDRINUSE` | Periksa terminal lain apakah server masih aktif. Hentikan proses server yang lama sebelum menjalankan server baru. |
