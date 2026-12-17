# LAPORAN PRAKTIKUM PERTEMUAN 10
## Pencarian, Pagination & State

## 1. Tujuan Praktikum

Praktikum ini bertujuan menerapkan dan memverifikasi fitur pencarian, pagination, serta pengelolaan state pada daftar jadwal. Pengujian mencakup penanganan karakter khusus pada pencarian, perpindahan halaman, tampilan responsif, navigasi menggunakan keyboard, dan penanganan kondisi berhasil maupun gagal.

## 2. Lokasi File yang Dipelajari

Berdasarkan modul Pertemuan 10, file implementasi yang menjadi acuan adalah:

| File | Keterangan |
|---|---|
| `lampiran-kode-lengkap/web/src/App.svelte` | Mengatur state aplikasi, pencarian, pagination, login, serta operasi tambah, ubah, hapus, dan pendaftaran jadwal. |
| `lampiran-kode-lengkap/web/src/style.css` | Mengatur tampilan halaman, form, tombol, fokus keyboard, dan responsivitas pada layar kecil. |

**Catatan:** Pada laporan ini file tersebut dijalankan dan diperiksa untuk pengujian. Tidak ada perubahan kode yang dicatat.

## 3. Potongan Fungsi Penting dan Alasan Penggunaan

### 3.1 Fungsi `muat()`

```typescript
async function muat() {
  const hasil = await api<DaftarJadwal>(
    `/jadwal?q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`
  );
  daftar = hasil.data;
  total = hasil.meta.total;
  if (token) {
    milikSaya = (await api<{ data: Pendaftaran[] }>('/peserta/me', token)).data;
  }
}
```

Fungsi ini mengambil daftar jadwal dari API berdasarkan kata pencarian (`q`), nomor halaman (`page`), dan batas jumlah data (`limit`). Fungsi `encodeURIComponent(q)` digunakan agar karakter khusus, termasuk `&`, dienkode sehingga tidak dianggap sebagai pemisah parameter URL. Hasil API kemudian disimpan ke state `daftar` dan `total`.

### 3.2 Fungsi `jalankan()`

```typescript
async function jalankan(action: () => Promise<void>) {
  if (busy) return;
  busy = true;
  pesan = '';
  try {
    await action();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) logout();
    pesan = error instanceof Error ? error.message : 'Permintaan gagal';
  } finally {
    busy = false;
  }
}
```

Fungsi ini mengatur status proses. Saat permintaan dimulai, `busy` menjadi `true` dan pesan sebelumnya dikosongkan. Jika terjadi kesalahan, pesan error ditampilkan melalui state `pesan`. Jika token tidak lagi sah dan server mengembalikan status 401, fungsi `logout()` dipanggil. Blok `finally` memastikan `busy` kembali menjadi `false`.

### 3.3 Pengaturan pencarian dan reset halaman

```svelte
<form onsubmit={(event) => {
  event.preventDefault();
  page = 1;
  void jalankan(muat);
}}>
  <label>Cari judul<input bind:value={q} maxlength="120" /></label>
  <button disabled={busy}>Cari</button>
</form>
```

Ketika pengguna mengirim pencarian, halaman diatur kembali ke halaman 1 sebelum data dimuat. Hal ini mencegah pengguna tetap berada di halaman yang lebih tinggi ketika hasil pencarian hanya tersedia pada halaman pertama.

### 3.4 Pengaturan pagination

```svelte
<nav aria-label="Halaman jadwal">
  <button disabled={busy || page <= 1}
    onclick={() => { page--; void jalankan(muat); }}>
    Sebelumnya
  </button>
  <span>Halaman {page} · {total} jadwal</span>
  <button disabled={busy || page * limit >= total}
    onclick={() => { page++; void jalankan(muat); }}>
    Berikutnya
  </button>
</nav>
```

Pagination menggunakan `limit = 5`. Tombol Berikutnya dinonaktifkan ketika halaman saat ini sudah mencakup seluruh data, sedangkan tombol Sebelumnya dinonaktifkan pada halaman pertama.

### 3.5 Pengaturan tampilan responsif dan fokus keyboard

```css
button:focus-visible,
input:focus-visible {
  outline: 3px solid #a45a00;
  outline-offset: 3px;
}

@media (max-width: 480px) {
  main { padding: 12px; }
  section { padding: 16px; }
}
```

CSS tersebut memberikan penanda fokus ketika elemen input atau tombol dipilih menggunakan keyboard. Media query mengurangi padding pada layar dengan lebar maksimal 480 px agar tampilan lebih sesuai untuk perangkat kecil.

## 4. Perintah Menjalankan dan Memeriksa Aplikasi

