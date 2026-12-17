# LAPORAN PRAKTIKUM PERTEMUAN 6

## Penerapan Transaksi Database dan Pengujian Integrasi

**Nama:** Imam Ghozeli  
**NIM:** 2024520017

### 1. Tujuan Praktikum

Kegiatan praktikum pada pertemuan keenam membahas penggunaan transaksi database dalam fitur pendaftaran kegiatan. Melalui praktikum ini, dilakukan pemahaman mengenai cara sistem memeriksa ketersediaan kapasitas, mencegah satu pengguna mendaftar lebih dari satu kali, menangani konflik transaksi, dan mempertahankan kesesuaian data ketika beberapa permintaan diproses pada waktu yang berdekatan.

Praktikum ini juga memperkenalkan alur komunikasi antara frontend, backend, dan database. Selain itu, dipelajari perbedaan penanganan kesalahan yang terjadi sebelum data disimpan dan ketika proses transaksi belum berhasil diselesaikan.

### 2. File yang Digunakan

Beberapa bagian program yang menjadi bahan implementasi dan pengujian adalah:

1. `lampiran-kode-lengkap/backend/src/jadwal-service.js`  
   Berisi layanan untuk menjalankan pendaftaran peserta, mengecek kapasitas kegiatan, serta mengelola transaksi database.

2. `lampiran-kode-lengkap/backend/src/errors.js`  
   Menyediakan penanganan error agar aplikasi dapat mengirimkan status HTTP sesuai dengan jenis kesalahan.

3. `lampiran-kode-lengkap/backend/src/app.js`  
   Mengatur endpoint API dan menjadi bagian backend yang menerima serta memproses request dari pengguna.

4. `lampiran-kode-lengkap/backend/test/api.test.js`  
   Berisi pengujian API, termasuk autentikasi, otorisasi, validasi, dan operasi CRUD.

5. `lampiran-kode-lengkap/backend/test/mysql.test.js`  
   Digunakan untuk memeriksa perilaku transaksi MySQL saat dua permintaan pendaftaran berlangsung secara bersamaan.

6. `lampiran-kode-lengkap/backend/test/seed.test.js`  
   Digunakan untuk memastikan proses seed dapat dijalankan berulang kali tanpa membuat data menjadi ganda.

### 3. Penerapan Transaksi pada Database

Bagian utama penerapan transaksi terdapat pada file `jadwal-service.js`, terutama fungsi `serializable()` dan `daftarPeserta()`.

Fungsi `serializable()` menjalankan transaksi dengan tingkat isolasi Serializable. Penggunaan tingkat isolasi ini bertujuan mengatur akses data agar permintaan yang berlangsung bersamaan tidak menghasilkan perubahan yang saling bertentangan.

Sementara itu, fungsi `daftarPeserta()` menangani proses pendaftaran dengan tahapan pemeriksaan berikut:

- Memastikan jadwal yang diminta benar-benar tersedia.
- Memeriksa apakah pengguna sebelumnya sudah menjadi peserta pada jadwal tersebut.
- Menghitung peserta yang telah tercatat.
- Membandingkan jumlah peserta dengan batas kapasitas jadwal.
- Menambahkan data pendaftaran apabila semua ketentuan terpenuhi.

Sistem memberikan status HTTP 404 apabila jadwal tidak ditemukan. Jika pengguna melakukan pendaftaran ulang atau kapasitas telah terpenuhi, proses ditolak dengan status HTTP 409.

### 4. Langkah Menjalankan Program dan Test

Perintah dijalankan melalui terminal Visual Studio Code. Pengujian umum dilakukan dari direktori backend.

**4.1. Menjalankan test**

Masuk terlebih dahulu ke folder backend:

```powershell
cd lampiran-kode-lengkap/backend
```

Setelah berada di direktori tersebut, jalankan:

```powershell
npm test
```

**4.2. Menjalankan test yang melibatkan MySQL**

Sebelum pengujian integrasi dilakukan, pastikan layanan MySQL aktif dan database telah melalui proses migrasi.

Pada PowerShell, jalankan perintah berikut:

```powershell
$env:RUN_DB_TESTS="1"
npm test
```

Dengan mengaktifkan variabel `RUN_DB_TESTS`, rangkaian pengujian juga mencakup integrasi database, transaksi MySQL, dan pengujian seed.

### 5. Hasil Pengujian

Dari hasil pengujian terakhir yang dicantumkan pada materi praktikum, diperoleh rekap berikut:

