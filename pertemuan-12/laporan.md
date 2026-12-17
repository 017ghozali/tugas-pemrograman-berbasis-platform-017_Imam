# LAPORAN PRAKTIKUM PERTEMUAN 12
## LOGIN DAN HTTP PADA FLUTTER

**Mata Kuliah:** Praktikum Pemrograman Berbasis Platform  
**Topik:** Login, HTTP Request, dan Bearer Token  
**Nama:** Imam Ghozeli  
**NIM:** 2024520017  
**Program Studi:** Informatika  
**Fakultas:** Teknik  
**Universitas:** Universitas Madura

---

## 1. Tujuan Praktikum

Kegiatan praktikum ini membahas cara aplikasi Flutter berkomunikasi dengan layanan backend menggunakan HTTP. Melalui kegiatan ini, mahasiswa mempelajari alur autentikasi, pemanfaatan token untuk mengakses layanan yang dilindungi, serta cara aplikasi memberikan respons ketika server mengirimkan status berhasil maupun gagal.

Tujuan yang ingin dicapai dalam praktikum ini meliputi:

1. Menerapkan proses masuk menggunakan NIM dan kata sandi.
2. Menampilkan identitas pengguna serta data pendaftaran setelah autentikasi berhasil.
3. Menangani kondisi ketika informasi login tidak sesuai.
4. Menambahkan Bearer Token pada permintaan yang membutuhkan autentikasi.
5. Memahami penanganan status HTTP 401 dan 204.
6. Memeriksa perilaku fungsi API melalui pengujian `MockClient`.

## 2. Persiapan dan Cara Menjalankan Aplikasi

Sebelum menjalankan aplikasi Flutter, layanan backend harus aktif pada port `3000`. Basis data juga perlu disiapkan dan migrasi harus sudah diterapkan. Setelah berada di direktori utama repository, jalankan perintah berikut:

```bash
cd lampiran-kode-lengkap/mobile
flutter pub get
flutter test
flutter run -d chrome --web-port=5173 --dart-define=API_URL=http://localhost:3000/api/v1
```

Kegunaan setiap perintah adalah:

- `flutter pub get` mengambil dan memasang paket yang dibutuhkan aplikasi.
- `flutter test` menjalankan rangkaian pengujian otomatis pada proyek mobile.
- `flutter run` membuka aplikasi Flutter melalui Google Chrome.
- `--dart-define=API_URL=...` menetapkan alamat API yang digunakan aplikasi saat berjalan.

Penggunaan alamat `http://localhost:3000/api/v1` diperlukan ketika aplikasi dijalankan melalui Chrome di komputer yang sama dengan backend. Nilai bawaan `10.0.2.2` ditujukan untuk akses dari emulator Android, sehingga tidak tepat digunakan untuk pengujian melalui Chrome.

## 3. Berkas Program yang Digunakan

| Berkas | Peran dalam aplikasi |
|---|---|
| `mobile/lib/api.dart` | Menyediakan fungsi komunikasi dengan backend, mengatur header request, serta memproses respons HTTP. |
| `mobile/lib/main.dart` | Mengatur tampilan halaman login, daftar jadwal, informasi pendaftaran, dan perubahan state aplikasi. |
| `mobile/test/api_test.dart` | Berisi pengujian fungsi API menggunakan `MockClient`, termasuk autentikasi dan penanganan status tertentu. |

## 4. Penjelasan Implementasi

### 4.1 Pengambilan input dan pemeriksaan data

Pengguna memasukkan NIM dan password melalui komponen `TextFormField` yang berada pada `mobile/lib/main.dart`. Nilai dari kedua kolom tersebut dikelola menggunakan `TextEditingController`, sehingga dapat dibaca ketika tombol masuk ditekan.

Sebelum aplikasi menghubungi server, form menjalankan pemeriksaan melalui `GlobalKey<FormState>`. Aturan yang diterapkan pada input adalah NIM terdiri dari 7 sampai 20 angka, sedangkan password memiliki panjang sekurang-kurangnya 6 karakter. Jika input belum sesuai, proses login dihentikan pada sisi aplikasi dan permintaan tidak diteruskan ke backend.

### 4.2 Tahapan autentikasi pengguna

Proses autentikasi dimulai dari fungsi `login()` di `main.dart`. Fungsi tersebut mengambil nilai NIM dan password, kemudian meneruskannya kepada `api.login()` yang terdapat di `api.dart`.

Permintaan yang dikirim memiliki ketentuan berikut:

- Metode HTTP: `POST`
- Alamat endpoint: `/auth/login`
- Data JSON: `nim` dan `password`

Ketika server menerima kredensial yang benar, respons berisi informasi pengguna dan token autentikasi. Token tersebut disimpan pada properti `token` milik objek `Api`, sedangkan nama pengguna dikembalikan agar dapat digunakan oleh tampilan aplikasi.