Jalankan perintah berikut dari root repository, sesuai prasyarat modul. Backend harus aktif pada port 3000 dan database sudah dimigrasi untuk pengujian integrasi.

```bash
npm --prefix lampiran-kode-lengkap/web run dev
```

Perintah untuk memeriksa kode:

```bash
npm --prefix lampiran-kode-lengkap/web run check
```

Perintah untuk membangun aplikasi:

```bash
npm --prefix lampiran-kode-lengkap/web run build
```

Perintah `dev` digunakan untuk menjalankan server pengembangan web. Perintah `check` memeriksa kode Svelte dan TypeScript, sedangkan `build` memastikan aplikasi dapat dibangun untuk produksi.

Pada pengujian ini, web dibuka di `http://localhost:5173` dan backend berjalan di `http://localhost:3000` dengan alamat API `http://localhost:3000/api/v1`.

## 5. Latihan Implementasi dan Verifikasi

### 5.1 Pencarian dengan karakter `&`

**Langkah pengujian:**

1. Jalankan aplikasi dan buka halaman web.
2. Masukkan kata pencarian yang mengandung tanda `&`, yaitu `Praktikum A & B`.
3. Klik tombol Cari.
4. Buka Developer Tools dengan menekan `F12`.
5. Pilih tab Network, kemudian filter Fetch/XHR.
6. Pilih request ke endpoint `jadwal` dan periksa Request URL pada bagian Headers.

**Hasil yang diharapkan:**

Karakter `&` pada nilai pencarian dienkode menjadi `%26`, sehingga tidak dibaca sebagai pemisah parameter URL.

**Hasil aktual:**

Request URL yang tercatat pada tab Network:

```text
http://localhost:3000/api/v1/jadwal?q=Praktikum%20A%20%26%20B&page=1&limit=5
```

Tanda `&` pada judul berubah menjadi `%26`, sedangkan parameter `page` dan `limit` masing-masing hanya muncul satu kali. Request menggunakan metode GET dan mendapat status 200 OK. Halaman menampilkan satu hasil, yaitu "Praktikum A & B", dengan keterangan "Halaman 1 · 1 jadwal".

**Bukti:**

![Request URL pencarian Praktikum A & B pada tab Network](kegiatan-praktikum/screenshots/5-1-network-ampersand.png)

### 5.2 Pengujian jadwal dan pagination

**Langkah pengujian:**

1. Login menggunakan akun admin yang disediakan pada modul.
2. Buat jadwal dengan judul yang berbeda melalui form Jadwal baru, termasuk dua judul yang memuat tanda `&`.
3. Periksa daftar jadwal pada halaman pertama.
4. Klik tombol Berikutnya untuk membuka halaman kedua.
5. Setelah berada di halaman kedua, lakukan pencarian salah satu judul jadwal (`Docker`).

**Hasil yang diharapkan:**

- Dengan jumlah jadwal lebih dari lima dan `limit` lima, tombol Berikutnya aktif.
- Pengguna dapat berpindah ke halaman kedua.
- Setelah pencarian dikirim, nilai `page` diatur kembali menjadi 1.
- Daftar menampilkan hasil yang sesuai dengan kata pencarian.

**Hasil aktual:**

- Login sebagai admin berhasil. Tombol Ubah dan Hapus tampil pada setiap jadwal.
- Jadwal yang dibuat tampil pada daftar, antara lain "Praktikum Git & GitHub", "Praktikum A & B", "Praktikum Docker", dan "Praktikum Prisma".
- Total jadwal pada aplikasi adalah 13, melebihi syarat minimal enam jadwal.
- Pada halaman 2 tampil keterangan "Halaman 2 · 13 jadwal" dengan tombol Sebelumnya dan Berikutnya aktif, karena masih ada halaman ketiga (13 jadwal, 5 per halaman).
- Setelah pencarian `Docker` dikirim, tampil keterangan "Halaman 1 · 1 jadwal" dengan hasil "Praktikum Docker". Tombol Sebelumnya dan Berikutnya nonaktif karena hanya ada satu hasil.

**Bukti:**

Daftar jadwal yang dibuat:

![Daftar jadwal](kegiatan-praktikum/screenshots/5-2-daftar-jadwal.png)

Halaman kedua (Halaman 2 · 13 jadwal):

![Halaman 2 dari 13 jadwal](kegiatan-praktikum/screenshots/5-2-halaman-2.png)

Hasil pencarian `Docker` (kembali ke halaman 1):

![Pencarian Docker](kegiatan-praktikum/screenshots/5-2-pencarian-docker.png)

### 5.3 Pengujian keyboard Tab dan lebar 360 px

**Langkah pengujian keyboard:**