| No. | Skenario yang diuji | Hasil |
|---:|---|---|
| 1 | Pengujian HTTP untuk autentikasi, hak akses, validasi, dan CRUD | Berhasil |
| 2 | Transaksi ketika kelas penuh, terjadi pendaftaran ganda, atau kapasitas diturunkan | Berhasil |
| 3 | Percobaan ulang transaksi untuk konflik P2034 dengan batas maksimal tiga kali | Berhasil |
| 4 | Dua request MySQL memperebutkan satu kursi, pemeriksaan data tersimpan, dan relasi cascade | Berhasil |
| 5 | Menjalankan seed berulang kali tanpa menggandakan data atau menimpa pekerjaan mahasiswa | Berhasil |

**Ringkasan hasil otomatis:**

- Total test: 5
- Test berhasil: 5
- Test gagal: 0
- Test dibatalkan: 0
- Test dilewati: 0

Berdasarkan rekap tersebut, kelima pengujian yang dijalankan pada eksekusi terakhir dinyatakan berhasil. Tidak terdapat test yang gagal, dibatalkan, ataupun dilewati.

### 6. Pelaksanaan Latihan dan Verifikasi

**6.1. Menguji batas kapasitas satu peserta**

Pada skenario ini, kapasitas jadwal ditetapkan hanya untuk satu orang. Pengguna pertama mencoba mendaftar ketika belum ada peserta, kemudian pengguna kedua mengirim pendaftaran untuk jadwal yang sama.

Hasil yang diharapkan adalah request pengguna pertama diterima dengan status HTTP 201. Setelah kursi terisi, pendaftaran pengguna kedua harus ditolak dengan status HTTP 409 karena kapasitas sudah tidak tersedia.

**6.2. Memeriksa perubahan nilai kapasitas**

Pengujian berikutnya berkaitan dengan perubahan kapasitas jadwal. Nilai yang dicoba adalah 0 dan 1 ketika sudah terdapat satu peserta.

Nilai kapasitas 0 seharusnya tidak diterima karena tidak sesuai dengan ketentuan validasi angka. Untuk nilai 1, sistem perlu melihat jumlah peserta yang telah terdaftar dan menerapkan aturan bisnis yang berlaku.

Dua pemeriksaan tersebut mempunyai tujuan berbeda. Validasi input memastikan nilai yang dimasukkan memenuhi format dan batas yang diperbolehkan. Adapun pemeriksaan aturan bisnis memastikan perubahan kapasitas tidak bertentangan dengan data peserta yang sudah tersimpan.

**6.3. Memeriksa integrasi dengan MySQL**

Pengujian integrasi dijalankan menggunakan perintah berikut:

```powershell
$env:RUN_DB_TESTS="1"
npm test
```

Pada hasil pengujian terakhir, skenario yang melibatkan MySQL dinyatakan berhasil. Ketika dua permintaan mencoba mendapatkan satu kursi yang sama, sistem dapat menjaga agar jumlah pendaftar tidak melampaui kapasitas yang ditetapkan.

### 7. Jawaban Pertanyaan Penjelasan Kode

**1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?**

Data untuk fitur pendaftaran dimasukkan oleh pengguna melalui frontend. Selanjutnya, aplikasi mengirimkan data tersebut ke backend menggunakan request API. Informasi yang dibutuhkan berkaitan dengan jadwal yang dipilih dan pengguna yang akan mengikuti kegiatan.

Setelah request diterima, backend memproses data dan menerapkan pemeriksaan sebelum penyimpanan dilakukan. Pemeriksaan aturan pendaftaran terdapat pada `lampiran-kode-lengkap/backend/src/jadwal-service.js`, khususnya fungsi `daftarPeserta()`.

Di dalam fungsi tersebut, sistem mengecek keberadaan jadwal, kemungkinan pendaftaran yang sama, serta jumlah peserta dibandingkan dengan kapasitas yang tersedia. Pemeriksaan format atau bentuk input juga dilakukan pada sisi backend sebelum data diteruskan ke proses berikutnya.

**2. Fungsi apa yang bertugas mengubah data atau state, dan kapan pengguna menerima respons?**

Perubahan data pendaftaran ditangani oleh fungsi `daftarPeserta(db, jadwalId, userId)` dalam file `jadwal-service.js`.

Ketika seluruh pemeriksaan terpenuhi, fungsi tersebut menjalankan operasi `tx.peserta.create()` untuk memasukkan peserta ke database. Operasi ini menjadi bagian dari transaksi, sehingga proses pemeriksaan dan penyimpanan dapat dikelola sebagai satu kesatuan.

