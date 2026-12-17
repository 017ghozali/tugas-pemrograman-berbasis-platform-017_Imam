# Laporan Praktikum Pertemuan 5: CRUD, Validasi, dan Penanganan Error

| Identitas | Keterangan |
|---|---|
| **Nama** | Imam Ghozeli |
| **NIM** | 2024520017 |
| **Program Studi** | Informatika, Fakultas Teknik, Universitas Madura |
| **Mata Kuliah** | Pemrograman Berbasis Platform |

## 1. Tujuan Praktikum

Praktikum ini dilakukan untuk menerapkan serta memeriksa fungsi CRUD (Create, Read, Update, Delete) pada data jadwal melalui API backend. Selain memastikan setiap operasi dapat berjalan, praktikum juga mempelajari pembatasan data masukan di sisi server dan cara aplikasi memberikan respons ketika terjadi kesalahan.

## 2. Lingkungan dan File yang Dipelajari

Backend dijalankan pada port 3000 dan menggunakan database MySQL yang telah dimigrasikan. File utama yang dipelajari adalah:

| File | Fungsi |
|---|---|
| `backend/src/app.js` | Menginisialisasi Express, mendefinisikan skema validasi Zod, serta mengatur route API dengan awalan `/api/v1`. |
| `backend/src/errors.js` | Menyediakan `HttpError`, `asyncRoute`, dan `errorHandler` untuk mengelola kesalahan secara terpusat. |

## 3. Langkah Menjalankan Program

Pastikan backend sudah aktif. Dari direktori utama repository, jalankan skrip demonstrasi berikut:

```bash
node lampiran-kode-lengkap/scripts/demo.mjs
```

Skrip tersebut menjalankan beberapa skenario API, menampilkan status hasil setiap langkah, dan mengembalikan exit code bukan nol apabila hasil yang diperoleh tidak sesuai dengan status yang diharapkan.

Pengujian validasi secara manual dilakukan menggunakan `curl` dengan token administrator. Contoh perintah:

```bash
curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"nim":"<NIM_ADMIN>","password":"<PASSWORD_ADMIN>"}'

export TOKEN=<nilai_token>

for k in 10 0 501 1.5 '"10"'; do
  curl -s -w "\nstatus: %{http_code}\n" -X POST http://localhost:3000/api/v1/jadwal \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"judul\":\"Uji Validasi\",\"kapasitas\":$k}"
done
```

Ganti `<NIM_ADMIN>`, `<PASSWORD_ADMIN>`, dan `<nilai_token>` dengan data akun serta token yang sah. Jangan mencantumkan password atau token asli dalam laporan.

## 4. Bagian Kode yang Menjadi Fokus

### 4.1 Skema validasi jadwal pada `app.js`

```js
const jadwalSchema = z.object({
  judul: z.string().trim().min(3).max(120),
  kapasitas: z.number().int().min(1).max(500),
}).strict();
```

Skema tersebut mengatur agar judul berupa teks dengan panjang yang ditentukan, sedangkan kapasitas harus berupa angka bulat dalam rentang 1 sampai 500. Pemakaian `.strict()` membuat properti tambahan yang tidak didefinisikan ikut ditolak.

### 4.2 Route untuk menambahkan jadwal

```js
api.post('/jadwal', auth, admin, asyncRoute(async (req, res) => {
  const data = await db.jadwal.create({ data: jadwalSchema.parse(req.body) });
  res.status(201).json({ data });
}));
```

Route ini melewati middleware autentikasi dan pemeriksaan administrator. Data dari request divalidasi terlebih dahulu, kemudian disimpan ke database. Jika proses berhasil, API mengirimkan status 201 beserta data yang baru dibuat.

### 4.3 Penanganan error pada `errors.js`

```js
if (error.name === 'ZodError') {
  return res.status(400).json({ message: 'Input tidak valid', errors: error.flatten() });
}
if (error.code === 'P2002') return res.status(409).json({ message: 'Data sudah terdaftar' });
if (error.code === 'P2025') return res.status(404).json({ message: 'Data tidak ditemukan' });
```

Potongan tersebut menunjukkan bahwa kesalahan validasi Zod, data duplikat, dan data yang tidak ditemukan diterjemahkan menjadi respons HTTP yang berbeda.

## 5. Hasil Praktikum

