# Laporan Praktikum Pertemuan 13
## Pendaftaran Kelas dan Pengelolaan State pada Aplikasi Mobile Flutter

| Keterangan | Isian |
|---|---|
| Nama | Imam Ghozeli |
| NIM | 2024520017 |
| Mata Kuliah | Praktikum Pemrograman Platform |
| Program Studi | Informatika |
| Fakultas | Teknik |
| Universitas | Universitas Madura |

## 1. Pendahuluan

### 1.1 Latar Belakang
Aplikasi pendaftaran kelas perlu menampilkan informasi yang sesuai dengan data pada server. Pada praktikum ini, Flutter digunakan untuk mengambil daftar jadwal, mencari kelas, mengirim pendaftaran, membatalkan keikutsertaan, dan memperbarui tampilan setelah proses selesai.

Flutter digunakan oleh mahasiswa, sedangkan pengelolaan jadwal dilakukan melalui aplikasi web Svelte. Kedua aplikasi mengakses backend dan database yang sama. Dengan demikian, data pendaftaran tetap mengacu pada server, bukan hanya perubahan sementara di tampilan aplikasi.

### 1.2 Tujuan
1. Menerapkan fitur melihat jadwal, mendaftar, dan membatalkan pendaftaran melalui Flutter.
2. Memahami aliran data dari antarmuka mobile sampai ke backend dan database.
3. Mengamati respons aplikasi ketika proses berhasil maupun gagal.
4. Memahami pembaruan tampilan setelah data berubah.
5. Menerapkan paginasi dan mengatur ulang halaman ketika kata pencarian berubah.

### 1.3 Ruang Lingkup
Pembahasan mencakup daftar jadwal, pencarian, pendaftaran, pembatalan, dan logout pada aplikasi Flutter. Pengelolaan jadwal oleh admin dilakukan melalui Svelte. Validasi utama tetap dilakukan oleh backend agar semua klien mengikuti aturan yang sama.

---

## 2. Landasan Teori

- **Future dan FutureBuilder.** `Future` menangani proses asinkron seperti permintaan data ke server. `FutureBuilder` menampilkan keadaan proses, mulai dari menunggu, berhasil, hingga mengalami kesalahan.
- **Pengelolaan state.** `setState` memberi tahu Flutter bahwa nilai pada antarmuka berubah dan perlu ditampilkan kembali.
- **Mutasi melalui server.** Pendaftaran dan pembatalan dikirim ke API. Setelah server memprosesnya, aplikasi mengambil data terbaru agar tampilan sesuai dengan database.
- **Pencegahan klik berulang.** Variabel `busy` menandai proses yang sedang berlangsung sehingga tindakan tidak terkirim berulang kali.
- **Paginasi.** Data dibagi menjadi beberapa halaman dengan parameter `page` dan `limit`. Metadata jumlah data dipakai untuk menentukan banyak halaman.

---

## 3. Lingkungan dan Prasyarat

| Komponen | Keterangan |
|---|---|
| Sistem operasi | Windows |
| Flutter SDK | Sesuaikan dengan hasil `flutter --version` |
| Peramban | Google Chrome |
| Backend | Aktif pada port 3000 |
| Database | MySQL telah dimigrasi dan memiliki data uji |
| URL API | `http://localhost:3000/api/v1` |

Perintah yang digunakan dari root repository:

```powershell
cd lampiran-kode-lengkap/mobile
flutter analyze
flutter test
flutter run -d chrome --web-port=5173 --dart-define=API_URL=http://localhost:3000/api/v1
```

Ketika Flutter dijalankan melalui Chrome, alamat API diarahkan ke `localhost` karena browser mengakses backend pada komputer yang sama. Alamat `10.0.2.2` digunakan untuk mengakses host dari emulator Android, bukan Chrome pada komputer.

---

## 4. Implementasi

### 4.1 Berkas yang Diubah

| Berkas | Perubahan |
|---|---|
| `mobile/lib/api.dart` | Menambahkan model hasil jadwal berpaginasi serta parameter `page` dan `limit`. |
| `mobile/lib/main.dart` | Mengatur nomor halaman, perpindahan halaman, pencarian, dan pembaruan tampilan setelah tindakan pengguna. |

### 4.2 Alur Data

```text
Pengguna
   ↓
Antarmuka Flutter (main.dart)
   ↓
Fungsi API (api.dart)
   ↓
Backend
   ↓
Database MySQL
   ↓
Respons API
   ↓
Pembaruan tampilan Flutter
```