1. Buka aplikasi.
2. Gunakan tombol `Tab` untuk berpindah dari satu elemen interaktif ke elemen berikutnya.
3. Perhatikan apakah input dan tombol yang sedang mendapat fokus terlihat jelas.
4. Catat apakah label, pesan status, dan tombol dapat dikenali.

**Langkah pengujian layar 360 px:**

1. Buka Developer Tools dengan `F12`.
2. Aktifkan Device Toolbar menggunakan `Ctrl + Shift + M`.
3. Atur lebar viewport menjadi 360 px.
4. Periksa label, input, pesan, tombol, daftar jadwal, dan navigasi halaman.

**Hasil yang diharapkan:**

Label, fokus keyboard, pesan, dan tombol tetap terbaca. Konten tidak terpotong atau menyebabkan halaman melebar secara horizontal.

**Hasil aktual (keyboard):**

Saat berpindah dengan tombol `Tab`, elemen yang sedang fokus ditandai garis luar berwarna oranye. Penanda ini terlihat jelas pada tombol Cari dan pada tombol Ubah.

**Bukti (keyboard):**

Fokus pada tombol Cari (terlihat pada gambar bukti 5.1):

![Fokus keyboard pada tombol Cari](kegiatan-praktikum/screenshots/5-1-network-ampersand.png)

Fokus pada tombol Ubah:

![Fokus keyboard pada tombol Ubah](kegiatan-praktikum/screenshots/5-3-fokus-ubah.png)

**Hasil aktual (360 px):** [Isi setelah pengujian lebar 360 px dilakukan.]

**Bukti (360 px):** [Lampirkan screenshot tampilan pada viewport 360 px.]

## 6. Catatan Hasil Pengujian

| Kasus | Langkah/input | Hasil diharapkan | Hasil aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Cari judul yang mengandung tanda `&` | Karakter `&` dienkode menjadi `%26` dan tidak menjadi parameter tambahan | Request URL berisi `q=Praktikum%20A%20%26%20B&page=1&limit=5`, status 200 OK | <img src="kegiatan-praktikum/screenshots/5-1-network-ampersand.png" width="240" alt="Request URL pencarian dengan tanda &"> |
| Berhasil | Pindah ke halaman 2, lalu cari satu judul | Tombol Berikutnya aktif dan pencarian mengembalikan halaman ke 1 | Halaman 2 menampilkan 13 jadwal; setelah mencari `Docker` tampil "Halaman 1 · 1 jadwal" | <img src="kegiatan-praktikum/screenshots/5-2-halaman-2.png" width="240" alt="Halaman 2 dari 13 jadwal"><br><img src="kegiatan-praktikum/screenshots/5-2-pencarian-docker.png" width="240" alt="Hasil pencarian Docker"> |
| Berhasil | Uji keyboard Tab dan viewport 360 px | Fokus terlihat serta label, pesan, dan tombol terbaca | Fokus keyboard terlihat pada tombol Cari dan Ubah. Pada 360 px, label, input, dan tombol terbaca dan tidak terpotong; tombol Berikutnya turun ke baris berikutnya | <img src="kegiatan-praktikum/screenshots/5-3-fokus-ubah.png" width="240" alt="Fokus keyboard pada tombol Ubah"><br><img src="kegiatan-praktikum/screenshots/5-3-viewport-360-login.png" width="240" alt="Tampilan 360 px, form Masuk dan Cari judul"> |
| Gagal | Cari kata yang tidak cocok dengan judul mana pun (`eeee`) pada viewport 360 px | Aplikasi menampilkan keadaan kosong | Request `jadwal?q=eeee&page=1&limit=5` berstatus 200. Tampil "Belum ada jadwal untuk pencarian ini." dan "Halaman 1 · 0 jadwal"; tombol Sebelumnya dan Berikutnya nonaktif. Ini keadaan kosong, bukan kegagalan request | <img src="kegiatan-praktikum/screenshots/5-3-viewport-360-pencarian-kosong.png" width="240" alt="Pencarian tanpa hasil pada 360 px"> |

**Catatan kasus gagal:** Pencarian yang tidak menemukan jadwal merupakan kondisi kosong, bukan selalu kegagalan request. Untuk menguji penanganan error jaringan, lakukan pengujian terpisah, misalnya ketika backend tidak tersedia. Catat kondisi yang benar-benar diuji dan pesan yang muncul.

## 7. Pertanyaan Penjelasan Kode

### 7.1 Dari mana input fitur ini berasal, dan di file mana input tersebut diperiksa?

Data yang digunakan pada fitur berasal dari isian pengguna di halaman web. Contohnya adalah kata kunci pencarian, NIM, password, nama atau judul jadwal, serta kapasitas kelas. Komponen yang menampilkan form dan mengelola nilai input tersebut berada di file `web/src/App.svelte`.

