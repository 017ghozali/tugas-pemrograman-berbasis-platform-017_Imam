# Tugas Pendahuluan Pertemuan 03

## Soal 1 — Bandingkan Bootstrap dan Tailwind

| Elemen | Bootstrap | Tailwind |
|---|---|---|
| Kartu | `card`, `card-body`, `card-title`, `card-text` | `rounded-lg`, `shadow-md`, `p-4`, `bg-white` |
| Tombol | `btn`, `btn-primary` | `bg-blue-500`, `text-white`, `px-4`, `py-2`, `rounded` |

Menurut saya, Bootstrap lebih mudah bagi pemula karena cukup memakai beberapa class siap pakai seperti `card` dan `btn btn-primary`, dan tampilannya langsung jadi. Tailwind membutuhkan banyak class kecil sehingga pemula perlu mengenalnya terlebih dahulu.

## Soal 2 — Kartu Biodata dengan Dua Pendekatan

Sketsa kartu:

```
+--------------------+
|       (Foto)       |
|       Imam        |
|   NIM: 2024520017  |
|  [ Lihat Profil ]  |
+--------------------+
```

**Versi komponen:**

```html
<div class="kartu">
  <img src="foto.jpg" alt="Foto" class="foto">
  <h3 class="nama">Imam</h3>
  <p class="nim">NIM: 2024520018</p>
  <button class="tombol">Lihat Profil</button>
</div>
```

```css
.kartu  { width: 256px; padding: 16px; border-radius: 8px; text-align: center; }
.foto   { width: 96px; height: 96px; border-radius: 50%; }
.nama   { font-weight: bold; }
.nim    { color: #666; }
.tombol { padding: 8px 16px; background: #3b82f6; color: #fff; border-radius: 4px; }
```

Jumlah aturan CSS yang ditulis: **5 aturan**.

**Versi utility:**

```html
<div class="w-64 p-4 rounded-lg text-center">
  <img src="foto.jpg" alt="Foto" class="w-24 h-24 rounded-full">
  <h3 class="font-bold">Kukuh</h3>
  <p class="text-gray-600">NIM: 123456789</p>
  <button class="px-4 py-2 bg-blue-500 text-white rounded">Lihat Profil</button>
</div>
```

Jumlah class utility: 4 + 3 + 1 + 2 + 5 = **15 class**.

Versi utility lebih mudah diubah warnanya karena cukup mengganti class warna langsung di HTML, misalnya `bg-blue-500` menjadi `bg-green-500`.

## Soal 3 — Isi Token JWT

Token terdiri dari **3 bagian**, yaitu header, payload, dan signature. Data yang terlihat pada payload adalah `sub`, `name`, dan `iat`.

Password tidak boleh disimpan di payload karena payload hanya di-encode, bukan dienkripsi, sehingga siapa pun yang memegang token dapat membacanya.

## Soal 4 — Analogi Gerbang Kampus

Pemeriksaan di gerbang UNIRA, yaitu memeriksa KTM untuk memastikan identitas saya, adalah contoh **authentication**. Pemeriksaan di depan ruang server, yaitu memeriksa apakah saya diizinkan masuk, adalah contoh **authorization**.

Contohnya, mahasiswa dengan KTM yang valid dapat melewati gerbang, tetapi tetap ditolak masuk ruang server karena tidak terdaftar sebagai petugas laboratorium.

## Soal 5 — Peran di Aplikasi Nyata

Aplikasi: **SIAKAD**.

- **Peran:** mahasiswa, dosen, dan admin akademik.
- **Fitur khusus:** input nilai hanya boleh digunakan oleh dosen.
- **Pengguna belum login:** respons **401 Unauthorized**, karena identitas pengguna belum diketahui sehingga harus login terlebih dahulu.
- **Pengguna sudah login tetapi tidak berizin:** respons **403 Forbidden**, karena identitas pengguna sudah diketahui tetapi perannya tidak berhak mengakses fitur tersebut.