### 4.3 Penggunaan Bearer Token

Untuk mengakses endpoint yang memerlukan autentikasi, aplikasi perlu menyertakan token pada header HTTP. Pengaturan ini dilakukan di fungsi `request()` pada `api.dart`. Contoh bagian kode yang digunakan adalah:

```dart
if (token.isNotEmpty) {
  request.headers['Authorization'] = 'Bearer $token';
}
```

Dengan mekanisme tersebut, request yang dikirim setelah login dapat dikenali oleh backend sebagai permintaan dari pengguna yang telah terautentikasi. Jika token belum tersedia, header Authorization tidak ditambahkan.

### 4.4 Pengelolaan respons dan kondisi kesalahan

Aplikasi memeriksa kode status dari respons server. Status yang menunjukkan kegagalan, yaitu `400` atau lebih tinggi, diproses sebagai `ApiException`. Ketika server memberikan status `401`, token pada objek API dikosongkan. Pada sisi antarmuka, data nama pengguna dan daftar pendaftaran juga dibersihkan agar aplikasi kembali ke tampilan sebelum login.

Selain itu, fungsi `jalankan()` mengelola variabel `busy` sebagai penanda bahwa suatu proses sedang berlangsung. Nilainya diaktifkan ketika operasi dimulai dan dikembalikan menjadi `false` melalui blok `finally`. Pemeriksaan `mounted` dilakukan sebelum perubahan state agar aplikasi tidak memperbarui widget yang sudah tidak aktif.

### 4.5 Pemeriksaan melalui MockClient

Berkas `mobile/test/api_test.dart` menggunakan `MockClient` untuk menguji komunikasi API tanpa harus selalu menghubungi backend yang sebenarnya. Bagian yang diperiksa meliputi:

1. Kesesuaian data JSON yang dikirim ketika login dan penyertaan header Bearer pada request berikutnya.
2. Pengosongan token ketika respons menunjukkan status `401`.
3. Penanganan status `204` tanpa melakukan pembacaan body sebagai JSON.

## 5. Pelaksanaan dan Verifikasi

**Keterangan:** Hasil aktual pada tabel berikut harus disesuaikan dengan percobaan yang benar-benar dilakukan. Jangan mengubah status menjadi berhasil sebelum pengujian dan bukti pendukung tersedia.

| Skenario | Prosedur | Target hasil | Hasil aktual | Bukti |
|---|---|---|---|---|
| Pemeriksaan NIM | Isi NIM dengan jumlah digit kurang dari ketentuan, kemudian tekan tombol Masuk. | Form menampilkan pemberitahuan validasi dan tidak mengirim request login. | Belum diuji; lengkapi setelah percobaan. | ![Validasi NIM](kegiatan-praktikum/screenshots/12-01-validasi-nim.png) |
| Autentikasi ditolak | Masukkan NIM yang valid dengan password yang salah dan panjang minimal enam karakter. | Server menolak proses masuk dan aplikasi menampilkan pesan kesalahan. | Belum diuji; lengkapi setelah percobaan. | ![Login gagal](kegiatan-praktikum/screenshots/12-02-login-gagal-401.png) |
| Autentikasi diterima | Gunakan akun uji NIM `2026002` dan password `mhs123`. | Aplikasi menampilkan nama Citra beserta informasi pendaftarannya. | Belum diuji; lengkapi setelah percobaan. | ![Login berhasil](kegiatan-praktikum/screenshots/12-03-login-berhasil.png) |
| Server tidak tersedia | Setelah aplikasi berjalan, hentikan backend dan lakukan tindakan yang membutuhkan request API. | Aplikasi memberikan informasi kegagalan dan indikator proses kembali berhenti. | Belum diuji; lengkapi setelah percobaan. | ![Backend terputus](kegiatan-praktikum/screenshots/12-04-backend-terputus.png) |
| Pengujian otomatis | Jalankan perintah `flutter test` dari direktori mobile. | Pengujian autentikasi, header token, status 401, dan status 204 selesai tanpa kegagalan. | Belum diuji; lengkapi berdasarkan keluaran terminal. | ![Hasil Flutter test](kegiatan-praktikum/screenshots/12-05-flutter-test.png) |

### 5.1 Pemeriksaan kesesuaian request Flutter dan Svelte

Pemeriksaan ini bertujuan melihat apakah kedua klien menggunakan kontrak API yang sama. Bagian Flutter dapat ditinjau pada `mobile/lib/api.dart`, sedangkan bagian klien web perlu dicari pada direktori proyek Svelte sesuai susunan repository.

| Komponen yang diperiksa | Hal yang perlu dipastikan |
|---|---|
| Alamat layanan | Kedua klien mengarah ke base URL backend yang sesuai. |
| Metode HTTP | Login memakai `POST`, pembacaan data memakai `GET`, dan perubahan pendaftaran mengikuti metode endpoint yang tersedia. |
| Isi request | Data login memuat properti `nim` dan `password`. |
| Header autentikasi | Request yang dilindungi menyertakan `Authorization: Bearer <token>`. |