Pengguna melakukan tindakan melalui halaman Flutter. Fungsi pada `main.dart` memanggil layanan di `api.dart`, kemudian permintaan diteruskan ke backend. Server memproses permintaan dan berkomunikasi dengan database jika diperlukan. Hasilnya dikirim kembali agar aplikasi dapat memperbarui informasi.

### 4.3 Fungsi Penting

**a. Menyiapkan pengambilan data**

```dart
@override
void initState() {
  super.initState();
  future = api.jadwal('');
}
```

Pemanggilan awal dilakukan ketika halaman dibuat. Dengan menyiapkan `Future` pada `initState`, permintaan data tidak perlu dibuat ulang setiap kali Flutter menjalankan `build`.

**b. Mengendalikan proses yang sedang berlangsung**

```dart
Future<void> jalankan(Future<void> Function() action) async {
  if (busy) return;
  setState(() {
    busy = true;
    pesan = '';
  });

  try {
    await action();
  } catch (error) {
    if (!mounted) return;
    setState(() {
      pesan = error.toString();
      if (error is ApiException && error.status == 401) {
        nama = '';
        milikSaya = [];
      }
    });
  } finally {
    if (mounted) {
      setState(() {
        busy = false;
      });
    }
  }
}
```

Fungsi `jalankan` mengatur proses yang membutuhkan waktu. Ketika proses dimulai, status `busy` diaktifkan. Jika permintaan gagal, kesalahan disimpan sebagai pesan. Setelah proses berakhir, bagian `finally` mengembalikan status agar pengguna dapat melakukan tindakan berikutnya.

**c. Melakukan pendaftaran dan mengambil data terbaru**

```dart
Future<void> daftar(int id) => jalankan(() async {
  await api.daftar(id);
  await muat();

  if (mounted) {
    setState(() {
      pesan = 'Pendaftaran berhasil';
    });
  }
});
```

Pendaftaran dikirim ke server terlebih dahulu. Sesudah permintaan selesai, `muat()` dipanggil untuk mengambil kondisi terbaru. Pesan keberhasilan ditampilkan setelah urutan tersebut selesai.

**d. Mengambil jadwal berdasarkan halaman**

```dart
class HalamanJadwal {
  final List<Jadwal> data;
  final int total, page, limit;

  HalamanJadwal(this.data, this.total, this.page, this.limit);
}

Future<HalamanJadwal> jadwal(
  String query, {
  int page = 1,
  int limit = 10,
}) async {
  final data = await request(
    'GET',
    '/jadwal?page=$page&limit=$limit&q=${Uri.encodeQueryComponent(query)}',
  );

  final meta = data['meta'] as Map<String, dynamic>;

  return HalamanJadwal(
    (data['data'] as List)
        .map((e) => Jadwal.fromJson(e as Map<String, dynamic>))
        .toList(),
    meta['total'] as int,
    meta['page'] as int,
    meta['limit'] as int,
  );
}
```

`HalamanJadwal` menyimpan daftar jadwal beserta informasi halaman. Nama dan susunan properti pada `meta` perlu mengikuti respons API yang digunakan dalam proyek.

**e. Berpindah halaman dan mengulang pencarian**

```dart
int page = 1;
static const limit = 10;

void ke(int p) {
  setState(() {
    page = p;
    future = api.jadwal(cari.text, page: p, limit: limit);
  });
}
```

Saat pengguna memilih halaman lain, aplikasi meminta data dengan nomor halaman tersebut. Ketika pencarian diganti, nomor halaman dikembalikan ke satu agar hasil baru dimulai dari awal.

```dart
onPressed: busy
    ? null
    : () => setState(() {
          page = 1;
          future = api.jadwal(cari.text, page: 1, limit: limit);
        }),
```

### 4.4 Alasan Penerapan Paginasi
Paginasi membatasi jumlah data yang diminta dalam satu proses sehingga lebih efisien ketika jadwal semakin banyak. Reset halaman ke satu saat pencarian berubah juga mencegah aplikasi meminta halaman yang sudah tidak tersedia karena jumlah hasil pencarian lebih sedikit.

---

## 5. Prosedur Pengujian

### 5.1 Flutter ke Svelte
1. Masuk ke Flutter menggunakan akun mahasiswa.
2. Pilih salah satu jadwal dan lakukan pendaftaran.
3. Buka aplikasi Svelte, kemudian muat ulang data.
4. Periksa apakah perubahan jumlah peserta terlihat pada aplikasi web.

### 5.2 Svelte ke Flutter
1. Batalkan pendaftaran melalui aplikasi Svelte.
2. Amati tampilan Flutter sebelum data dimuat ulang.
3. Jalankan pencarian atau penyegaran data pada Flutter.
4. Periksa perubahan informasi pendaftaran.

