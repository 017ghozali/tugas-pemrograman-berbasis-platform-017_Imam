# Laporan Praktikum Pertemuan 14: Integrasi & Pengujian Sistem

| Identitas | Keterangan |
|---|---|
| Nama | Imam Ghozeli |
| NIM | 2024520017 |
| Program Studi | Informatika |
| Fakultas | Teknik |
| Universitas | Universitas Madura |

## 1. Tujuan Praktikum

Praktikum ini bertujuan untuk memeriksa keterhubungan aplikasi web dan mobile dengan backend serta database yang sama. Pengujian juga dilakukan untuk mengetahui sumber masalah apabila terjadi kegagalan, baik pada tampilan aplikasi, koneksi jaringan, layanan API, maupun database.

## 2. Lingkungan Pengujian

| Komponen | Keterangan |
|---|---|
| Sistem operasi | Windows (x64) |
| Node.js | v24.21.0 |
| Vite (web) | v6.4.6 |
| Backend | `http://localhost:3000/api/v1` (Express, Prisma, dan MySQL) |
| Flutter | Isi sesuai hasil `flutter --version` |
| Commit | Isi sesuai hasil `git rev-parse --short HEAD` |
| Browser Flutter web | Google Chrome |

> **Catatan:** Versi Flutter, commit, hasil aktual, dan bukti screenshot perlu diperiksa serta disesuaikan dengan lingkungan dan percobaan Imam Ghozeli. Jangan mencantumkan hasil yang belum dijalankan.

## 3. Perintah Pengujian

Perintah berikut dijalankan dari root repository, kecuali jika terdapat perintah `cd`. Pastikan backend dan database sudah aktif sebelum menjalankan pengujian.

```powershell
# Memeriksa layanan API
curl.exe -i http://localhost:3000/api/v1/health

# Menjalankan demo HTTP
node lampiran-kode-lengkap/scripts/demo.mjs

# Menjalankan pengujian database
cd lampiran-kode-lengkap/backend
$env:RUN_DB_TESTS="1"; npm test

# Kembali ke folder lampiran-kode-lengkap
cd ..

# Memeriksa dan membangun aplikasi web
npm --prefix web run check
npm --prefix web run build

# Pengujian Flutter
cd mobile
flutter analyze
flutter test
```

## 4. Tabel Kasus Pengujian

Tabel berikut merupakan format pencatatan pengujian. Isi hasil aktual dan nama bukti berdasarkan hasil percobaan yang benar-benar dilakukan.

| No. | Kasus Pengujian | Langkah / Input | Hasil yang Diharapkan | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|---|---|
| 1 | Pemeriksaan API | `curl.exe -i http://localhost:3000/api/v1/health` | API memberikan HTTP 200 | Isi setelah diuji | Sesuaikan | ![Bukti health check](kegiatan-praktikum/screenshots/01-health.png) |
| 2 | Login dengan password salah | Login menggunakan NIM `2026002` dan password yang salah | API memberikan HTTP 401 | Isi setelah diuji | Sesuaikan | ![Bukti demo HTTP](kegiatan-praktikum/screenshots/02-demo-http.png) |
| 3 | Login dengan data benar | Login menggunakan akun admin dan mahasiswa | Login berhasil dan token diterima | Isi setelah diuji | Sesuaikan | ![Bukti demo HTTP](kegiatan-praktikum/screenshots/02-demo-http.png) |
| 4 | Mahasiswa mencoba membuat jadwal | Mengirim `POST /jadwal` dengan token mahasiswa | API menolak dengan HTTP 403 | Isi setelah diuji | Sesuaikan | ![Bukti demo HTTP](kegiatan-praktikum/screenshots/02-demo-http.png) |
| 5 | Input kapasitas tidak valid | Admin mengirim jadwal dengan kapasitas `0` | API memberikan HTTP 400 | Isi setelah diuji | Sesuaikan | ![Bukti demo HTTP](kegiatan-praktikum/screenshots/02-demo-http.png) |
| 6 | Pendaftaran peserta | Mahasiswa mengirim permintaan pendaftaran | Pendaftaran berhasil dengan HTTP 201 | Isi setelah diuji | Sesuaikan | ![Bukti demo HTTP](kegiatan-praktikum/screenshots/02-demo-http.png) |
| 7 | Pendaftaran berulang | Mahasiswa mengirim pendaftaran yang sama kembali | API menolak dengan HTTP 409 | Isi setelah diuji | Sesuaikan | ![Bukti demo HTTP](kegiatan-praktikum/screenshots/02-demo-http.png) |
| 8 | Kapasitas kelas penuh | Dua mahasiswa mencoba mengambil satu kursi secara bersamaan | Satu pendaftaran diterima dan satu ditolak; jumlah peserta di database tetap satu | Isi setelah diuji | Sesuaikan | ![Bukti pengujian kelas penuh](kegiatan-praktikum/screenshots/08-kelas-penuh.png) |
| 9 | Backend tidak aktif | Hentikan backend, kemudian akses endpoint health | Client mendapatkan kesalahan koneksi, bukan respons HTTP | Isi setelah diuji | Sesuaikan | ![Bukti API tidak aktif](kegiatan-praktikum/screenshots/09-api-mati.png) |
| 10 | Mengakses jadwal yang tidak tersedia | Mengakses `GET /jadwal/:id` setelah data dihapus | API memberikan HTTP 404 | Isi setelah diuji | Sesuaikan | ![Bukti demo HTTP](kegiatan-praktikum/screenshots/02-demo-http.png) |
| 11 | Pemeriksaan dan build web | Jalankan `npm --prefix web run check` dan `npm --prefix web run build` | Pemeriksaan kode berhasil dan proses build selesai | Isi setelah diuji | Sesuaikan | ![Bukti Svelte check](kegiatan-praktikum/screenshots/11a-svelte-check.png) ![Bukti Svelte build](kegiatan-praktikum/screenshots/11b-svelte-build.png) |
| 12 | Analisis dan test Flutter | Jalankan `flutter analyze` dan `flutter test` | Tidak ditemukan masalah analisis dan seluruh test berhasil | Isi setelah diuji | Sesuaikan | ![Flutter analyze sebelum perbaikan](kegiatan-praktikum/screenshots/12a-flutter-analyze-sebelum.png)
![Flutter analyze dan test setelah perbaikan](kegiatan-praktikum/screenshots/12b-flutter-sesudah.png) |
| 13 | Integrasi web dan mobile | Admin membuat jadwal melalui web, mahasiswa mendaftar melalui Flutter, lalu data dimuat ulang pada web | Perubahan jumlah peserta dapat terlihat setelah web memuat ulang data | Isi setelah diuji | Sesuaikan | ![Flutter berhasil memuat jadwal dari backend](kegiatan-praktikum/screenshots/13e-flutter-berhasil-memuat.png) |

