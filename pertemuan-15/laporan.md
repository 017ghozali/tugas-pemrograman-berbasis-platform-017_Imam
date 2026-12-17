# Laporan Praktikum Pertemuan 15

## Build dan Persiapan Rilis

  Identitas       Keterangan
  --------------- -------------------------------
  Mata Kuliah     Pemrograman Berbasis Platform
  Nama            Imam Ghozeli
  NIM             2024520017
  Program Studi   Informatika, Fakultas Teknik

## 1. Pendahuluan

Praktikum ini membahas persiapan aplikasi sebelum dirilis. Kegiatan
meliputi instalasi dependensi, penerapan migrasi database, pengujian
backend, pemeriksaan web, pembuatan build, serta persiapan backup dan
rollback.

Tujuan praktikum adalah menghasilkan build web, memahami konfigurasi
backend, memeriksa komunikasi web dengan API, dan mengetahui tahapan
verifikasi melalui GitHub Actions.

## 2. Lingkungan Pengujian

  Komponen         Keterangan
  ---------------- --------------------------
  Sistem operasi   Windows 64-bit
  Editor           Visual Studio Code
  Terminal         PowerShell
  Node.js          v24.21.0
  npm              11.19.0
  Database         MySQL 8.4 melalui Docker
  Prisma           6.19.3
  Vite             6.4.6
  Browser          Microsoft Edge

![Gambar 1. Lingkungan
pengujian](kegiatan-praktikum/screenshots/bukti-00-lingkungan.png)

*Gambar 1. Tampilan folder proyek, versi Node.js dan npm, serta status
database MySQL.*

## 3. Berkas yang Dipelajari

  -----------------------------------------------------------------------
  Berkas                              Kegunaan
  ----------------------------------- -----------------------------------
  `.github/workflows/praktikum.yml`   Mengatur proses pemeriksaan
                                      otomatis

  `backend/src/server.js`             Menjalankan backend dan koneksi
                                      database

  `web/vite.config.ts`                Mengatur konfigurasi Vite
  -----------------------------------------------------------------------

Pada `server.js`, aplikasi menghubungkan database terlebih dahulu
melalui `db.$connect()`. Setelah koneksi berhasil, server dijalankan
menggunakan `app.listen()`. Ketika server dihentikan, koneksi database
ditutup melalui `db.$disconnect()`.

Pada `vite.config.ts`, Vite menggunakan plugin Svelte dan port
pengembangan 5173. Pengaturan `strictPort` mencegah Vite berpindah port
secara otomatis apabila port tersebut sedang digunakan.

Workflow GitHub Actions menjalankan instalasi dependensi, migrasi,
pengujian backend, pemeriksaan web, dan build. Job Flutter menjalankan
analisis serta pengujian Flutter.

## 4. Perintah yang Digunakan

Perintah dijalankan dari root repository.

``` bash
npm --prefix lampiran-kode-lengkap/backend install
npm --prefix lampiran-kode-lengkap/backend run generate
npm --prefix lampiran-kode-lengkap/backend run db:deploy
npm --prefix lampiran-kode-lengkap/backend test
npm --prefix lampiran-kode-lengkap/web install
npm --prefix lampiran-kode-lengkap/web run check
npm --prefix lampiran-kode-lengkap/web run build
npm --prefix lampiran-kode-lengkap/web run preview -- --port 5174 --strictPort
```

Konfigurasi PowerShell:

``` powershell
$env:RUN_DB_TESTS="1"
$env:VITE_API_URL="http://localhost:3000/api/v1"
```

Tidak ada perubahan pada source utama aplikasi. Pengaturan dilakukan
melalui variabel lingkungan sebelum proses build.

## 5. Hasil Praktikum

### 5.1 Hasil Perintah

  -----------------------------------------------------------------------
  No.                     Perintah                Hasil aktual
  ----------------------- ----------------------- -----------------------
  1                       Backend install         Berhasil

  2                       Backend generate        Percobaan pertama gagal
                                                  dengan EPERM, percobaan
                                                  kedua berhasil

  3                       Database deploy         Tidak ada migrasi
                                                  tertunda

  4                       Backend test            5 tes berhasil

  5                       Web install             Berhasil

  6                       Web check               0 error dan 0 warning

  7                       Web build               Berhasil, folder `dist`
                                                  terbentuk

  8                       Web preview             Berhasil pada port 5174
  -----------------------------------------------------------------------

### 5.2 Bukti Pengujian

![Gambar 2. Instalasi
backend](kegiatan-praktikum/screenshots/bukti-01-install-backend.png)

*Gambar 2. Instalasi dependensi backend berhasil.*

![Gambar 3. Generate
gagal](kegiatan-praktikum/screenshots/bukti-02a-generate-error.png)

*Gambar 3. Percobaan pertama generate mengalami EPERM karena file engine
tidak dapat diganti.*

![Gambar 4. Generate
berhasil](kegiatan-praktikum/screenshots/bukti-02-generate-prisma.png)

