# Laporan Pertemuan 8 — UTS & Fondasi Web Svelte

**Nama:** Imam Ghozeli  
**NIM:** 2024520017  
**Commit yang diuji:** `ISI_HASH_COMMIT`

## 1. Latihan Implementasi dan Verifikasi

### 1.1 Uraikan proses kerja dari `index.html` sampai MySQL

Aliran kerja aplikasi web dimulai dari halaman HTML hingga data diproses oleh database. Urutannya dapat dijelaskan sebagai berikut.

1. **`index.html`** menyediakan elemen `<div id="app">` sebagai tempat aplikasi ditampilkan. File ini juga memanggil `main.ts` sebagai modul JavaScript.
2. **`main.ts`** mengimpor komponen utama `App`, kemudian menjalankan `mount(App, { target: document.getElementById('app')! })`. Dengan proses tersebut, komponen Svelte dipasang ke elemen dengan ID `app`.
3. **`App.svelte`** mengatur tampilan dan interaksi pengguna, misalnya form login, kolom pencarian judul, serta tombol navigasi halaman. Ketika aplikasi pertama kali dibuka atau pengguna menekan tombol Cari, komponen meminta data melalui fungsi `api()`.
4. **`api.ts`** bertugas mengirim request ke alamat backend yang disusun berdasarkan konfigurasi `VITE_API_URL`. Salah satu request yang dikirim adalah `GET /api/v1/jadwal?q=&page=1&limit=5`.
5. **Express** menerima request pada server backend di port 3000. Pada tahap ini server dapat menjalankan pemeriksaan CORS, autentikasi, validasi, dan handler sesuai route yang diminta.
6. **Prisma** menjadi penghubung antara kode backend dan database. Perintah yang dibuat melalui model Prisma diterjemahkan menjadi query SQL.
7. **MySQL** menjalankan query tersebut dan mengembalikan hasilnya kepada backend.

Setelah database memberikan hasil, data dikirim kembali melalui Prisma dan Express dalam bentuk respons JSON. Selanjutnya `api.ts` membaca respons menggunakan `response.json()`, lalu `App.svelte` memperbarui state dan menampilkan hasilnya pada halaman web.

### 1.2 Pengujian ketika backend dihentikan dan dijalankan kembali

Pengujian ini dilakukan untuk melihat perbedaan kondisi aplikasi ketika backend tersedia dan ketika backend tidak dapat dihubungi.

**Kondisi awal — backend aktif**

Server backend berhasil dijalankan dan menampilkan informasi bahwa API siap pada port 3000.

![Backend hidup](kegiatan-praktikum/screenshots/04-backend-hidup.png)

Ketika backend aktif, halaman web dapat mengambil dan menampilkan daftar jadwal.

![Daftar jadwal](kegiatan-praktikum/screenshots/06-web-daftar-jadwal.png)

**Kondisi backend tidak aktif**

Backend kemudian dihentikan dan halaman web dimuat ulang. Pada halaman muncul pesan **"Failed to fetch"**. Meskipun request gagal, halaman web tidak berubah menjadi layar kosong.

![Pesan Failed to fetch](kegiatan-praktikum/screenshots/08-web-failed-to-fetch.png)

Pada Console Developer Tools juga terlihat pesan `net::ERR_CONNECTION_REFUSED` untuk request menuju alamat `:3000/api/v1/jadwal?q=&page=1&limit=5`. Pesan tersebut menunjukkan bahwa browser tidak berhasil membuat koneksi ke server backend.

![Console ERR_CONNECTION_REFUSED](kegiatan-praktikum/screenshots/09-console-connection-refused.png)

**Percobaan setelah backend dinyalakan kembali**

Tahap menyalakan backend kembali kemudian menekan tombol Cari belum dilaksanakan atau belum memiliki dokumentasi bukti. Karena itu, hasil percobaan ulang belum dapat dinyatakan berhasil.

### 1.3 Demonstrasi UTS dengan commit yang sama

Demonstrasi UTS pada laporan ini menggunakan commit `ISI_HASH_COMMIT`. Beberapa pengujian yang sudah memiliki hasil dan bukti adalah sebagai berikut.

**a. Pemeriksaan kesehatan backend**

Endpoint health diperiksa menggunakan request ke `/api/v1/health`. Server memberikan status **200 OK**, isi respons `{"status":"ok"}`, dan header CORS yang mengizinkan origin `http://localhost:5173`.

![Health 200](kegiatan-praktikum/screenshots/05-health-200.png)

**b. Pencarian data yang tidak ditemukan**

Pencarian menggunakan kata kunci `zzzz` tidak menghasilkan jadwal. Aplikasi menampilkan informasi **"Belum ada jadwal untuk pencarian ini."** dan keterangan **"Halaman 1 · 0 jadwal"**.

![Pencarian kosong](kegiatan-praktikum/screenshots/07-web-pencarian-kosong.png)