**Catatan pengujian:** Aplikasi pada modul ini belum menggunakan sinkronisasi push. Oleh sebab itu, perubahan dari client lain akan terlihat setelah aplikasi meminta data kembali atau melakukan refresh.

## 5. Latihan 2: Pengujian Kapasitas Satu Peserta

Pengujian ini digunakan untuk mengetahui apakah sistem dapat menjaga jumlah peserta ketika dua permintaan pendaftaran masuk pada waktu yang hampir bersamaan, sedangkan kapasitas jadwal hanya satu orang.

Pada implementasi yang menggunakan transaksi database, proses pendaftaran diperiksa agar tidak melebihi kapasitas. Hasil yang diharapkan adalah satu permintaan berhasil disimpan, sedangkan permintaan lainnya ditolak dengan status 409. Jumlah peserta yang tersimpan harus tetap satu.

| Kondisi | Hasil Pengujian | Status |
|---|---|---|
| Menggunakan transaksi | Isi berdasarkan hasil `RUN_DB_TESTS=1` | Sesuaikan |
| Tanpa transaksi pada branch percobaan | Isi setelah percobaan dilakukan | Sesuaikan |

Pengujian tanpa transaksi dilakukan hanya pada branch percobaan. Perubahan tersebut tidak boleh digabungkan ke branch utama. Setelah selesai, kembalikan repository ke kondisi semula.

## 6. Latihan 3: Analisis dan Perbaikan Error

Bagian ini digunakan untuk mencatat masalah yang ditemukan selama proses pengujian. Contoh berikut dapat dijadikan acuan analisis apabila gejalanya benar-benar ditemukan pada perangkat yang digunakan.

### 6.1 Masalah pada Pengujian Flutter

Salah satu kemungkinan masalah adalah kegagalan `flutter analyze` karena file pengujian masih menggunakan nama class bawaan template, sedangkan class utama aplikasi memiliki nama berbeda.

Perbaikan dilakukan dengan memeriksa `mobile/test/widget_test.dart` dan menyesuaikan pengujian dengan komponen aplikasi yang sebenarnya. Selain itu, pastikan dependensi seperti `flutter_lints` sudah tercantum pada `pubspec.yaml`.

Verifikasi ulang dilakukan menggunakan:

```powershell
flutter pub get
flutter analyze
flutter test
```

Catat hasil aktual setelah seluruh perintah selesai dijalankan.

### 6.2 Masalah Alamat API pada Flutter Web

Alamat `10.0.2.2` digunakan untuk mengakses host dari emulator Android. Jika aplikasi Flutter dijalankan melalui Chrome pada komputer yang sama dengan backend, alamat tersebut tidak sesuai untuk pengujian browser.