### 5.3 Paginasi
1. Tampilkan jadwal dengan batas sepuluh data per halaman.
2. Pindah ke halaman berikutnya atau sebelumnya.
3. Ketika berada di halaman selain halaman pertama, masukkan kata pencarian baru.
4. Pastikan hasil pencarian dimulai dari halaman pertama.

---

## 6. Hasil dan Bukti Pengujian

Pengujian dasar yang dicatat terdiri dari satu kondisi berhasil dan satu kondisi gagal. Hasil aktual di bawah mengikuti keterangan pada dokumentasi praktikum.

### 6.1 Tabel Hasil Pengujian

| Kasus | Langkah / Input | Hasil yang Diharapkan | Hasil Aktual | Bukti |
|---|---|---|---|---|
| Berhasil | Membuka aplikasi setelah mahasiswa menyelesaikan pendaftaran kelas. | Aplikasi menampilkan informasi pendaftaran dan daftar kelas. | Terlihat pesan “Pendaftaran berhasil”, sapaan “Selamat datang, Citra Contoh”, bagian “Pendaftaran saya”, serta daftar kelas praktikum. | `01-daftar-berhasil.png` |
| Gagal | Mengisi NIM `2026002` dan password yang salah dengan panjang minimal enam karakter, lalu menekan Masuk. | Sistem menolak autentikasi dan menampilkan informasi kesalahan. | Pesan “NIM atau password salah” muncul dan aplikasi tetap berada pada halaman login. | `02-login-gagal.png` |

### 6.2 Bukti Kasus Berhasil

**Langkah pengujian:** Membuka aplikasi setelah proses pendaftaran kelas dilakukan.

**Hasil pengamatan:** Halaman menampilkan pemberitahuan “Pendaftaran berhasil”. Pada tampilan tersebut juga terlihat nama pengguna, bagian pendaftaran milik mahasiswa, dan daftar kelas praktikum.

![Bukti pendaftaran kelas berhasil](kegiatan-praktikum/screenshots/01-daftar-berhasil.png)

### 6.3 Bukti Kasus Gagal

**Langkah pengujian:** Memasukkan NIM `2026002` dengan kata sandi yang tidak sesuai, kemudian memilih tombol Masuk.

**Hasil pengamatan:** Aplikasi tidak berpindah ke halaman utama. Pesan “NIM atau password salah” ditampilkan sebagai pemberitahuan bahwa proses autentikasi ditolak.

![Bukti login menggunakan password salah](kegiatan-praktikum/screenshots/02-login-gagal.png)

Catatan: screenshot antarmuka membuktikan pesan yang diterima pengguna. Kode HTTP `401` tidak disimpulkan dari screenshot tersebut karena perlu diperiksa melalui Network browser atau log backend.

---

## 7. Pembahasan

### 7.1 Hubungan Data Flutter dan Svelte
Flutter dan Svelte merupakan dua antarmuka yang mengakses backend yang sama. Oleh karena itu, data pendaftaran dikelola oleh server dan disimpan pada database bersama. Agar perubahan dari salah satu aplikasi terlihat di aplikasi lainnya, klien perlu meminta data terbaru.

Lampiran pada laporan ini menunjukkan hasil dari aplikasi Flutter. Bukti perbandingan data Flutter dan Svelte belum disertakan, sehingga pengujian lintas aplikasi belum dapat dinyatakan selesai berdasarkan screenshot yang tersedia.

### 7.2 Pembaruan Tampilan
Aplikasi tidak menentukan jumlah peserta hanya berdasarkan perubahan lokal. Permintaan dikirim ke server, kemudian informasi terbaru diambil kembali. Cara ini menjaga agar data yang terlihat di layar mengikuti catatan pada database.

Jika pengguna belum melakukan pemuatan ulang, informasi yang muncul mungkin masih merupakan kondisi sebelumnya. Hal tersebut berarti aplikasi belum meminta data terbaru, bukan otomatis menunjukkan bahwa perubahan pada server gagal.

### 7.3 Paginasi dan Pencarian
Paginasi membagi daftar jadwal menjadi beberapa bagian. Ketika kata pencarian berubah, nomor halaman perlu dikembalikan ke satu. Misalnya, pengguna sedang membuka halaman keempat, tetapi hasil pencarian baru hanya memiliki satu halaman. Jika nomor halaman lama tetap dipakai, aplikasi dapat menampilkan daftar kosong walaupun data yang dicari tersedia.

Pengujian paginasi perlu dilakukan secara terpisah untuk memastikan tombol perpindahan halaman dan reset pencarian berjalan benar. Hasilnya tidak disimpulkan dari screenshot login dan pendaftaran.

---

## 8. Jawaban Pertanyaan Penjelasan Kode