Pengujian login dengan status 200/401, pembatasan akses admin dengan status 403, operasi CRUD dengan status 201/200/204, serta pendaftaran dengan status 201/409 belum dilakukan. Oleh karena itu, bagian tersebut belum dicantumkan sebagai hasil demonstrasi yang berhasil.

## 2. Catatan Hasil Praktikum

### 2.1 File yang dipelajari

Tidak ada file program yang diubah selama praktikum ini. File yang digunakan untuk memahami jalannya aplikasi meliputi:

| File | Kegunaan |
|---|---|
| `lampiran-kode-lengkap/web/package.json` | Menyimpan konfigurasi dan perintah untuk menjalankan proyek web. |
| `lampiran-kode-lengkap/web/src/main.ts` | Menjadi titik awal pemasangan aplikasi Svelte ke halaman HTML. |
| `lampiran-kode-lengkap/web/src/lib/api.ts` | Menyediakan fungsi untuk mengirim request dari web ke backend. |
| `lampiran-kode-lengkap/backend` | Menjalankan layanan API menggunakan Express dan mengakses database. |

### 2.2 Potongan fungsi penting pada `api.ts`

```ts
export async function api<T>(path: string, token = '', method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`${base}${path}`, {
    method, signal: AbortSignal.timeout(10000),
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json();
  if (!response.ok) throw new ApiError(response.status, data.message || 'Permintaan gagal');
  return data as T;
}
```

### 2.3 Penjelasan fungsi dan alasan penggunaannya

Fungsi `api()` digunakan sebagai jalur umum untuk komunikasi antara aplikasi web dan server. Dengan adanya fungsi ini, pemanggilan API tidak perlu ditulis ulang secara terpisah pada setiap fitur.

Beberapa tugas yang dijalankan fungsi tersebut adalah:

- Menggabungkan alamat dasar backend dengan path endpoint yang diminta.
- Mengirim request menggunakan metode HTTP yang sesuai.
- Menambahkan header `Content-Type` apabila request membawa body.
- Menyertakan token pada header `Authorization` jika pengguna sudah memiliki token.
- Membatasi waktu tunggu request hingga 10 detik melalui `AbortSignal.timeout(10000)`.
- Mengembalikan nilai langsung untuk respons dengan status 204 karena respons tersebut tidak memiliki isi JSON.
- Memeriksa `response.ok`. Jika server mengembalikan status yang tidak berhasil, fungsi akan melempar `ApiError` dengan informasi status dan pesan dari server.

Tidak dilakukan perubahan kode pada pertemuan ini. Fungsi tersebut dipelajari untuk memahami bagaimana request dikirim, bagaimana respons dibaca, dan bagaimana kesalahan dari server diteruskan ke bagian antarmuka.

### 2.4 Perintah untuk menjalankan dan memeriksa aplikasi

Perintah berikut digunakan melalui PowerShell dari direktori repository:

```powershell
npm --prefix lampiran-kode-lengkap/web install
cp lampiran-kode-lengkap/web/.env.example lampiran-kode-lengkap/web/.env
npm --prefix lampiran-kode-lengkap/web run dev
npm --prefix lampiran-kode-lengkap/web run check
npm --prefix lampiran-kode-lengkap/web run build
curl.exe -i http://localhost:3000/api/v1/health
```

### 2.5 Hasil pelaksanaan perintah

- Instalasi dependency selesai dengan hasil 47 paket dan 0 vulnerabilities.
- File konfigurasi `.env` disalin dari `.env.example`.
- Vite berhasil dijalankan dan menyediakan alamat pengembangan `http://127.0.0.1:5173/`.

![Install dan run dev](kegiatan-praktikum/screenshots/01-install-dev.png)

Pemeriksaan kode melalui perintah `check` menghasilkan keterangan `svelte-check found 0 errors and 0 warnings`. Proses build juga berhasil, dengan 110 modules transformed dan hasil build selesai dalam 1.33s. Folder `dist` terbentuk sebagai keluaran build.

![Check dan build](kegiatan-praktikum/screenshots/02-check-build.png)

### 2.6 Kendala dan prasyarat

Pada percobaan awal, backend belum dijalankan sehingga perintah `curl` tidak dapat terhubung ke port 3000. Kendala tersebut diatasi dengan menyiapkan Docker Desktop/MySQL dan menjalankan server Express.

![Health gagal saat backend belum hidup](kegiatan-praktikum/screenshots/03-health-backend-mati.png)

Beberapa kegiatan masih belum selesai atau belum memiliki bukti, yaitu:

- Menyalakan backend kembali setelah pengujian backend mati, kemudian menekan tombol Cari pada halaman web.
- Menguji login berhasil dan gagal dengan status 200/401.
- Menguji akses admin yang ditolak dengan status 403.
- Menjalankan operasi CRUD dengan status 201/200/204.
- Menguji pendaftaran dengan status 201/409.