Untuk pengujian Flutter web, alamat API dapat diarahkan ke:

```text
http://localhost:3000/api/v1
```

Setelah mengubah konfigurasi, jalankan kembali aplikasi dan periksa apakah daftar jadwal dapat dimuat. Jika masih gagal, periksa pesan pada terminal dan tab Network browser.

### 6.3 Masalah CORS

CORS merupakan aturan browser yang mengatur apakah suatu halaman web boleh mengakses layanan dari origin yang berbeda. Jika backend hanya mengizinkan origin web Svelte, sedangkan Flutter web berjalan pada port lain, browser dapat menolak request.

Pemeriksaan dilakukan pada konfigurasi `WEB_ORIGIN` di file `.env` dan pengaturan CORS pada `backend/src/server.js`. Pastikan backend mengizinkan origin yang benar dan nilai beberapa origin diproses sebagai daftar origin, bukan satu teks gabungan.

Setelah konfigurasi diperbaiki, mulai ulang backend dan uji kembali aplikasi Flutter web. Jangan memasukkan file `.env` yang berisi konfigurasi rahasia ke repository.

> Isi bagian ini berdasarkan masalah yang benar-benar ditemukan. Jika tidak mengalami masalah tersebut, tuliskan bahwa pengujian tidak menemukan kendala terkait.

## 7. Pertanyaan Penjelasan Kode

### 1. Dari mana input fitur berasal dan pada bagian mana input tersebut diperiksa?

Input fitur berasal dari pengguna melalui halaman aplikasi. Pada aplikasi Flutter, pengguna memasukkan NIM dan password melalui komponen formulir. Sebelum dikirim, nilai tersebut diperiksa menggunakan fungsi `validator` agar data yang dimasukkan sesuai dengan ketentuan.

Setelah lolos pemeriksaan awal, data dikirim ke backend dalam format JSON melalui fungsi pada `mobile/lib/api.dart`. Selanjutnya, backend melakukan pemeriksaan kembali terhadap data yang diterima. Validasi data dilakukan pada bagian aplikasi backend, sedangkan pemeriksaan hak akses dilakukan melalui middleware autentikasi dan otorisasi.

Dengan demikian, pemeriksaan tidak hanya dilakukan pada tampilan aplikasi. Backend tetap melakukan validasi agar permintaan yang tidak sesuai tidak langsung diproses.

### 2. Fungsi apa yang bertugas mengubah data atau state, dan kapan hasilnya ditampilkan kepada pengguna?

Salah satu fungsi yang melakukan perubahan data adalah `daftarPeserta()` pada file `backend/src/jadwal-service.js`. Fungsi tersebut bertugas memproses pendaftaran mahasiswa ke suatu jadwal dan menyimpan data peserta ke database MySQL melalui Prisma.

Pada sisi Flutter, proses pendaftaran dijalankan melalui fungsi `daftar()` di `mobile/lib/main.dart`. Fungsi tersebut mengirim permintaan ke API. Setelah proses dari server selesai, aplikasi dapat memuat ulang data dan memperbarui tampilan menggunakan `setState`.

Hasil proses ditampilkan setelah aplikasi menerima respons dari API dan menyelesaikan proses pemuatan data. Jika pendaftaran berhasil, pengguna memperoleh informasi bahwa pendaftaran telah diproses. Sebaliknya, apabila terjadi kesalahan, aplikasi menampilkan pesan kegagalan yang sesuai.

### 3. Apa yang terjadi jika request gagal sebelum penyimpanan dan setelah penyimpanan? Jelaskan menggunakan satu fungsi.

Contoh yang dapat digunakan adalah fungsi `daftarPeserta()` pada `backend/src/jadwal-service.js`.

- **Kegagalan sebelum data disimpan:** Apabila kapasitas jadwal sudah terpenuhi atau mahasiswa sudah terdaftar sebelumnya, proses pendaftaran ditolak oleh backend. Sistem mengirimkan kesalahan dengan status 409 dan tidak menambahkan data peserta baru ke database.
- **Kegagalan setelah data disimpan:** Ada kemungkinan proses penyimpanan di server berhasil, tetapi respons tidak sampai ke aplikasi karena koneksi terputus atau terjadi timeout. Dalam keadaan tersebut, aplikasi dapat menampilkan pesan gagal meskipun data sebenarnya sudah tersimpan. Jika pengguna langsung mengulangi pendaftaran, server dapat menolak permintaan tersebut sebagai pendaftaran duplikat dengan status 409.

Untuk menghindari kesalahan dalam membaca kondisi tersebut, aplikasi sebaiknya meminta data terbaru dari server sebelum pengguna mencoba melakukan pendaftaran kembali. Langkah ini membantu memastikan apakah pendaftaran sebelumnya sudah tersimpan atau belum.