| Kasus | Langkah/input | Hasil yang diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Menjalankan `demo.mjs` | Health 200, login 401/200, jadwal 403/400/201, update 200, peserta 201/409, delete 204, dan pembacaan setelah delete 404 | Seluruh status sesuai | ![Bukti 01](kegiatan-praktikum/screenshots/bukti-01.png) |
| Berhasil | POST `/jadwal` dengan kapasitas 10 | 201 | 201, ID 1008 | ![Bukti 02](kegiatan-praktikum/screenshots/bukti-02.png) |
| Gagal | Kapasitas 0 | 400 | Ditolak karena nilai terlalu kecil | ![Bukti 02](kegiatan-praktikum/screenshots/bukti-02.png) |
| Gagal | Kapasitas 501 | 400 | Ditolak karena nilai melebihi batas | ![Bukti 02](kegiatan-praktikum/screenshots/bukti-02.png) |
| Gagal | Kapasitas 1.5 | 400 | Input bukan bilangan bulat | ![Bukti 02](kegiatan-praktikum/screenshots/bukti-02.png) |
| Gagal | Kapasitas `"10"` berupa string | 400 | Tipe input tidak sesuai | ![Bukti 02](kegiatan-praktikum/screenshots/bukti-02.png) |
| Gagal | Mengirim JSON dengan format rusak | 400 | JSON tidak valid | ![Bukti 03](kegiatan-praktikum/screenshots/bukti-03.png) |
| Gagal | GET `/api/v1/tidak-ada` | 404 | Route tidak tersedia | ![Bukti 04](kegiatan-praktikum/screenshots/bukti-04a.png) |
| Gagal | PATCH `/api/v1/jadwal/1` | 404 | Method/route tidak ditemukan | ![Bukti 04b](kegiatan-praktikum/screenshots/bukti-04b.png) |
| Berhasil | DELETE `/api/v1/jadwal/1008` | 204 | Jadwal berhasil dihapus | ![Bukti 05b](kegiatan-praktikum/screenshots/bukti-05b.png) |
| Gagal | GET `/api/v1/jadwal/1008` setelah penghapusan | 404 | Data jadwal tidak ditemukan | ![Bukti 05](kegiatan-praktikum/screenshots/bukti-05.png) |

## 6. Pembahasan

### 6.1 Penyebab input kapasitas ditolak

Setiap nilai yang tidak diterima memiliki alasan yang berbeda berdasarkan aturan pada `jadwalSchema`:

- **0** tidak memenuhi `.min(1)` karena nilainya lebih kecil dari kapasitas minimum.
- **501** melewati batas maksimum yang ditetapkan oleh `.max(500)`.
- **1.5** tidak sesuai dengan `.int()` karena kapasitas harus berupa bilangan bulat.
- **`"10"`** ditolak karena dikirim sebagai teks, sedangkan `z.number()` mengharuskan nilai bertipe angka. Skema ini tidak menggunakan `z.coerce`, sehingga teks angka tidak diubah secara otomatis menjadi number.

Perlu dibedakan dengan `idSchema` yang menggunakan coercion untuk parameter URL. Parameter URL pada dasarnya diterima sebagai string, sehingga coercion dapat digunakan secara sengaja pada bagian tersebut.

Selain pemeriksaan tipe dan rentang, `.strict()` memastikan request tidak membawa properti tambahan di luar `judul` dan `kapasitas`.

### 6.2 Penanganan JSON tidak valid dan alamat route yang tidak tersedia

Ketika body request berisi JSON yang formatnya rusak, middleware `express.json` akan menghentikan pemrosesan sebelum request masuk ke handler route. Kondisi tersebut menghasilkan status 400 karena isi request tidak dapat dibaca sebagai JSON yang benar.

Sementara itu, alamat `/api/v1/tidak-ada` tidak memiliki route yang sesuai. Hal serupa terjadi ketika client menggunakan method PATCH pada `/api/v1/jadwal/1`, sedangkan method tersebut tidak didefinisikan untuk alamat tersebut. Request kemudian diteruskan ke penanganan route tidak ditemukan dan menghasilkan status 404.

### 6.3 Pengaruh cascade terhadap data Peserta

Setelah perintah `DELETE /api/v1/jadwal/1008` berhasil dijalankan, data jadwal dengan ID tersebut tidak lagi tersedia. Dampak penghapusan terhadap baris pada tabel Peserta bergantung pada aturan relasi yang ditetapkan di `schema.prisma`, terutama nilai `onDelete`.

