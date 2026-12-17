# Tugas Mandiri 5 — Membandingkan Hashing dan Enkripsi serta Menjaga Kunci Rahasia

## A. Hasil Percobaan Hashing

Perintah yang dijalankan dua kali:

```
node -e "console.log(require('./backend/node_modules/bcryptjs').hashSync('sama', 10))"
```

| Percobaan | Kata sandi masukan | Nilai hash |
|---|---|---|
| Pertama | sama | [tempel hash dari percobaan pertama] |
| Kedua | sama | [tempel hash dari percobaan kedua] |

### Penjelasan Hasil

Kedua percobaan menggunakan kata sandi yang sama, tetapi menghasilkan hash yang berbeda. Perbedaan ini terjadi karena setiap proses hashing memakai **salt**, yaitu nilai acak yang dibuat baru pada setiap proses. Salt digabungkan dengan kata sandi sebelum di-hash, sehingga kata sandi yang sama menghasilkan hash yang berbeda. Salt disimpan di dalam string hash itu sendiri (pada bagian setelah `$2a$10$`), sehingga aplikasi tetap dapat memeriksa kecocokan kata sandi melalui `bcrypt.compare`.

Angka **10** pada perintah adalah faktor biaya komputasi (cost). Nilai ini berarti proses hashing diulang sebanyak 2^10 (1.024) putaran. Setiap kenaikan cost sebesar 1 membuat waktu pemrosesan menjadi dua kali lebih lama. Waktu yang lebih lama tidak terasa pada satu proses login, tetapi memperlambat penyerang yang mencoba menebak banyak kata sandi.

## B. Jawaban Pertanyaan

**1. Apa perbedaan hashing dan enkripsi dalam hal pemulihan data asli?**

Hashing mengubah masukan menjadi nilai hash tanpa menyediakan cara untuk mengembalikan data asli. Enkripsi memungkinkan data asli dipulihkan melalui dekripsi dengan kunci yang sesuai.

**2. Mengapa aplikasi menyimpan hash kata sandi untuk memverifikasi login?**

Dengan menyimpan hash, kata sandi asli tidak tersimpan di database, sehingga jika database bocor, kata sandi pengguna tidak langsung terbaca. Aplikasi tetap dapat memverifikasi login dengan membandingkan hash.

**3. Bagaimana `bcrypt.compare` memeriksa kecocokan kata sandi tanpa menyimpan kata sandi asli?**

`bcrypt.compare` mengambil salt dan cost dari hash yang tersimpan, lalu meng-hash kata sandi yang dimasukkan dengan salt dan cost yang sama. Jika hasilnya sama dengan hash yang tersimpan, kata sandi dinyatakan cocok.

**4. Apa yang dimaksud dengan rainbow table, dan bagaimana salt mengurangi efektivitasnya?**

Rainbow table adalah tabel berisi hash yang sudah dihitung sebelumnya dari banyak kata sandi umum, sehingga penyerang dapat mencari hash yang bocor di dalamnya. Salt yang acak membuat setiap hash unik, sehingga tabel yang sudah dihitung tidak cocok dan penyerang harus menghitung ulang untuk setiap salt.

**5. Mengapa pengembang harus menjaga kerahasiaan `JWT_SECRET` dan mencegah nilainya tersimpan dalam riwayat Git?**

`JWT_SECRET` dipakai untuk menandatangani token, sehingga siapa pun yang mengetahuinya dapat membuat token palsu yang dianggap sah oleh server. Nilai yang pernah masuk ke riwayat Git tetap dapat dibaca meskipun filenya sudah dihapus, sehingga kunci tersebut harus diganti.

## C. Pemeriksaan Repositori

**Pemeriksaan `.env`:**

```
git ls-files --error-unmatch backend/.env 2>/dev/null && echo "BAHAYA: .env terlacak" || echo "AMAN: .env tidak terlacak"
```

Hasil: `[tempel hasil perintah]`

**Pemeriksaan token JWT:**

```
git grep -nE 'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+' -- docs web mobile || echo "AMAN: tidak ada JWT di laporan atau client"
```

Hasil: `[tempel hasil perintah]`

**Catatan:** [tulis sesuai hasil pemeriksaan. Jika aman: "Pemeriksaan menunjukkan bahwa `backend/.env` tidak dilacak Git, dan tidak ditemukan token JWT lengkap pada laporan maupun kode client." Jika ada temuan: tulis lokasi temuan dan langkah penanganannya.]
