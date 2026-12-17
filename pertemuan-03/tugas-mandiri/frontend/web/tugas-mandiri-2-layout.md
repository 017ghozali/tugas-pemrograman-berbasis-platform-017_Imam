# Tugas Mandiri 2 — Menyusun Tata Letak dengan Class Utility

**Nama:** Imam Ghozeli
**NIM:** 2024520017
**Program Studi:** Informatika, Universitas Madura (Kelas A)

## 1. Deskripsi Halaman

Halaman "Profil Mahasiswa" dibuat menggunakan Tailwind CDN tanpa CSS buatan sendiri. Halaman terdiri atas navbar, hero, tiga kartu konten (Biodata, Jadwal Kuliah, dan Kegiatan), serta footer. Tata letak tampil satu kolom pada layar kecil dan beberapa kolom pada layar yang lebih lebar.

## 2. Class Utama pada Setiap Bagian

### a. Body

| Class | Fungsi |
|---|---|
| `min-h-screen` | Tinggi halaman minimal setinggi layar. |
| `flex flex-col` | Menyusun navbar, hero, konten, dan footer secara vertikal. |
| `bg-slate-100` | Memberi warna latar abu-abu muda. |

### b. Navbar

| Class | Fungsi |
|---|---|
| `bg-blue-700 text-white` | Memberi latar biru dan teks putih. |
| `max-w-5xl mx-auto px-4 py-4` | Membatasi lebar isi, memusatkannya, dan memberi ruang dalam. |
| `flex flex-col gap-2 items-center` | Pada layar kecil, judul dan tautan tersusun ke bawah dengan jarak antarelemen. |
| `md:flex-row md:justify-between` | Mulai layar `md`, judul dan tautan sejajar menyamping dan terpisah di kedua sisi. |
| `flex gap-4` | Menyusun tiga tautan menyamping dengan jarak antartautan. |
| `hover:bg-blue-500` | Warna latar tautan berubah saat kursor berada di atasnya. |

### c. Hero

| Class | Fungsi |
|---|---|
| `grid grid-cols-1 gap-6` | Menyusun isi hero dalam satu kolom pada layar kecil dengan jarak antarelemen. |
| `md:grid-cols-2` | Mulai layar `md`, hero menjadi dua kolom (teks di kiri, identitas di kanan). |
| `text-3xl md:text-4xl` | Ukuran judul membesar pada layar yang lebih lebar. |
| `md:py-16` | Ruang atas dan bawah hero bertambah pada layar yang lebih lebar. |
| `rounded-xl bg-blue-100 p-6` | Membuat kotak identitas dengan sudut membulat, latar biru muda, dan ruang dalam. |

### d. Tiga Kartu

| Class | Fungsi |
|---|---|
| `grid grid-cols-1 gap-4` | Menyusun kartu dalam satu kolom dengan jarak antarkartu. |
| `md:grid-cols-3` | Mulai layar `md`, kartu tersusun dalam tiga kolom. |
| `p-6 rounded-xl bg-white shadow` | Memberi ruang dalam, sudut membulat, latar putih, dan bayangan pada kartu. |
| `transition` | Membuat perubahan saat hover berlangsung halus. |
| `hover:shadow-lg hover:-translate-y-1` | Saat kursor di atas kartu, bayangan membesar dan kartu bergeser sedikit ke atas. |

### e. Footer

| Class | Fungsi |
|---|---|
| `bg-slate-800 text-slate-200` | Memberi latar gelap dan teks terang. |
| `max-w-5xl mx-auto px-4 py-4` | Membatasi lebar isi dan memusatkannya. |
| `text-center text-sm` | Meratakan teks ke tengah dengan ukuran kecil. |

## 3. Kemudahan dan Kesulitan Class Utility

Class utility mempermudah penyusunan tata letak responsif, misalnya pada kumpulan kartu. Dengan `grid grid-cols-1 gap-4 md:grid-cols-3`, perubahan dari satu kolom menjadi tiga kolom dapat ditulis langsung pada elemen tanpa membuat aturan CSS tambahan. Hal yang sama berlaku untuk perubahan warna saat hover. Namun, susunan class menjadi sulit dibaca ketika satu elemen memiliki banyak class, seperti pada navbar yang memuat pengaturan `flex`, arah susunan, jarak, dan perubahan untuk layar `md` sekaligus. Selain itu, class yang sama harus ditulis berulang pada setiap kartu, sehingga perubahan gaya perlu dilakukan pada tiga tempat.

## 4. Tangkapan Layar

| Tampilan | Gambar |
|---|---|
| Laptop | ![Tampilan laptop](screenshot/layout-laptop.png) |
| Lebar 360 px | ![Tampilan 360 px](screenshot/layout-360.png) |
