# Laporan Praktikum Pertemuan 9 — Form, Login & CRUD Web

**Mata kuliah:** Praktikum Pemrograman Berbasis Platform
**Nama:** Imam Ghozeli
**NIM:** 2024520017

## 1. Tujuan

Mempelajari bagaimana web Svelte menghubungkan form login, pemeriksaan profil, dan CRUD admin ke API yang sama dengan client mobile, lalu menguji satu kasus berhasil dan satu kasus gagal.

## 2. Lokasi file

| File | Keterangan |
|---|---|
| `lampiran-kode-lengkap/web/src/App.svelte` | Komponen utama: form login, form jadwal, daftar jadwal, pendaftaran |
| `lampiran-kode-lengkap/web/src/lib/api.ts` | Fungsi `api()` terpusat untuk memanggil backend |

Perubahan kode: **tidak ada** (praktikum ini mempelajari dan menguji implementasi yang sudah tersedia).

## 3. Potongan fungsi penting

### 3.1 `jalankan()` — pembungkus semua aksi async (App.svelte)

```ts
async function jalankan(action: () => Promise<void>) {
  if (busy) return;
  busy = true; pesan = '';
  try { await action(); }
  catch (error) {
    if (error instanceof ApiError && error.status === 401) logout();
    pesan = error instanceof Error ? error.message : 'Permintaan gagal';
  } finally { busy = false; }
}
```

Fungsi ini mengunci `busy` agar tidak terjadi submit ganda, menampilkan pesan error lewat `catch`, dan selalu melepas kunci di `finally` sehingga tombol aktif lagi setelah gagal. Jika status 401, `logout()` dipanggil.

### 3.2 `login()` (App.svelte)

```ts
async function login(event: SubmitEvent) {
  event.preventDefault();
  await jalankan(async () => {
    const hasil = await api<{ token: string; user: User }>('/auth/login', '', 'POST', { nim, password });
    token = hasil.token;
    user = (await api<{ data: User }>('/auth/me', token)).data;
    password = ''; await muat(); pesan = 'Login berhasil';
  });
}
```

### 3.3 `simpan()` — tambah dan ubah memakai satu form (App.svelte)

```ts
async function simpan(event: SubmitEvent) {
  event.preventDefault();
  await jalankan(async () => {
    await api(editId ? `/jadwal/${editId}` : '/jadwal', token, editId ? 'PUT' : 'POST', { judul, kapasitas });
    judul = ''; kapasitas = 20; editId = null; page = 1;
    await muat(); pesan = 'Jadwal disimpan';
  });
}
```

`editId` bernilai `null` → `POST` (tambah); berisi angka → `PUT` (ubah).

### 3.4 `hapus()` (App.svelte)

```ts
async function hapus(id: number) {
  if (!confirm('Hapus jadwal beserta seluruh pendaftarannya?')) return;
  await jalankan(async () => { await api(`/jadwal/${id}`, token, 'DELETE'); page = 1; await muat(); pesan = 'Jadwal dihapus'; });
}
```

### 3.5 `api()` (api.ts)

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

Fungsi ini menambahkan header `Authorization: Bearer <token>`, membatasi waktu request 10 detik, dan melempar `ApiError` bila respons tidak OK.

## 4. Alasan desain

- **Token hanya di memori** (`$state`), bukan `localStorage`, sehingga tidak mudah dibaca skrip lain. Konsekuensinya refresh halaman mengharuskan login ulang.
- **`busy` + `finally`** mencegah submit ganda dan memastikan tombol tidak macet setelah error.
- **Daftar dimuat ulang dari server** (`muat()`) setelah simpan/hapus agar jumlah peserta yang tampil sesuai kondisi sebenarnya.
- **Guard UI (`user?.role === 'ADMIN'`) hanya mengatur tampilan.** Izin sebenarnya diputuskan backend (`requireRole`), sehingga POST manual oleh mahasiswa tetap ditolak.
- `confirm()` pada hapus hanya peringatan untuk pengguna, bukan proteksi server.

## 5. Perintah menjalankan

```
npm --prefix lampiran-kode-lengkap/web install
npm --prefix lampiran-kode-lengkap/web run dev
npm --prefix lampiran-kode-lengkap/web run check
```

