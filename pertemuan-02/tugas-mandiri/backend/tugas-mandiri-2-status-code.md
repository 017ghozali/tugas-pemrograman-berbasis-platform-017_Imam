# Tugas Mandiri 2 — Memahami HTTP Status Code

## Tabel Hasil Pengujian

Pengujian dilakukan pada endpoint `https://httpbin.org/status/:code` menggunakan method GET.

| Status Code | Arti | Hasil Pengujian | Kapan Digunakan |
|---|---|---|---|
| 200 | OK | Status 200 OK, isi respons kosong | Permintaan berhasil diproses, misalnya saat menampilkan daftar produk |
| 201 | Created | Status 201 CREATED, isi respons kosong | Data baru berhasil dibuat, misalnya setelah pengguna berhasil mendaftar akun |
| 400 | Bad Request | Status 400 BAD REQUEST, isi respons kosong | Permintaan tidak valid, misalnya format email salah atau data wajib tidak diisi |
| 401 | Unauthorized | Status 401 UNAUTHORIZED, isi respons kosong | Identitas pengguna belum terverifikasi, misalnya mengakses profil tanpa login |
| 403 | Forbidden | Status 403 FORBIDDEN, isi respons kosong | Pengguna sudah login tetapi tidak berhak mengakses, misalnya mahasiswa membuka halaman admin |
| 404 | Not Found | Status 404 NOT FOUND, isi respons kosong | Data atau alamat yang diminta tidak ditemukan, misalnya mengakses produk dengan id yang tidak ada |
| 500 | Internal Server Error | Status 500 INTERNAL SERVER ERROR, isi respons kosong | Server gagal memproses permintaan karena kesalahan internal, misalnya program error atau database tidak dapat dihubungi |

Endpoint `/status/:code` hanya mengembalikan kode status yang diminta, sehingga isi respons kosong.

## Tangkapan Layar

![Status 200](img/status-200.png)

![Status 201](img/status-201.png)

![Status 400](img/status-400.png)

![Status 401](img/status-401.png)

![Status 403](img/status-403.png)

![Status 404](img/status-404.png)

![Status 500](img/status-500.png)

## Jawaban Pertanyaan

### 1. Perbedaan kode 400 dan 404

Kode **400 (Bad Request)** menunjukkan bahwa permintaan yang dikirim klien tidak valid sehingga server tidak dapat memprosesnya. Contohnya, pengguna mengisi formulir pendaftaran dengan format email yang salah.

Kode **404 (Not Found)** menunjukkan bahwa permintaan sudah benar, tetapi data atau alamat yang diminta tidak tersedia di server. Contohnya, pengguna mengakses `/posts/9999` padahal data dengan id tersebut tidak ada.

Jadi, 400 berkaitan dengan isi permintaan yang salah, sedangkan 404 berkaitan dengan data yang tidak ditemukan.

### 2. Perbedaan kode 401 dan 403

Kode **401 (Unauthorized)** berkaitan dengan pemeriksaan **identitas**. Server belum dapat memastikan siapa pengguna tersebut, misalnya karena pengguna belum login atau tokennya tidak valid.

Kode **403 (Forbidden)** berkaitan dengan **hak akses**. Server sudah mengetahui identitas pengguna, tetapi pengguna tersebut tidak memiliki izin untuk mengakses sumber daya yang diminta.

Contohnya, pengguna yang belum login dan membuka halaman dashboard akan menerima 401, sedangkan mahasiswa yang sudah login dan membuka halaman admin akan menerima 403.

### 3. Alasan kode 500 menunjukkan masalah pada sisi server

Kode 500 berarti permintaan dari klien sudah diterima dan dapat dipahami, tetapi server gagal memprosesnya. Penyebabnya berasal dari server, misalnya kesalahan pada program atau database yang tidak dapat diakses. Klien tidak dapat memperbaikinya dengan mengubah permintaan, sehingga perbaikan harus dilakukan oleh pengelola server.

### 4. Apakah setiap respons kesalahan HTTP menunjukkan kerusakan pada server?

Tidak. Kode kesalahan 4xx seperti 400, 401, 403, dan 404 menunjukkan masalah pada permintaan klien, bukan kerusakan server. Pada kasus tersebut, server berfungsi normal dan memberi tahu klien bahwa permintaannya bermasalah. Contohnya, ketika pengguna mengakses halaman yang tidak ada dan menerima 404, server tetap bekerja dengan baik dan hanya menyatakan bahwa halaman tidak ditemukan.

Masalah pada server ditunjukkan oleh kode 5xx, seperti 500.