### 8.1 Dari mana data masukan berasal dan bagaimana proses validasinya?
Masukan aplikasi berasal dari tindakan pengguna pada halaman Flutter. NIM dan password dimasukkan melalui formulir, sedangkan pemilihan kelas dilakukan melalui tombol pada daftar jadwal. Pemeriksaan awal format NIM dan panjang password dilakukan di `mobile/lib/main.dart` menggunakan fungsi `validator`.

Jika pemeriksaan awal terpenuhi, data diteruskan melalui layanan pada `mobile/lib/api.dart`. Backend kemudian melakukan pemeriksaan kembali sebelum memproses permintaan. Validasi di server tetap diperlukan karena pemeriksaan pada tampilan aplikasi saja tidak cukup untuk melindungi data. Aturan seperti kecocokan akun, hak akses, kapasitas kelas, dan pendaftaran ganda harus diputuskan oleh backend.

### 8.2 Bagian mana yang mengubah data dan kapan hasilnya muncul di layar?
Perubahan pendaftaran dikirim melalui `api.daftar()` pada `mobile/lib/api.dart`, sedangkan pembatalan dilakukan melalui `api.batal()`. Kedua fungsi tersebut menghubungi endpoint backend yang sesuai.

Di sisi antarmuka, fungsi `daftar()` dan `batal()` pada `mobile/lib/main.dart` mengatur urutan proses. Setelah permintaan ke server selesai, aplikasi menjalankan `muat()` untuk mengambil data terbaru. Selanjutnya, `setState` memperbarui nilai yang ditampilkan. Jadi, pesan keberhasilan ditampilkan setelah permintaan dan pemuatan ulang data selesai, bukan hanya karena tombol telah ditekan.

### 8.3 Apa perbedaan kegagalan sebelum data tersimpan dan setelah data tersimpan?
Perbedaannya dapat dilihat dari proses pendaftaran kelas.

| Kondisi | Keadaan pada server | Dampak pada aplikasi |
|---|---|---|
| Sebelum penyimpanan | Permintaan ditolak sebelum peserta ditambahkan, misalnya karena kelas penuh atau akun tidak memiliki hak akses. | Aplikasi menerima respons kesalahan dan menampilkan pesan kepada pengguna. |
| Setelah penyimpanan | Data sudah tercatat di database, tetapi respons tidak sampai ke aplikasi akibat koneksi terputus atau timeout. | Aplikasi mungkin menampilkan pesan gagal meskipun pendaftaran sebenarnya sudah tersimpan. |

Pada kondisi kedua, pengguna perlu memeriksa kembali daftar pendaftaran dengan meminta data terbaru dari server sebelum mengirim permintaan ulang. Jika langsung mencoba lagi, backend dapat mengenali pendaftaran tersebut sebagai data duplikat dan menolaknya.

---

## 9. Kendala dan Hal yang Perlu Diverifikasi

Hal-hal berikut perlu diperiksa saat menjalankan praktikum:

1. Backend harus aktif dan dapat diakses melalui port 3000 sebelum Flutter dijalankan.
2. Database perlu dimigrasi dan memiliki akun serta jadwal untuk pengujian.
3. Saat Flutter dijalankan di Chrome, `API_URL` harus mengarah ke `http://localhost:3000/api/v1`.
4. Jika jadwal tidak muncul, periksa alamat API, koneksi backend, dan pesan kesalahan pada terminal atau browser.
5. Pengujian paginasi serta perbandingan data Flutter-Svelte perlu dilengkapi screenshot tersendiri apabila diminta sebagai hasil praktikum.

---

## 10. Kesimpulan

Praktikum ini membahas penggunaan Flutter untuk melihat jadwal dan melakukan pendaftaran melalui layanan backend. Proses tersebut menunjukkan bahwa aplikasi mobile mengirim permintaan ke API, kemudian menerima hasil pemrosesan dari server.

`Future` membantu menangani pengambilan data secara asinkron, sedangkan `setState` digunakan untuk memperbarui antarmuka. Pendaftaran dan pembatalan perlu diikuti pengambilan data terbaru agar informasi pada aplikasi sesuai dengan database.

Paginasi menyajikan daftar jadwal secara bertahap. Nomor halaman perlu dikembalikan ke halaman pertama ketika pencarian berubah agar permintaan tetap sesuai dengan jumlah hasil yang tersedia. Berdasarkan bukti yang dicantumkan, aplikasi menampilkan kondisi pendaftaran berhasil dan menolak login dengan password yang salah. Verifikasi silang Flutter-Svelte serta pengujian paginasi masih perlu dilengkapi dengan bukti khusus.