Pengujian lanjutan tersebut membutuhkan backend yang aktif, akun atau token admin dan mahasiswa, serta route pendaftaran yang sudah dipastikan tersedia.

### 2.7 Tabel hasil pengujian

| Kasus | Langkah/input | Hasil yang diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Menjalankan `curl.exe -i http://localhost:3000/api/v1/health`, kemudian membuka `http://localhost:5173` | Endpoint health memberikan status 200 dan halaman web dapat menampilkan jadwal | Server memberikan `HTTP/1.1 200 OK` dengan body `{"status":"ok"}`. Daftar jadwal juga tampil pada web. | ![Health 200](kegiatan-praktikum/screenshots/05-health-200.png) ![Daftar jadwal](kegiatan-praktikum/screenshots/06-web-daftar-jadwal.png) |
| Gagal | Mematikan backend, lalu memuat ulang halaman web | Aplikasi menampilkan informasi kegagalan koneksi dan tidak menjadi layar kosong | Muncul pesan `Failed to fetch`. Console menampilkan `net::ERR_CONNECTION_REFUSED`. | ![Failed to fetch](kegiatan-praktikum/screenshots/08-web-failed-to-fetch.png) ![Connection refused](kegiatan-praktikum/screenshots/09-console-connection-refused.png) |

## 3. Jawaban Pertanyaan Penjelasan Kode

### 3.1 Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Input untuk pencarian jadwal dimasukkan oleh pengguna melalui kolom **Cari judul** yang terdapat pada komponen `App.svelte`. Nilai pencarian tersebut diteruskan ke fungsi `api()` yang berada di `api.ts` sebagai parameter URL, bersama dengan nomor halaman (`page`) dan batas jumlah data (`limit`).

Pada sisi frontend, TypeScript membantu menentukan tipe data yang digunakan oleh program. Akan tetapi, penulisan tipe seperti `as T` bukan pemeriksaan data saat aplikasi berjalan. Pemeriksaan yang benar-benar menentukan tetap dilakukan oleh backend Express, misalnya untuk memeriksa parameter query, isi request, dan autentikasi pengguna. Dengan demikian, backend menjadi bagian yang bertanggung jawab memastikan request memenuhi aturan sebelum diproses lebih lanjut.

### 3.2 Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

Fungsi `api()` pada `api.ts` bertugas mengirim request dan mengembalikan hasil respons, bukan mengatur tampilan secara langsung. Pengelolaan state berada pada komponen `App.svelte`. Setelah pemanggilan `api()` selesai melalui `await`, komponen dapat menggunakan data yang diterima untuk memperbarui state, misalnya daftar jadwal dan informasi jumlah data.

Respons dibaca terlebih dahulu melalui `response.json()`. Jika status respons menunjukkan keberhasilan (`response.ok` bernilai `true`), data dikembalikan kepada pemanggil untuk diproses oleh komponen. Sebaliknya, jika request gagal, fungsi `api()` menghasilkan error yang dapat ditangani oleh komponen dan ditampilkan sebagai pesan kepada pengguna. Contoh yang terlihat pada pengujian ini adalah pesan **"Failed to fetch"** ketika backend tidak dapat dihubungi.

### 3.3 Apa yang terjadi jika request gagal sebelum penyimpanan dan setelah penyimpanan? (Gunakan fungsi `api`)

Ada dua kondisi kegagalan yang perlu dibedakan berdasarkan waktu terjadinya.

- **Kegagalan sebelum data tersimpan:** Jika server tidak aktif, koneksi ditolak, CORS bermasalah, atau batas waktu 10 detik tercapai, proses `fetch` dapat menghasilkan error jaringan. Pengujian backend yang dimatikan menunjukkan pesan `Failed to fetch` dan `ERR_CONNECTION_REFUSED`. Jika server masih dapat dihubungi tetapi menolak request, misalnya dengan status 400, 401, atau 403, pemeriksaan `response.ok` akan membuat `api()` melempar `ApiError` yang memuat status dan pesan dari server. Pada kondisi kegagalan sebelum penyimpanan, perubahan yang diminta belum tercatat di MySQL.

- **Kegagalan setelah data tersimpan:** Ada kemungkinan server telah menyelesaikan penyimpanan ke MySQL, tetapi respons tidak berhasil diterima oleh browser, misalnya karena koneksi terputus atau timeout setelah proses penyimpanan selesai. Dari sisi frontend, `api()` tetap dapat menghasilkan error meskipun perubahan sebenarnya sudah tersimpan. Jika pengguna langsung mengulangi request, data berpotensi diproses kembali. Pada proses pendaftaran, salah satu kemungkinan respons dari pengulangan tersebut adalah status 409 apabila data pendaftaran yang sama sudah tercatat. Karena itu, setelah terjadi ketidakpastian seperti ini, aplikasi sebaiknya mengambil ulang data dari server untuk memeriksa kondisi sebenarnya sebelum pengguna mengulangi tindakan.