## 8. Kendala yang Dialami

Tuliskan kendala berdasarkan pengalaman selama praktikum. Beberapa contoh yang dapat digunakan apabila memang terjadi:

1. Perintah demo tidak dapat dijalankan karena posisi terminal tidak berada pada folder repository yang tepat. Penyelesaiannya adalah memeriksa direktori aktif dan menjalankan perintah dari lokasi yang sesuai.
2. Perintah npm mengalami kesalahan lokasi folder. Penyelesaiannya adalah menyesuaikan nilai `--prefix` atau berpindah ke direktori proyek yang benar.
3. Flutter tidak dapat dijalankan pada target Windows karena toolchain Visual Studio belum tersedia. Alternatif pengujian dapat menggunakan Chrome apabila konfigurasi aplikasi mendukungnya.
4. Aplikasi Flutter web tidak dapat mengambil data dari backend karena alamat API atau konfigurasi CORS belum sesuai.

Hapus atau ubah contoh kendala yang tidak dialami. Tambahkan bukti screenshot untuk kendala yang benar-benar terjadi.

## 9. Kesimpulan

Praktikum integrasi dan pengujian sistem memberikan pemahaman mengenai hubungan antara aplikasi web, aplikasi mobile, backend, dan database. Melalui pengujian beberapa kondisi, dapat diketahui bahwa setiap lapisan memiliki fungsi dan kemungkinan kesalahan yang berbeda.

Pengujian juga membantu memeriksa aturan pendaftaran, hak akses pengguna, validasi input, serta pembatasan kapasitas peserta. Pada skenario satu kursi terakhir, transaksi database diperlukan agar dua permintaan yang masuk bersamaan tidak menyebabkan jumlah peserta melampaui kapasitas.

Selain itu, proses pengujian lintas client menunjukkan pentingnya penggunaan backend dan database yang sama. Data dari client lain dapat ditampilkan setelah aplikasi memuat ulang data dari server. Dengan demikian, pengujian tidak cukup hanya dilakukan pada satu tampilan, tetapi perlu memeriksa proses dari pengguna hingga penyimpanan data.

---



## 10. Galeri Bukti Pengujian

### 10.1 Pemeriksaan API dan Demo HTTP

![Health check API](kegiatan-praktikum/screenshots/01-health.png)

![Pengujian demo HTTP](kegiatan-praktikum/screenshots/02-10-demo-http.png)

### 10.2 Kendala Menjalankan Demo dan Perintah NPM

![Kendala path demo](kegiatan-praktikum/screenshots/02-kendala-path-demo.png)

![Kendala path perintah NPM](kegiatan-praktikum/screenshots/11-kendala-path-npm.png)

### 10.3 Pengujian Database dan Kondisi API Mati

![Pengujian kapasitas kelas penuh](kegiatan-praktikum/screenshots/08-kelas-penuh.png)

![Pengujian saat API tidak aktif](kegiatan-praktikum/screenshots/09-api-mati.png)

![Pengujian transaksi](kegiatan-praktikum/screenshots/14-percobaan-dengan-transaksi.png)

### 10.4 Pemeriksaan Aplikasi Web

![Svelte check](kegiatan-praktikum/screenshots/11a-svelte-check.png)

![Svelte build](kegiatan-praktikum/screenshots/11b-svelte-build.png)

### 10.5 Pengujian dan Perbaikan Flutter

![Flutter analyze sebelum perbaikan](kegiatan-praktikum/screenshots/12a-flutter-analyze-sebelum.png)

![Flutter pub get](kegiatan-praktikum/screenshots/12a-flutter-pub-get.png)

![Widget test lama](kegiatan-praktikum/screenshots/12a-widget-test-lama.png)

![Flutter setelah perbaikan](kegiatan-praktikum/screenshots/12b-flutter-sesudah.png)

### 10.6 Kendala Flutter Web dan Perbaikan CORS

![Kendala menjalankan Flutter Windows](kegiatan-praktikum/screenshots/13-kendala-flutter-windows.png)

![Flutter web mengalami timeout](kegiatan-praktikum/screenshots/13a-flutter-timeout.png)

![Flutter web mengalami CORS](kegiatan-praktikum/screenshots/13b-flutter-cors.png)

![CORS setelah perubahan environment](kegiatan-praktikum/screenshots/13c-flutter-cors-setelah-env.png)

![Header CORS sebelum pemisahan origin](kegiatan-praktikum/screenshots/13d-header-cors-sebelum-split.png)

![Flutter berhasil memuat jadwal](kegiatan-praktikum/screenshots/13e-flutter-berhasil-memuat.png)
