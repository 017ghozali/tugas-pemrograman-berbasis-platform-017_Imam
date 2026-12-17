# Tugas Mandiri 1 — Perbandingan Pendekatan Component-Based dan Utility-First

**Nama:** Imam Ghozeli
**NIM:** 2024520017
**Program Studi:** Informatika, Universitas Madura (Kelas A)

## 1. Tujuan

Membandingkan dua pendekatan penataan tampilan, yaitu component-based dan utility-first, melalui dua kartu profil dengan konten yang sama (foto, nama lengkap, NIM, dan tombol "Lihat Profil").

## 2. Hasil Pengerjaan

| Aspek | Component-Based | Utility-First |
|---|---|---|
| Berkas | `tugas-mandiri-1-component.html` | `tugas-mandiri-1-utility.html` |
| Cara penataan | CSS di dalam `<style>` dengan class `.card` dan `.btn` | Tailwind CDN dengan class utility |
| Jumlah baris CSS | 50 baris | 0 baris (tanpa `<style>` dan atribut `style`) |
| Jumlah class utility | — | 33 class |
| Waktu pengerjaan | [isi] menit | [isi] menit |

## 3. Perbandingan Waktu Pengerjaan

Versi component-based memerlukan waktu [isi] menit karena CSS harus ditulis terlebih dahulu sebelum class dipasang pada elemen. Versi utility-first memerlukan waktu [isi] menit karena penataan dilakukan langsung pada elemen HTML tanpa berpindah ke bagian CSS. *(Sesuaikan dengan waktu pengerjaan yang sebenarnya.)*

## 4. Kemudahan Mengubah Tema

Pada versi component-based, perubahan warna cukup dilakukan pada aturan `.card` atau `.btn`, dan perubahan tersebut berlaku pada semua elemen yang memakai class yang sama. Pada versi utility-first, class warna (misalnya `bg-blue-600`) harus diganti pada setiap elemen. Jika terdapat banyak kartu, perubahan pada versi utility-first perlu dilakukan berulang kali. Dengan demikian, versi component-based lebih mudah diubah untuk elemen yang digunakan berulang, sedangkan versi utility-first lebih cepat untuk perubahan pada satu elemen.

## 5. Pendekatan yang Dipilih untuk Proyek Akhir

| Jenis Halaman | Pendekatan | Alasan |
|---|---|---|
| Halaman dengan elemen berulang (daftar kartu, galeri, daftar produk) | Component-based | Gaya cukup ditulis satu kali dan mudah diubah secara serempak. |
| Halaman yang tampilannya unik dan jarang berulang (beranda, halaman tentang) | Utility-first | Penataan lebih cepat karena langsung pada elemen dan tidak perlu menulis banyak CSS. |
| Halaman yang perlu tema konsisten (login, dasbor) | Component-based | Warna dan ukuran seragam dapat dikelola dari satu tempat. |

## 6. Responsivitas

Kedua kartu menggunakan lebar fleksibel (`width: 100%` dengan `max-width` pada versi component, dan `w-full max-w-xs` pada versi utility) sehingga dapat dibaca pada lebar layar 360 px tanpa menggulir halaman secara horizontal.

## 7. Tangkapan Layar

| Tampilan | Component-Based | Utility-First |
|---|---|---|
| Laptop | ![Component laptop](screenshot/component-laptop.png) | ![Utility laptop](screenshot/utility-laptop.png) |
| Lebar 360 px | ![Component 360](screenshot/component-360.png) | ![Utility 360](screenshot/utility-360.png) |

## 8. Kesimpulan

Pendekatan component-based unggul pada konsistensi dan kemudahan perubahan untuk elemen berulang, sedangkan utility-first unggul pada kecepatan penataan elemen tunggal. Pemilihan pendekatan disesuaikan dengan kebutuhan jenis halaman pada proyek akhir.