Backend mengirimkan respons setelah proses transaksi selesai. Jika transaksi berhasil, pengguna menerima respons bahwa pendaftaran telah diproses. Apabila terdapat masalah, seperti jadwal tidak tersedia, peserta sudah terdaftar, atau kapasitas penuh, backend mengirimkan status HTTP beserta pesan kesalahan yang sesuai.

**3. Apa yang terjadi jika request mengalami kegagalan sebelum dan sesudah proses penyimpanan? Gunakan satu fungsi konkret dari source.**

Contoh yang digunakan adalah fungsi `daftarPeserta()` pada file `jadwal-service.js`.

- **Kegagalan sebelum operasi penyimpanan:** Jika pemeriksaan menemukan jadwal tidak tersedia, pengguna sudah terdaftar, atau kapasitas telah penuh, proses dihentikan sebelum `tx.peserta.create()` berhasil dijalankan. Dengan demikian, tidak ada pendaftaran baru yang ditambahkan ke database.
- **Kegagalan setelah operasi penyimpanan dijalankan tetapi transaksi belum di-commit:** Perubahan yang sudah dilakukan di dalam transaksi tidak langsung menjadi data permanen. Jika transaksi berakhir dengan kegagalan sebelum commit, database membatalkan perubahan melalui mekanisme rollback. Hal ini mencegah data tersimpan sebagian.

Melalui mekanisme transaksi tersebut, sistem dapat mempertahankan konsistensi data. Pemeriksaan ini juga membantu mencegah jumlah peserta melampaui kapasitas ketika beberapa permintaan pendaftaran datang hampir bersamaan.

### 8. Alasan Pengujian Integrasi Tetap Diperlukan

Unit test berguna untuk memeriksa fungsi atau aturan tertentu secara terpisah. Namun, pengujian jenis ini belum cukup untuk memastikan perilaku database ketika beberapa request berjalan secara bersamaan.

Karena itu, pengujian integrasi perlu dilakukan dengan database MySQL yang digunakan aplikasi. Melalui pengujian tersebut, proses transaksi, tingkat isolasi Serializable, rollback, dan penanganan konflik dapat diperiksa dalam kondisi yang lebih mendekati penggunaan sebenarnya.

Kedua jenis pengujian mempunyai peran yang saling mendukung. Unit test memeriksa bagian program secara terfokus, sedangkan integration test memastikan beberapa bagian sistem dapat bekerja bersama dengan database.

### 9. Kesimpulan

Praktikum Pertemuan 6 memperlihatkan bahwa transaksi database berperan penting dalam menjaga ketepatan data pada fitur pendaftaran kegiatan. Fungsi `daftarPeserta()` tidak langsung menyimpan data, tetapi terlebih dahulu memeriksa jadwal, status pendaftaran pengguna, dan ketersediaan kapasitas. Setelah seluruh ketentuan terpenuhi, data peserta dimasukkan melalui transaksi.

Penggunaan tingkat isolasi Serializable membantu mengendalikan proses pendaftaran yang terjadi secara bersamaan. Selain itu, mekanisme retry dengan batas percobaan tertentu digunakan untuk menangani konflik transaksi P2034.

Berdasarkan rekap pengujian terakhir, lima test berhasil dijalankan dan tidak terdapat test yang gagal. Hasil tersebut mencakup pengujian API, transaksi MySQL, dan proses seed sesuai skenario yang dicantumkan dalam laporan.

### 10. Dokumentasi Bukti Pengujian

**Bukti 1. Pengujian Unit**

![Pengujian Unit](kegiatan-praktikum/screenshots/bukti-01-unit-test.png)

**Bukti 2. Pengujian Integrasi MySQL**

![Pengujian MySQL](kegiatan-praktikum/screenshots/bukti-02-mysql-test.png)

**Bukti 3. Proses Pendaftaran Berhasil**

![Pendaftaran Berhasil](kegiatan-praktikum/screenshots/bukti-03-pendaftaran-berhasil.png)

**Bukti 4. Pendaftaran Ditolak karena Kapasitas Penuh**

![Kapasitas Penuh](kegiatan-praktikum/screenshots/bukti-04-kapasitas-penuh.png)

**Bukti 5. Pemeriksaan Validasi Kapasitas**

![Validasi Kapasitas](kegiatan-praktikum/screenshots/bukti-05-validasi-kapasitas.png)