Backend dijalankan terlebih dahulu pada port 3000 dengan database yang sudah dimigrasi, sesuai panduan Kode Lengkap & Cara Menjalankan.

## 6. Hasil aktual

### 6.1 Demo login dan refresh

| Akun | Hasil yang diharapkan | Hasil aktual |
|---|---|---|
| Admin `2026001` | Form Jadwal baru serta tombol Ubah dan Hapus muncul | Sesuai. Setelah login, form Jadwal baru serta tombol Ubah dan Hapus tampil pada setiap jadwal. |
| Mahasiswa `2026002` | Tombol Daftar dan bagian Pendaftaran saya muncul, form admin tidak muncul | Sesuai. Tombol Daftar dan bagian Pendaftaran saya tampil, sedangkan form admin tidak tampil. |
| Refresh (F5) setelah login | Sesi hilang, kembali ke form login | Sesuai. Setelah halaman dimuat ulang, tampilan kembali ke form login karena token hanya disimpan di memori. |

**Bukti login admin**

![Tampilan setelah login admin](kegiatan-praktikum/screenshots/00a-login-admin.png)

**Bukti login mahasiswa**

![Tampilan setelah login mahasiswa](kegiatan-praktikum/screenshots/00b-login-mahasiswa.png)

**Bukti refresh halaman**

![Tampilan setelah refresh halaman](kegiatan-praktikum/screenshots/00c-refresh-logout.png)

### 6.2 Latihan 1 — CRUD sebagai admin

| Aksi | Request | Status diharapkan | Status aktual | Bukti |
|---|---|---|---|---|
| Tambah | `POST /jadwal` | 201 | 201 | Gambar 01 |
| Ubah | `PUT /jadwal/{id}` | 200 | 200 | Gambar 02 |
| Hapus | `DELETE /jadwal/{id}` | 204 | 204 | Gambar 03 |

Setelah setiap aksi muncul request `GET /jadwal?...` susulan yang berasal dari fungsi `muat()`, sehingga daftar dibaca ulang dari server.

**Gambar 01 — Tambah jadwal (POST)**

![POST jadwal oleh admin](kegiatan-praktikum/screenshots/01-admin-post.png)

**Gambar 02 — Ubah jadwal (PUT)**

![PUT jadwal oleh admin](kegiatan-praktikum/screenshots/02-admin-put.png)

**Gambar 03 — Hapus jadwal (DELETE)**

![DELETE jadwal oleh admin](kegiatan-praktikum/screenshots/03-admin-delete.png)

### 6.3 Latihan 2 — POST manual sebagai mahasiswa

Request `POST /jadwal` dikirim secara manual menggunakan token milik mahasiswa (token tidak dicantumkan dalam laporan). Server menolak request dengan status **403 Forbidden**. Hasil ini menunjukkan bahwa pembatasan hak akses dijalankan oleh backend, bukan hanya oleh tampilan.

![POST manual mahasiswa ditolak 403](kegiatan-praktikum/screenshots/04-mahasiswa-403.png)

### 6.4 Latihan 3 — password salah lalu benar

- **Password salah:** server menolak login dengan status 401, pesan kesalahan tampil pada area status, dan tombol Masuk kembali aktif karena `busy` dilepas pada blok `finally`.
- **Password benar:** login berhasil, pesan "Login berhasil" tampil, dan tampilan berubah sesuai peran pengguna.

**Bukti login gagal**

![Login dengan password salah](kegiatan-praktikum/screenshots/05-login-gagal.png)

**Bukti login berhasil**

![Login dengan password benar](kegiatan-praktikum/screenshots/06-login-berhasil.png)

## 7. Tabel uji

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Login `2026001`/`admin123`, isi Judul dan Kapasitas, klik Simpan | Form admin muncul, `POST /jadwal` 201, pesan "Jadwal disimpan", daftar diperbarui | Sesuai. `POST /jadwal` menghasilkan 201, pesan "Jadwal disimpan" tampil, dan daftar jadwal diperbarui. | ![01-admin-post](kegiatan-praktikum/screenshots/01-admin-post.png) |
| Gagal | Login `2026002` dengan password salah | Pesan error dari server (status 401/400), user tidak berubah, tombol aktif lagi | Sesuai. Server menolak dengan status 401, pesan error tampil, pengguna tidak berubah, dan tombol Masuk aktif kembali. | ![05-login-gagal](kegiatan-praktikum/screenshots/05-login-gagal.png) |
| Gagal | Login mahasiswa, `POST /jadwal` manual | 403 Forbidden | Sesuai. Server menolak dengan status 403. | ![04-mahasiswa-403](kegiatan-praktikum/screenshots/04-mahasiswa-403.png) |
## 8. Jawaban pertanyaan penjelasan kode (fungsi `simpan`)