Jika relasi menggunakan `Cascade`, data peserta yang terhubung dengan jadwal tersebut juga akan ikut dihapus. Untuk aplikasi yang digunakan secara nyata, penghapusan seperti ini sebaiknya dipertimbangkan dengan hati-hati. Konfirmasi sebelum menghapus atau penerapan *soft delete* dapat dipakai apabila riwayat pendaftaran perlu tetap disimpan.

> **Catatan yang harus diverifikasi:** Periksa nilai `onDelete` pada `schema.prisma` dan jalankan `SELECT * FROM Peserta WHERE jadwalId = 1008;`. Sesuaikan penjelasan akhir dengan konfigurasi serta hasil query yang benar-benar diperoleh. Materi yang diberikan belum menyertakan hasil pemeriksaan tersebut.

## 7. Jawaban Pertanyaan Penjelasan Kode

**1. Dari mana data masukan fitur berasal dan di bagian mana data tersebut divalidasi?**

Data jadwal dikirim oleh client ke backend melalui request HTTP. Untuk proses penambahan jadwal, informasi yang dikirim ditempatkan pada body request dalam format JSON dan diterima oleh Express melalui `req.body`.

Pemeriksaan dilakukan pada file `backend/src/app.js`, tepatnya ketika route `POST /jadwal` menjalankan `jadwalSchema.parse(req.body)`. Pada tahap ini, sistem memeriksa apakah `judul` berupa teks dengan panjang yang sesuai dan apakah `kapasitas` merupakan bilangan bulat antara 1 hingga 500. Karena skema menggunakan `.strict()`, properti lain yang tidak tercantum dalam aturan juga tidak diperbolehkan.

**2. Bagian kode mana yang menyimpan perubahan data, dan kapan hasilnya dikirim ke client?**

Penyimpanan jadwal dilakukan oleh pemanggilan `db.jadwal.create({ data: ... })` pada route `POST /jadwal` di `backend/src/app.js`. Sebelum perintah tersebut dijalankan, data request harus lolos dari pemeriksaan `jadwalSchema.parse()`.

Setelah operasi database selesai tanpa error, hasil penyimpanan ditampung pada variabel `data`. Berikutnya, backend mengirimkan respons melalui `res.status(201).json({ data })`. Jadi, respons sukses baru diberikan setelah proses pembuatan data berhasil, bukan ketika request baru diterima.

**3. Bagaimana penanganan ketika request gagal sebelum penyimpanan atau ketika error muncul pada proses database?**

Contohnya dapat dilihat pada route `POST /jadwal`. Jika input tidak memenuhi aturan, misalnya kapasitas bernilai 0, pemanggilan `jadwalSchema.parse(req.body)` menghasilkan `ZodError`. Error tersebut diteruskan oleh `asyncRoute` ke `errorHandler`, kemudian API memberikan status 400 dengan pesan `Input tidak valid`. Karena proses berhenti pada validasi, operasi pembuatan jadwal belum dijalankan sehingga data baru tidak tersimpan.

Jika masalah muncul pada operasi database, penanganannya bergantung pada jenis error. Kode Prisma `P2002` diterjemahkan menjadi HTTP 409 karena data sudah terdaftar, sedangkan `P2025` menjadi HTTP 404 karena data yang dituju tidak ditemukan. Konflik transaksi `P2034` ditangani sebagai konflik dengan status 409 sesuai mekanisme error yang dijelaskan dalam materi. Kesalahan lain yang tidak dikenali akan menghasilkan status 500 dengan pesan umum `Gangguan server`, sehingga detail internal database tidak ditampilkan kepada client.

## 8. Kesimpulan

Praktikum ini memperlihatkan bahwa operasi CRUD pada API jadwal perlu disertai validasi input dan pengelolaan error yang terstruktur. Dari hasil yang dicatat, proses pembuatan jadwal menghasilkan status 201, pembaruan menghasilkan 200, penghapusan menghasilkan 204, dan permintaan membaca data setelah dihapus menghasilkan 404.

Validasi server menolak kapasitas yang tidak sesuai, baik karena berada di luar rentang, bukan bilangan bulat, maupun menggunakan tipe data yang keliru. JSON yang tidak valid memperoleh status 400, sedangkan alamat atau method route yang tidak tersedia menghasilkan 404. Penanganan error terpusat membantu menjaga respons API tetap konsisten dan menghindari pengiriman informasi internal database kepada pengguna.