Pada fitur pencarian, `bind:value={q}` menghubungkan kolom pencarian dengan state `q`. Artinya, setiap nilai yang diketik akan disimpan pada variabel tersebut. Ketika tombol Cari ditekan, proses submit form dicegah agar tidak menjalankan perilaku bawaan browser. Aplikasi kemudian mengatur nomor halaman menjadi 1 dan menjalankan fungsi `muat()` melalui `jalankan()`.

Sebelum menjadi bagian dari URL request, kata kunci diubah menggunakan `encodeURIComponent(q)`. Sementara itu, permintaan dan pemeriksaan di sisi server ditangani oleh endpoint `/jadwal`. Detail validasi backend tidak dapat dipastikan hanya dari potongan kode frontend yang dibahas pada praktikum ini.

### 7.2 Fungsi mana yang mengubah data atau state, dan kapan respons ditampilkan kepada pengguna?

Beberapa fungsi pada `App.svelte` memiliki tugas untuk mengambil data, mengirim perubahan, dan memperbarui kondisi aplikasi, yaitu:

- `muat()` meminta data jadwal ke API, kemudian memperbarui daftar jadwal, jumlah data, dan informasi pendaftaran milik pengguna.
- `simpan()` menangani pengiriman data ketika pengguna menambahkan atau mengubah jadwal. Setelah berhasil, form dikosongkan dan daftar dimuat kembali.
- `hapus()` menjalankan permintaan penghapusan jadwal. Jika proses berhasil, aplikasi mengambil kembali data terbaru.
- `daftarKelas()` memproses pendaftaran pengguna ke suatu kelas, kemudian memperbarui data yang ditampilkan.
- `batal()` digunakan untuk membatalkan pendaftaran dan menyegarkan kembali informasi pada halaman.
- `jalankan()` menjadi pembungkus proses asynchronous yang mengatur status sibuk (`busy`) sekaligus menangani pesan kesalahan (`pesan`).

Informasi kepada pengguna ditampilkan melalui elemen beratribut `role="status"`. Saat aplikasi sedang menjalankan request, status proses dapat ditampilkan sebagai `Memproses…`. Setelah operasi berhasil, fungsi terkait memberikan pesan keberhasilan, misalnya `Jadwal disimpan`. Jika request mengalami masalah, pesan dari error akan diteruskan ke state `pesan` dan ditampilkan pada halaman. Setelah proses selesai, bagian `finally` mengatur kembali `busy` menjadi `false`.

### 7.3 Apa yang terjadi jika request gagal pada titik sebelum penyimpanan dan sesudah penyimpanan? Gunakan satu fungsi konkret dari source di atas.

Fungsi `simpan()` dapat digunakan untuk menjelaskan dua kemungkinan tersebut.

Pertama, apabila request mengalami kegagalan sebelum server menyimpan data, pemanggilan API akan menghasilkan error. Error kemudian ditangani oleh `catch` di dalam `jalankan()`. Pengguna memperoleh informasi bahwa proses tidak berhasil. Karena proses penyimpanan belum selesai, perintah lanjutan dalam `simpan()`, seperti mengosongkan form dan memuat ulang daftar, tidak akan dijalankan.

Kedua, ada kemungkinan server sudah menyimpan perubahan, tetapi browser tidak menerima respons dengan baik, misalnya karena koneksi terputus. Dalam keadaan ini, aplikasi dapat menampilkan pesan error walaupun data sebenarnya sudah masuk ke database. Hal tersebut terjadi karena keberhasilan penyimpanan di server dan keberhasilan penerimaan respons oleh browser merupakan dua hal yang berbeda.

Jika menghadapi kondisi kedua, pengguna sebaiknya memeriksa daftar jadwal terlebih dahulu sebelum mengirim data kembali. Langkah ini diperlukan untuk menghindari kemungkinan data tersimpan lebih dari satu kali.

## 8. Kesimpulan

Berdasarkan praktikum ini, fitur pencarian, pagination, dan pengelolaan state dapat diterapkan untuk memudahkan pengguna mengakses daftar jadwal. Penggunaan `encodeURIComponent()` membuat karakter `&` pada kata kunci pencarian dikirim dalam bentuk `%26`, sehingga tidak mengganggu susunan parameter URL. Pembagian data dengan batas lima jadwal per halaman juga membantu pengaturan tampilan, sedangkan pencarian baru dimulai dari halaman pertama.

Selain itu, state `busy` dan `pesan` digunakan untuk mengendalikan proses request serta menyampaikan informasi kepada pengguna. Penanda fokus pada elemen interaktif turut membantu pengguna yang melakukan navigasi dengan keyboard.