**Uraian hasil pemeriksaan:** Isilah bagian ini setelah kode Flutter dan Svelte benar-benar dibandingkan. Sebutkan apakah alamat endpoint, metode, isi JSON, dan header autentikasi telah sesuai. Jika ada perbedaan, jelaskan berdasarkan bagian kode yang ditemukan.

**Bukti pemeriksaan:**

![Perbandingan request Flutter dan Svelte](kegiatan-praktikum/screenshots/12-06-perbandingan-request.png)

## 6. Pembahasan Pertanyaan Kode

### 6.1 Bagaimana input diterima dan di mana validasinya dilakukan?

Data login dimasukkan melalui dua kolom formulir, yaitu kolom NIM dan password pada halaman yang dibangun di `mobile/lib/main.dart`. Masing-masing kolom terhubung dengan controller agar nilai yang diketik dapat diambil oleh fungsi login.

Pemeriksaan format dilakukan oleh validator pada komponen `Form`. Aturan NIM menggunakan pola `^\d{7,20}$`, sehingga hanya menerima angka dengan panjang 7 hingga 20 digit. Sementara itu, password harus berisi paling sedikit enam karakter. Fungsi `login()` memanggil `form.currentState!.validate()` terlebih dahulu. Apabila hasilnya tidak valid, fungsi berhenti dan tidak menjalankan permintaan autentikasi ke server.

### 6.2 Bagian program apa yang mengubah data dan bagaimana hasilnya muncul pada layar?

Perubahan data dan tampilan tidak dikerjakan oleh satu fungsi saja, melainkan melalui beberapa bagian program. `Api.login()` bertugas mengirim kredensial dan menyimpan token ketika autentikasi berhasil. Fungsi `Api.request()` menjadi penghubung untuk mengirim HTTP request, menambahkan header yang diperlukan, serta memeriksa status respons.

Di sisi tampilan, `login()` mengatur hasil autentikasi, sedangkan `muat()` mengambil kembali data jadwal dan pendaftaran pengguna. Fungsi `daftar()` dan `batal()` menjalankan perubahan data pendaftaran sebelum meminta data terbaru. Sementara itu, `jalankan()` mengatur status proses dan menangkap kesalahan yang muncul.

Setelah operasi asynchronous selesai, perubahan tampilan diterapkan melalui `setState()`. Pesan proses ditampilkan melalui komponen teks yang menggunakan variabel `pesan`. Ketika `busy` bernilai `true`, aplikasi dapat menampilkan indikator bahwa proses masih berjalan.

### 6.3 Apa perbedaan kegagalan sebelum dan setelah token tersimpan?

Contoh yang digunakan adalah proses login pada `api.dart` dan request lanjutan yang membutuhkan token.

- **Kegagalan sebelum token diperoleh:** Jika server menolak kredensial atau koneksi mengalami gangguan, proses request menghasilkan `ApiException`. Karena respons login tidak berhasil diproses, instruksi penyimpanan token tidak dijalankan. Error kemudian diteruskan ke lapisan tampilan untuk ditampilkan kepada pengguna.
- **Kegagalan setelah token diperoleh:** Jika login sudah berhasil, token berada di memori objek `Api` dan dapat digunakan untuk request berikutnya. Namun, apabila request terlindungi kemudian mendapat status `401`, token dibersihkan. Penanganan pada halaman juga menghapus informasi pengguna dan daftar pendaftarannya sehingga pengguna perlu melakukan login kembali.

Untuk kegagalan selain status `401`, token tidak selalu dihapus. Aplikasi menampilkan pesan kesalahan dan menyelesaikan status proses melalui blok `finally`. Perlu diperhatikan bahwa token pada implementasi ini disimpan di memori, bukan penyimpanan permanen, sehingga nilainya tidak otomatis bertahan setelah aplikasi dimulai ulang.

## 7. Kesimpulan

Praktikum ini menjelaskan penerapan komunikasi antara Flutter dan backend melalui protokol HTTP. Proses login menggunakan NIM dan password diperiksa terlebih dahulu pada sisi aplikasi sebelum dikirim ke server. Setelah autentikasi diterima, token yang diberikan backend digunakan sebagai Bearer Token untuk mengakses layanan yang memerlukan identitas pengguna.

Pengelolaan respons juga menjadi bagian penting dalam implementasi. Aplikasi perlu membedakan respons berhasil, penolakan autentikasi, dan respons tanpa isi seperti status `204`. Pengujian dengan `MockClient` membantu memeriksa susunan request dan perilaku penanganan respons secara terpisah dari layanan backend. Hasil akhir praktikum tetap perlu dilengkapi dengan keluaran pengujian dan tangkapan layar yang benar-benar diperoleh saat aplikasi dijalankan.