**1. Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?**

Nilai yang digunakan untuk menambah atau mengedit jadwal dimasukkan oleh pengguna melalui form yang tersedia di halaman web. Form tersebut dibuat pada file `web/src/App.svelte`, dengan dua kolom utama, yaitu judul jadwal dan kapasitas. Masing-masing kolom terhubung ke state `judul` dan `kapasitas` menggunakan `bind:value`, sehingga nilai yang diketik akan langsung disimpan pada variabel aplikasi.

Sebelum data dikirim, browser melakukan pemeriksaan awal berdasarkan atribut pada elemen form. Kolom judul memiliki aturan wajib diisi, panjang minimal tiga karakter, dan maksimal 120 karakter. Sementara itu, kapasitas dibatasi dari 1 sampai 500. Namun, validasi browser bukan satu-satunya perlindungan karena request masih dapat dikirim tanpa melalui form. Oleh sebab itu, backend tetap melakukan validasi menggunakan Zod untuk memastikan data yang diterima sesuai ketentuan.

**2. Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?**

Fungsi utama yang menangani penambahan maupun perubahan jadwal adalah `simpan()`. Proses tersebut dijalankan melalui `jalankan()` agar status proses dan kesalahan dapat dikendalikan. Di dalam `simpan()`, aplikasi memeriksa nilai `editId`. Jika nilainya `null`, data dikirim menggunakan metode `POST` ke endpoint `/jadwal`. Jika terdapat ID jadwal yang sedang diedit, aplikasi menggunakan metode `PUT` ke endpoint `/jadwal/{editId}`.

Ketika request berhasil, beberapa state dikembalikan ke kondisi awal, yaitu `judul` dikosongkan, `kapasitas` diatur menjadi 20, `editId` dihapus, dan halaman diatur ke halaman pertama. Berikutnya, fungsi `muat()` mengambil data terbaru dari server. Setelah proses pemuatan selesai, pesan keberhasilan "Jadwal disimpan" diberikan kepada pengguna. Dengan urutan ini, informasi pada halaman diperbarui berdasarkan data yang dikembalikan oleh server.

**3. Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan?**

Jika request gagal sebelum server menyimpan perubahan, misalnya karena data tidak lolos validasi, akses ditolak, token bermasalah, atau koneksi mengalami gangguan, fungsi `api()` akan menghasilkan error. Proses di dalam `simpan()` berhenti pada bagian request sehingga perintah untuk mengosongkan form dan memuat ulang jadwal tidak dilanjutkan. Error tersebut kemudian ditangani oleh `catch` dalam `jalankan()` dan pesannya ditampilkan pada halaman. Nilai yang sudah dimasukkan pengguna masih tersedia untuk diperiksa atau diperbaiki. Setelah itu, blok `finally` mengembalikan `busy` menjadi `false` agar tombol dapat digunakan kembali. Jika respons memiliki status 401, aplikasi juga menjalankan `logout()`.

Berbeda dengan kondisi tersebut, kegagalan juga dapat terjadi setelah server berhasil menyimpan data, tetapi ketika aplikasi menjalankan `muat()` untuk mengambil daftar terbaru. Dalam situasi ini, perubahan sudah tersimpan di server, tetapi halaman belum berhasil menampilkan data terbaru. Pesan keberhasilan belum sempat diberikan karena proses belum mencapai bagian tersebut. Form bahkan sudah direset sebelum `muat()` dijalankan. Untuk memastikan hasilnya, pengguna perlu memuat ulang daftar dan memeriksa apakah jadwal yang diubah atau ditambahkan sudah tercatat. Hal ini memperlihatkan bahwa error pada proses pemuatan ulang tidak selalu berarti penyimpanan sebelumnya gagal.
