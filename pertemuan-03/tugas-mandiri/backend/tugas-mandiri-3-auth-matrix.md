# Tugas Mandiri 3 — Analisis Authentication dan Authorization

**Nama:** Imam Ghozeli
**NIM:** 2024520017
**Program Studi:** Informatika, Universitas Madura (Kelas A)
**Proyek:** Aplikasi Pengaduan Fasilitas Rusak Fakultas Teknik

## 1. Peran Pengguna

| Peran | Keterangan |
|---|---|
| Mahasiswa | Pelapor yang mengajukan dan memantau pengaduan fasilitas rusak. |
| Petugas Sarana | Pihak yang menangani perbaikan dan memperbarui status pengaduan. |
| Admin Fakultas | Pengelola aplikasi yang mengatur penugasan, laporan, dan rekap. |

## 2. Matriks Hak Akses

Tanda ✅ menunjukkan akses diizinkan. Tanda ❌ menunjukkan akses ditolak dengan kode 403 bagi pengguna yang identitasnya sudah terverifikasi.

| Fitur | Mahasiswa | Petugas Sarana | Admin Fakultas | Endpoint |
|---|---|---|---|---|
| Membuat laporan pengaduan | ✅ | ❌ | ❌ | `POST /pengaduan` |
| Melihat laporan milik sendiri | ✅ | ❌ | ❌ | `GET /pengaduan/saya` |
| Melihat seluruh laporan | ❌ | ✅ | ✅ | `GET /pengaduan` |
| Memperbarui status perbaikan | ❌ | ✅ | ✅ | `PATCH /pengaduan/:id/status` |
| Menugaskan petugas | ❌ | ❌ | ✅ | `PATCH /pengaduan/:id/petugas` |
| Menghapus laporan | ❌ | ❌ | ✅ | `DELETE /pengaduan/:id` |
| Melihat rekap pengaduan | ❌ | ❌ | ✅ | `GET /rekap` |

## 3. Penggunaan Kode 401 dan 403

Kode **401** digunakan ketika permintaan tidak menyertakan token, sehingga sistem belum dapat memastikan identitas pengirim. Contohnya, permintaan `PATCH /pengaduan/:id/status` tanpa token ditolak dengan 401 karena sistem belum mengetahui siapa pengirimnya.

Kode **403** digunakan ketika permintaan menyertakan token yang valid, sehingga identitas sudah terverifikasi, tetapi peran pengguna tidak memiliki izin. Contohnya, mahasiswa yang sudah login lalu mengirim `PATCH /pengaduan/:id/status` ditolak dengan 403 karena fitur tersebut hanya untuk petugas sarana dan admin fakultas.

Dengan demikian, 401 menandakan identitas belum terverifikasi, sedangkan 403 menandakan identitas sudah terverifikasi tetapi hak akses tidak terpenuhi.

| Keadaan | Pemeriksaan | Hasil |
|---|---|---|
| Mahasiswa tidak menyertakan token | Identitas belum terverifikasi | 401 |
| Mahasiswa menyertakan token valid dan membuat laporan (`POST /pengaduan`) | Identitas dan hak akses sesuai | Diizinkan |
| Mahasiswa menyertakan token valid dan memperbarui status (`PATCH /pengaduan/:id/status`) | Identitas valid, hak akses tidak sesuai | 403 |

## 4. Analisis

Jika endpoint pembaruan status hanya menggunakan `requireAuth` tanpa `requireRole`, sistem hanya memastikan identitas pengguna. Mahasiswa yang sudah login dapat mengubah status pengaduan, misalnya menandai laporan sebagai selesai padahal belum diperbaiki. Akibatnya, data status menjadi tidak dapat dipercaya dan pembagian tugas antarperan tidak berjalan.