*Gambar 4. Generate berhasil setelah proses backend yang masih berjalan
dihentikan.*

![Gambar 5. Database
deploy](kegiatan-praktikum/screenshots/bukti-03-db-deploy.png)

*Gambar 5. Migrasi database telah diterapkan dan tidak ada migrasi
tertunda.*

![Gambar 6. Backend
test](kegiatan-praktikum/screenshots/bukti-04-test-backend.png)

*Gambar 6. Lima pengujian backend berhasil dijalankan.*

![Gambar 7. Instalasi
web](kegiatan-praktikum/screenshots/bukti-05-install-web.png)

*Gambar 7. Instalasi dependensi web berhasil.*

![Gambar 8. Web
check](kegiatan-praktikum/screenshots/bukti-06-check-web.png)

*Gambar 8. Pemeriksaan web menghasilkan 0 error dan 0 warning.*

![Gambar 9. Web
build](kegiatan-praktikum/screenshots/bukti-07-build-web.png)

*Gambar 9. Proses build web berhasil dan menghasilkan folder `dist`.*

### 5.3 Pengujian Berhasil dan Gagal

  ------------------------------------------------------------------------------------
  Kasus             Langkah/input       Hasil diharapkan  Hasil aktual
  ----------------- ------------------- ----------------- ----------------------------
  Berhasil          Membuka preview     Login berhasil    Login dan permintaan profil
                    `localhost:5174`,   dan data pengguna memperoleh status 200.
                    lalu login dengan   tampil            Daftar jadwal berhasil
                    NIM `2026002` dan                     dimuat.
                    password benar                        

  Gagal             Login dengan NIM    Login ditolak     API memberikan status 401
                    `2026002` dan                         dan pesan
                    password salah                        `NIM atau password salah`.
  ------------------------------------------------------------------------------------

### 5.4 Pemeriksaan Koneksi API

Web hasil build dijalankan pada `localhost:5174`. Pemeriksaan Network
menunjukkan browser mengirim permintaan ke API lokal
`http://localhost:3000/api/v1`.

![Gambar 10. Preview
web](kegiatan-praktikum/screenshots/bukti-08-preview-web.png)

*Gambar 10. Halaman web berhasil dibuka dan menampilkan data.*

![Gambar 11. Network
API](kegiatan-praktikum/screenshots/bukti-09-network-api.png)

*Gambar 11. Detail request login dengan status 200 OK.*

![Gambar 12. Daftar
Network](kegiatan-praktikum/screenshots/bukti-09a-network-daftar.png)

*Gambar 12. Daftar request dari browser ke backend.*

![Gambar 13. Kasus login
gagal](kegiatan-praktikum/screenshots/bukti-11-kasus-gagal.png)

*Gambar 13. Login dengan password salah menghasilkan status 401.*

### 5.5 Workflow CI

Workflow GitHub Actions belum dijalankan karena perubahan belum di-push
ke repository. Oleh karena itu, laporan ini menggunakan hasil
pemeriksaan lokal.

  Tahapan CI                 Hasil lokal
  -------------------------- ----------------------------------
  Instalasi backend          Berhasil
  Generate Prisma            Berhasil setelah percobaan ulang
  Migrasi database           Tidak ada migrasi tertunda
  Test backend               5 tes lulus
  Instalasi web              Berhasil
  Web check                  0 error dan 0 warning
  Web build                  Berhasil
  Flutter analyze dan test   Belum dijalankan

CI berbeda dengan pengujian lokal karena workflow menggunakan `npm ci`
pada lingkungan baru. CI juga belum dapat dianggap berhasil sebelum
workflow benar-benar dijalankan di GitHub Actions.

## 6. Runbook Rilis

### 6.1 Konfigurasi

Backend membutuhkan `DATABASE_URL`, `JWT_SECRET`, `WEB_ORIGIN`, dan
`PORT`. Nilai rahasia tidak boleh dimasukkan ke laporan atau repository.
Backend dijalankan dari folder backend menggunakan `npm start`.

### 6.2 Migrasi Database

Sebelum rilis, pastikan backup tersedia. Jalankan `db:deploy` untuk
menerapkan migrasi yang sudah tersimpan di repository. Jangan
menggunakan `migrate dev` pada database produksi.

### 6.3 Backup dan Restore

Contoh perintah backup:

``` bash
mysqldump -u <pengguna> -p <nama_basis_data> > cadangan.sql
```

Contoh perintah restore:

``` bash
mysql -u <pengguna> -p <nama_basis_data_uji> < cadangan.sql
```

Hasil restore perlu diperiksa agar data dapat dipastikan kembali dengan
benar.

### 6.4 Health Check

Pengujian menunjukkan bahwa endpoint kesehatan yang digunakan adalah
`/api/v1/health`. Alamat `/health` menghasilkan route tidak ditemukan.

![Gambar 14. Health check tanpa
prefix](kegiatan-praktikum/screenshots/bukti-10a-health-tanpa-prefix.png)

*Gambar 14. Permintaan ke `/health` tidak menemukan route.*

![Gambar 15. Health check
berhasil](kegiatan-praktikum/screenshots/bukti-10-health.png)

*Gambar 15. Permintaan ke `/api/v1/health` menghasilkan status ok.*

Setelah rilis, pemeriksaan dilanjutkan dengan login, membaca daftar
data, melakukan satu transaksi, dan memastikan data tetap tersedia
setelah backend dijalankan ulang. Pada percobaan ini, transaksi dan
pengujian restart belum dilakukan.

### 6.5 Rollback

Jika aplikasi mengalami masalah, catat versi aplikasi, commit, dan versi
migrasi. Kembalikan kode ke versi sebelumnya. Jika perubahan database
tidak sesuai dengan kode lama, pemulihan database perlu dilakukan dari
backup. Setelah itu, jalankan kembali smoke test.

## 7. Kendala Praktikum

### 7.1 Kendala Generate

Generate pertama mengalami EPERM karena file engine Prisma tidak dapat
diganti. Setelah proses backend dihentikan, generate dijalankan kembali
dan berhasil.

### 7.2 Kendala CORS

Pada percobaan pertama, preview berjalan pada port 4173 dan muncul pesan
`Failed to fetch`. Penyebabnya adalah port tersebut tidak tercantum
dalam `WEB_ORIGIN`.

![Gambar 16. Failed to
fetch](kegiatan-praktikum/screenshots/bukti-08a-failed-fetch.png)

*Gambar 16. Kegagalan mengambil data ketika preview menggunakan port
4173.*

![Gambar 17.
WEB_ORIGIN](kegiatan-praktikum/screenshots/bukti-08b-web-origin.png)

*Gambar 17. Konfigurasi origin web pada backend.*

Masalah diselesaikan dengan menjalankan preview pada port 5174
menggunakan opsi `--strictPort`, sehingga alamat web sesuai dengan
konfigurasi backend.

Kegiatan yang belum dilakukan adalah menjalankan workflow CI di GitHub,
menggunakan URL API staging HTTPS, melakukan transaksi dan restart pada
smoke test, serta menjalankan pengujian Flutter.

## 8. Jawaban Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Input konfigurasi backend berasal dari environment, yaitu
`DATABASE_URL`, `JWT_SECRET`, `WEB_ORIGIN`, dan `PORT`. Nilai tersebut
dibaca melalui `process.env` pada `backend/src/server.js`. Koneksi
database diperiksa menggunakan `db.$connect()`. Untuk web, alamat API
berasal dari `VITE_API_URL` yang digunakan saat proses build. Pada fitur
login, pengguna memasukkan NIM dan password melalui halaman web,
kemudian data dikirim ke endpoint `POST /api/v1/auth/login` untuk
diperiksa oleh backend.

### 2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

Fungsi `db.$connect()` mengaktifkan koneksi database, sedangkan
`app.listen()` menjalankan server agar dapat menerima request. Ketika
server dihentikan, `server.close()` dan `db.$disconnect()` digunakan
untuk menutup layanan dan koneksi database. Pesan server siap
ditampilkan pada terminal setelah callback `listen` dijalankan. Pada
halaman login, hasil ditampilkan setelah respons API diterima, baik
berupa login berhasil maupun pesan kesalahan.

### 3. Apa yang terjadi jika request gagal sebelum dan sesudah penyimpanan?

Contohnya adalah `db.$connect()` pada `backend/src/server.js`. Jika
koneksi database gagal sebelum server dijalankan, proses tidak
melanjutkan ke `app.listen()`, sehingga backend tidak menerima request.
Jika koneksi sudah berhasil dan server berjalan, kegagalan suatu request
ditangani pada operasi tersebut. Data yang sudah tersimpan tidak
otomatis hilang. Saat server dihentikan secara normal, koneksi ditutup
melalui `server.close()` dan `db.$disconnect()`. Pengembalian data
apabila transaksi gagal tetap bergantung pada mekanisme transaksi di
fungsi penyimpanan.

## 9. Kesimpulan

Praktikum Pertemuan 15 membahas proses persiapan aplikasi sebelum rilis.
Pengujian lokal menunjukkan bahwa instalasi backend dan web berhasil,
Prisma Client dapat dibuat, migrasi database tidak memiliki pekerjaan
tertunda, lima tes backend lulus, serta pemeriksaan web menghasilkan 0
error dan 0 warning. Build web juga berhasil menghasilkan folder `dist`.

Pengujian browser menunjukkan bahwa aplikasi dapat terhubung ke API.
Login dengan password benar berhasil, sedangkan password salah ditolak
dengan status 401. Kendala EPERM dan CORS dapat diatasi dengan
menghentikan proses yang mengunci file Prisma dan menggunakan port
preview yang sesuai dengan `WEB_ORIGIN`.

Workflow CI GitHub Actions, pengujian staging, transaksi pada smoke
test, dan pengujian Flutter belum dilakukan. Hal tersebut dicatat
sebagai pekerjaan lanjutan dan tidak dinyatakan berhasil sebelum
benar-benar diuji.
