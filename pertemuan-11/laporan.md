# LAPORAN PRAKTIKUM PERTEMUAN 11
## Fondasi Flutter dan Pemetaan Model Data

**Mata Kuliah:** Pemrograman Berbasis Platform  
**Nama:** Imam Ghozeli  
**NIM:** 2024520017  
**Program Studi:** Informatika  
**Fakultas:** Teknik  
**Universitas:** Universitas Madura

---

## 1. Pendahuluan

### 1.1 Latar Belakang

Aplikasi mobile dapat berfungsi sebagai antarmuka bagi pengguna untuk mengakses informasi yang disediakan oleh server. Pertukaran informasi antara aplikasi dan server umumnya dilakukan melalui API dengan format JSON. Agar data yang diterima dapat digunakan oleh program secara terstruktur, aplikasi perlu mengubah objek JSON menjadi model yang sesuai dengan tipe data pada bahasa pemrograman.

Pada praktikum ini digunakan Flutter dengan bahasa Dart untuk mengambil data jadwal praktikum dari backend. Pembahasan mencakup pembuatan lingkungan Flutter, pembacaan respons API, pemetaan JSON ke objek Dart, serta pengaturan alamat server berdasarkan perangkat yang menjalankan aplikasi.

### 1.2 Tujuan

Setelah menyelesaikan kegiatan ini, mahasiswa diharapkan mampu:

1. Menyiapkan dan menjalankan aplikasi Flutter melalui Chrome.
2. Mengubah data JSON dari API menjadi objek Dart yang memiliki tipe data jelas.
3. Mengatur URL backend berdasarkan lingkungan perangkat.
4. Memahami penyebab dan dampak ketika aplikasi tidak dapat terhubung ke alamat API.

## 2. Landasan Teori

### 2.1 Format JSON dan Model Dart

JSON merupakan format pertukaran data yang umum digunakan dalam komunikasi antara aplikasi dan server. Saat teks JSON diproses menggunakan `jsonDecode`, Dart menghasilkan objek seperti `Map<String, dynamic>` atau `List`. Nilai di dalam objek tersebut perlu dipetakan ke atribut model agar dapat dipakai oleh bagian aplikasi lainnya.

Pemetaan tipe harus mengikuti isi respons. Sebagai contoh, angka yang ditulis tanpa tanda kutip akan dibaca sebagai nilai numerik, sedangkan teks diapit tanda kutip akan menjadi `String`. Penggunaan operator `as` membantu memastikan bahwa nilai yang diterima sesuai dengan tipe yang dibutuhkan oleh model.

### 2.2 Operasi Asinkron

Permintaan ke server tidak selalu selesai dalam waktu yang sama. Dart menggunakan `Future` untuk merepresentasikan hasil operasi yang akan tersedia kemudian. Dengan `async` dan `await`, program dapat menunggu hasil request tanpa menghentikan keseluruhan proses aplikasi. Jika operasi mengalami kegagalan, kesalahan tersebut diteruskan kepada fungsi pemanggil sebagai exception.

### 2.3 Pengaturan URL Backend

Alamat server yang digunakan harus disesuaikan dengan perangkat. Chrome yang berjalan pada komputer yang sama dengan backend dapat menggunakan `localhost`. Emulator Android menggunakan alamat khusus `10.0.2.2` untuk mengakses komputer host. Sementara itu, perangkat Android fisik perlu menggunakan alamat IP lokal komputer selama keduanya berada pada jaringan yang sama.

Pada Flutter, nilai `--dart-define` dapat dibaca melalui `String.fromEnvironment`. Nilai tersebut ditentukan ketika aplikasi dijalankan atau dibangun, bukan dibaca ulang secara dinamis dari pengaturan shell setelah proses build berlangsung.

## 3. Metode Pelaksanaan

### 3.1 Lingkungan Pengujian

**Tabel 1. Konfigurasi lingkungan praktikum**

| Komponen | Versi atau keterangan |
|---|---|
| Sistem operasi | Windows 10.0.22631 (windows-x64) |
| Flutter SDK | 3.47.5, channel stable |
| Dart SDK | 3.13.4 |
| DevTools | 2.60.0 |
| Perangkat terdeteksi | Windows desktop, Chrome web, dan Edge web |
| Terminal | PowerShell melalui Visual Studio Code |

Versi Dart yang digunakan telah memenuhi batas minimal SDK yang tercantum pada `pubspec.yaml`, yaitu Dart 3.4.

### 3.2 Struktur Berkas yang Ditinjau

Praktikum menggunakan kode pada direktori `lampiran-kode-lengkap/mobile`.

**Tabel 2. Berkas dan kegunaannya**

| Lokasi | Kegunaan |
|---|---|
| `mobile/pubspec.yaml` | Mengatur identitas proyek, batas SDK, serta dependensi seperti Flutter dan `http`. |
| `mobile/lib/api.dart` | Menyimpan kelas `ApiException`, model `Jadwal`, dan fungsi komunikasi dengan backend. |
| `mobile/lib/main.dart` | Menyediakan antarmuka aplikasi untuk menampilkan informasi jadwal. |
| `mobile/android/` dan `mobile/web/` | Berisi konfigurasi platform Android dan web yang disiapkan untuk proyek Flutter. |

**Catatan berkas:** Bagian ini perlu diperbarui sesuai perubahan yang benar-benar dilakukan. Berkas yang hanya dibaca atau dijalankan tidak perlu disebut sebagai berkas yang dimodifikasi. Folder platform yang disalin dari hasil `flutter create` juga perlu dibedakan dari kode aplikasi yang sudah tersedia pada lampiran.

### 3.3 Langkah Pelaksanaan

**a. Menyiapkan layanan backend**

Server Vite dihentikan terlebih dahulu apabila masih menggunakan port yang diperlukan. Docker Desktop kemudian dijalankan dan backend diaktifkan pada port `3000`. Ketersediaan API diperiksa dengan membuka alamat:

```text
http://localhost:3000/api/v1/jadwal
```

Respons JSON menjadi tanda bahwa endpoint dapat diakses.

**b. Menyiapkan folder platform Flutter**

Perintah berikut dijalankan melalui PowerShell dari direktori utama repository:

```powershell
cd lampiran-kode-lengkap\mobile
flutter create --platforms=android,web --project-name praktikum_mobile "$env:TEMP\praktikum-mobile-shell"
New-Item -ItemType Directory -Force android, web | Out-Null
Copy-Item "$env:TEMP\praktikum-mobile-shell\android\*" -Destination .\android -Recurse -Force
Copy-Item "$env:TEMP\praktikum-mobile-shell\web\*" -Destination .\web -Recurse -Force
```

Folder sementara digunakan sebagai sumber konfigurasi platform. Penyalinan dibatasi pada folder `android` dan `web` agar kode pada `lib` serta konfigurasi `pubspec.yaml` yang telah tersedia tidak tertimpa.

**c. Mengambil dependensi dan memeriksa proyek**

```bash
flutter pub get
flutter analyze
flutter test
```

Perintah pertama memasang paket yang dibutuhkan. Perintah kedua melakukan pemeriksaan statis pada kode Dart, sedangkan perintah ketiga menjalankan pengujian otomatis yang tersedia.

**d. Menjalankan aplikasi di Chrome**

```bash
flutter run -d chrome --web-port=5173 --dart-define=API_URL=http://localhost:3000/api/v1
```

Aplikasi dijalankan pada Chrome dengan port web `5173`. Nilai `API_URL` diarahkan ke backend yang aktif pada port `3000`. Origin tersebut juga perlu sesuai dengan daftar origin yang diizinkan pada konfigurasi CORS backend.

## 4. Analisis Kode Program

### 4.1 Pemetaan Data melalui `Jadwal.fromJson`

Model `Jadwal` digunakan untuk mengubah satu objek JSON menjadi objek Dart. Bagian penting dari model tersebut adalah:

```dart
class Jadwal {
  final int id;
  final String judul;
  final int kapasitas;
  final int jumlah;

  Jadwal(this.id, this.judul, this.kapasitas, this.jumlah);

  factory Jadwal.fromJson(Map<String, dynamic> json) => Jadwal(
    json['id'] as int,
    json['judul'] as String,
    json['kapasitas'] as int,
    (json['_count']?['peserta'] as int?) ?? 0,
  );
}
```

Constructor menerima empat nilai yang dibutuhkan oleh objek jadwal. Tiga atribut pertama dibaca langsung dari JSON, sedangkan jumlah peserta diambil dari bagian `_count.peserta`. Operator `?? 0` memberikan nilai pengganti apabila informasi jumlah peserta tidak disediakan oleh server. Hal ini berguna untuk respons yang tidak menyertakan data relasi peserta.

### 4.2 Konfigurasi Base URL

Kelas `Api` menyediakan alamat dasar yang digunakan untuk menyusun URL request. Konfigurasi utamanya ditulis sebagai berikut:

```dart
class Api {
  final http.Client client;
  final String baseUrl;
  String token = '';

  Api({
    http.Client? client,
    this.baseUrl = const String.fromEnvironment(
      'API_URL',
      defaultValue: 'http://10.0.2.2:3000/api/v1',
    ),
  }) : client = client ?? http.Client();

  // ...
}
```

Nilai `baseUrl` diambil dari environment saat kompilasi melalui `String.fromEnvironment`. Jika `API_URL` tidak diberikan, aplikasi menggunakan alamat bawaan `10.0.2.2:3000/api/v1`. Alamat bawaan tersebut sesuai untuk emulator Android, bukan untuk Chrome yang berjalan pada komputer host.

### 4.3 Mekanisme `Api.request()`

Fungsi `request()` menjadi bagian yang menangani proses pengiriman permintaan HTTP. Potongan implementasinya adalah:

```dart
Future<dynamic> request(
  String method,
  String path, [
  Map<String, dynamic>? body
]) async {
  final request = http.Request(method, Uri.parse('$baseUrl$path'));
  request.headers['Accept'] = 'application/json';

  if (token.isNotEmpty) {
    request.headers['Authorization'] = 'Bearer $token';
  }

  if (body != null) {
    request.headers['Content-Type'] = 'application/json';
    request.body = jsonEncode(body);
  }

  final response = await (() async {
    final stream = await client.send(request);
    return http.Response.fromStream(stream);
  })().timeout(const Duration(seconds: 10));

  if (response.statusCode == 204) return null;

  final data = jsonDecode(response.body) as Map<String, dynamic>;

  if (response.statusCode >= 400) {
    if (response.statusCode == 401) token = '';
    throw ApiException(
      response.statusCode,
      data['message'] as String? ?? 'Permintaan gagal',
    );
  }

  return data;
}
```

Fungsi tersebut menyusun URL dari `baseUrl` dan path endpoint. Header `Accept` meminta respons JSON. Jika token sudah tersedia, request dilengkapi header Authorization dengan skema Bearer. Data pada body dikodekan menjadi JSON apabila parameter `body` diberikan.

Batas waktu request ditetapkan selama sepuluh detik. Respons `204` langsung menghasilkan `null` karena tidak memiliki body yang perlu dibaca. Untuk status `400` ke atas, fungsi menghasilkan `ApiException`. Jika statusnya `401`, token juga dikosongkan sebelum exception diteruskan.

### 4.4 Pengambilan Daftar Jadwal

Fungsi `jadwal()` mengambil data dari endpoint daftar jadwal:

```dart
Future<List<Jadwal>> jadwal(String query) async {
  final data = await request(
    'GET',
    '/jadwal?limit=100&q=${Uri.encodeQueryComponent(query)}',
  );

  return (data['data'] as List)
      .map((item) => Jadwal.fromJson(item as Map<String, dynamic>))
      .toList();
}
```

Parameter pencarian diubah menggunakan `Uri.encodeQueryComponent` agar karakter khusus tidak merusak URL. Respons pada properti `data` kemudian diproses satu per satu menggunakan `Jadwal.fromJson`. Hasil akhirnya berupa daftar objek `Jadwal`, bukan lagi kumpulan map JSON mentah.

## 5. Hasil Pengamatan dan Pembahasan

### 5.1 Pemeriksaan Dependensi, Analisis, dan Test

Berdasarkan keluaran terminal yang dicatat, `flutter pub get` berhasil menyelesaikan pemasangan dependensi dan menampilkan pesan `Got dependencies!`. Terminal juga memberikan informasi bahwa versi lebih baru untuk paket `material_color_utilities` dan `test_api` tersedia, tetapi tidak sesuai dengan batasan dependensi proyek.

Pemeriksaan `flutter analyze` menghasilkan pesan `No issues found!` dengan waktu proses sekitar 3,3 detik. Selanjutnya, `flutter test` menunjukkan `All tests passed!` dengan tiga pengujian berhasil (`+3`) dan waktu proses sekitar 12 detik.

**Bukti hasil pemeriksaan:**

![Hasil flutter analyze dan flutter test](kegiatan-praktikum/screenshots/4-flutter-analyze-test.png)

### 5.2 Pemeriksaan Respons JSON Endpoint Jadwal

Respons endpoint `http://localhost:3000/api/v1/jadwal` diperiksa untuk mengetahui struktur data yang diterima aplikasi. Berikut dua elemen awal dari respons beserta metadata yang tercatat:

```json
{
  "data": [
    {
      "id": 1025,
      "judul": "Praktikum Git & GitHub",
      "kapasitas": 10,
      "createdAt": "2026-12-06T14:50:19.009Z",
      "_count": {
        "peserta": 0
      }
    },
    {
      "id": 1024,
      "judul": "Praktikum A & B",
      "kapasitas": 10,
      "createdAt": "2026-12-06T14:49:48.343Z",
      "_count": {
        "peserta": 0
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 13
  }
}
```

**Tabel 3. Hubungan atribut JSON dengan model Dart**

| Atribut JSON | Jenis nilai | Atribut model | Tipe pada Dart |
|---|---|---|---|
| `id` | Angka | `id` | `int` |
| `judul` | Teks | `judul` | `String` |
| `kapasitas` | Angka | `kapasitas` | `int` |
| `_count.peserta` | Angka, dapat tidak tersedia | `jumlah` | `int`, nilai awal 0 |

Dari struktur tersebut terlihat bahwa atribut yang diperlukan model tersedia pada objek jadwal. `createdAt` merupakan informasi tambahan yang tidak digunakan oleh model `Jadwal` pada potongan kode ini. Metadata `meta` menyimpan informasi halaman, batas data, dan jumlah keseluruhan data.

Angka JSON yang ditulis tanpa tanda kutip dibaca sebagai nilai numerik oleh `jsonDecode`. Karena itu, `as int` dapat digunakan untuk menegaskan tipe atribut seperti `id` dan `kapasitas`. Jika server mengirim angka sebagai teks, misalnya `"10"`, pemaksaan tipe tersebut akan menimbulkan kesalahan saat program berjalan.

Hasil pengamatan yang dicatat menunjukkan bahwa metadata memiliki `page` 1, `limit` 10, dan `total` 13. Sembilan jadwal memiliki jumlah peserta 0, sedangkan jadwal bernama "Jadwal Uji" memiliki satu peserta. Request yang diperiksa tanpa parameter `limit` menggunakan batas bawaan backend sebanyak 10 data. Sementara itu, fungsi `Api.jadwal()` pada aplikasi menetapkan `limit=100`.

**Bukti respons JSON:**

![Respons JSON endpoint jadwal](kegiatan-praktikum/screenshots/5-1-respons-json.png)

### 5.3 Perangkat yang Tersedia dan Pemilihan URL API

Perintah `flutter devices` digunakan untuk mengetahui perangkat yang dapat dipakai menjalankan aplikasi. Hasil yang dicatat menunjukkan tiga target, yaitu Windows desktop dengan ID `windows`, Chrome web dengan ID `chrome`, dan Edge web dengan ID `edge`.

**Tabel 4. Penyesuaian alamat API**

| Target aplikasi | Alamat backend |
|---|---|
| Chrome pada komputer host | `http://localhost:3000/api/v1` |
| Emulator Android | `http://10.0.2.2:3000/api/v1` |
| Perangkat Android fisik | `http://<IP-LAN-komputer>:3000/api/v1` |

Chrome dipilih sebagai perangkat pengujian. Aplikasi dijalankan menggunakan `flutter run -d chrome` dan terbuka pada `localhost:5173` dengan judul "Jadwal praktikum". Tampilan yang diamati memuat form NIM dan Password, tombol Masuk, kolom pencarian judul, tombol "Cari / muat ulang", serta daftar jadwal.

Beberapa data yang tampak pada layar antara lain "Praktikum Git & GitHub" dengan jumlah 0/10, "Praktikum A & B" 0/10, "Praktikum Docker" 0/10, "Praktikum Prisma" 0/20, dan "Praktikum Express" 0/20. Informasi tersebut sesuai dengan data yang diperiksa pada respons endpoint. Tampilan juga menunjukkan keterangan bahwa daftar memuat maksimal 100 hasil, sesuai parameter pada fungsi `Api.jadwal()`.

Alamat `localhost` dapat digunakan karena Chrome dan backend berada pada komputer yang sama. Pada emulator Android, `localhost` merujuk ke lingkungan emulator itu sendiri. Oleh sebab itu, emulator menggunakan alamat `10.0.2.2` untuk mengakses host komputer.

**Bukti perangkat dan aplikasi:**

![Keluaran flutter devices](kegiatan-praktikum/screenshots/5-2-flutter-devices.png)

![Daftar jadwal pada Chrome](kegiatan-praktikum/screenshots/5-2-daftar-jadwal-chrome.png)

![Terminal saat flutter run](kegiatan-praktikum/screenshots/5-2-flutter-run-terminal.png)

### 5.4 Pengujian dengan URL API yang Tidak Tepat

Untuk mengamati akibat kesalahan konfigurasi alamat backend, aplikasi dihentikan terlebih dahulu dengan menekan `q` pada terminal. Setelah itu, aplikasi dijalankan menggunakan port `3999`, padahal backend berjalan pada port `3000`.

```bash
flutter run -d chrome --web-port=5173 --dart-define=API_URL=http://localhost:3999/api/v1
```

Secara teori, request ke port yang tidak digunakan oleh backend tidak akan memperoleh respons dari layanan API. Akibatnya, daftar jadwal tidak dapat dimuat dan aplikasi akan menerima kegagalan koneksi. Setelah alamat dikembalikan ke `http://localhost:3000/api/v1`, aplikasi seharusnya dapat mengambil data kembali.

**Hasil aktual:** Lengkapi bagian ini dengan pesan yang benar-benar muncul pada aplikasi atau terminal, serta kondisi setelah alamat API diperbaiki. Jangan menambahkan pesan galat yang tidak terlihat pada bukti.

**Bukti pengujian:**

![Kondisi saat port API salah](kegiatan-praktikum/screenshots/5-3-error-port-salah.png)

![Kondisi setelah alamat API dipulihkan](kegiatan-praktikum/screenshots/5-3-setelah-pemulihan.png)

### 5.5 Rekapitulasi Pengujian

| Skenario | Langkah pengujian | Target | Hasil aktual | Bukti |
|---|---|---|---|---|
| Deteksi perangkat | Menjalankan `flutter devices` | Chrome terdaftar sebagai target | Tiga target terdeteksi: Windows, Chrome, dan Edge | ![Perangkat Flutter](kegiatan-praktikum/screenshots/5-2-flutter-devices.png) |
| Menampilkan jadwal | Menjalankan aplikasi Chrome dengan URL API port 3000 | Jadwal dari backend tampil | Aplikasi terbuka di `localhost:5173` dan menampilkan sejumlah data jadwal | ![Daftar jadwal](kegiatan-praktikum/screenshots/5-2-daftar-jadwal-chrome.png) |
| Pemetaan JSON | Memeriksa respons `GET /jadwal` | Field model sesuai tipe data | Respons berisi `id`, `judul`, `kapasitas`, `_count.peserta`, serta metadata dengan `total` 13 | ![Respons JSON](kegiatan-praktikum/screenshots/5-1-respons-json.png) |
| URL tidak sesuai | Menjalankan aplikasi dengan URL port 3999 | Data tidak berhasil dimuat dan terjadi kegagalan koneksi | Lengkapi berdasarkan pengamatan aktual | ![Port salah](kegiatan-praktikum/screenshots/5-3-error-port-salah.png) |

**Catatan:** Kesalahan port merupakan kegagalan koneksi ke layanan, bukan respons HTTP dari backend. Jika tidak ada respons server, tidak ada kode status HTTP yang dapat dicatat. Gunakan pesan aktual dari aplikasi atau terminal sebagai hasil pengujian.

## 6. Jawaban Pertanyaan Penjelasan Kode

### 6.1 Apa sumber input program dan di bagian mana pemeriksaannya dilakukan?

Pada aplikasi ini terdapat beberapa masukan yang berasal dari tempat berbeda. Kata pencarian, NIM, dan password dimasukkan oleh pengguna melalui komponen antarmuka yang berada di `lib/main.dart`. Nilai pencarian diteruskan ke fungsi `jadwal(String query)`, sedangkan data autentikasi digunakan oleh fungsi `login(String nim, String password)` pada lapisan API.

Selain input pengguna, alamat backend diperoleh dari konfigurasi `--dart-define=API_URL=...`. Nilai konfigurasi ini dibaca oleh `String.fromEnvironment('API_URL')` di dalam kelas `Api`.

Pemeriksaan data berlangsung pada beberapa tahap. Kata pencarian diproses menggunakan `Uri.encodeQueryComponent()` sebelum dimasukkan ke URL. Data JSON yang diterima diperiksa tipe nilainya melalui `Jadwal.fromJson`, misalnya `as int` untuk angka dan `as String` untuk teks. Selanjutnya, `Api.request()` memeriksa status HTTP dan meneruskan kesalahan sebagai `ApiException` apabila server mengembalikan status 400 atau lebih tinggi. Validasi bisnis yang lebih lengkap tetap dilakukan oleh backend.

### 6.2 Fungsi apa yang memengaruhi data atau state dan kapan hasilnya ditampilkan?

Pengelolaan komunikasi dan data dilakukan melalui beberapa fungsi di `api.dart`. Fungsi `login()` menyimpan token hasil autentikasi. Fungsi `request()` dapat menghapus token ketika menerima status `401`. Fungsi `daftar(int id)` mengirim permintaan POST untuk membuat pendaftaran, sedangkan `batal(int id)` mengirim permintaan DELETE untuk membatalkan pendaftaran.

Di sisi lain, `jadwal()` dan `pendaftaranSaya()` berfungsi mengambil data dari server, bukan mengubah data utama. Keduanya mengolah respons menjadi objek `Jadwal` agar dapat dipakai oleh tampilan.

Karena request dijalankan secara asynchronous, hasilnya baru dapat digunakan setelah proses `await` selesai. Data yang berhasil diterima kemudian diteruskan ke antarmuka untuk ditampilkan. Jika terjadi kesalahan jaringan atau respons tidak sesuai, exception diteruskan kepada pemanggil agar aplikasi dapat menampilkan informasi kegagalan.

### 6.3 Apa dampak kegagalan request sebelum dan sesudah data tersimpan? Gunakan contoh fungsi tertentu.

Fungsi `daftar(int id)` dapat digunakan untuk menjelaskan dua kemungkinan tersebut karena fungsi ini mengirim permintaan POST ke endpoint pendaftaran jadwal.

**Kegagalan sebelum penyimpanan**

Apabila backend tidak aktif, alamat port keliru, atau server menolak permintaan, proses dapat gagal sebelum data pendaftaran disimpan. Kegagalan koneksi diteruskan dari `client.send()`, sedangkan status HTTP 400 atau lebih tinggi diproses menjadi `ApiException`. Jika request melewati batas sepuluh detik, mekanisme `timeout` juga menghasilkan exception. Dalam kondisi ini, aplikasi perlu menampilkan pesan kegagalan kepada pengguna.

**Kegagalan setelah penyimpanan**

Ada kemungkinan server sudah menyimpan data, tetapi respons tidak berhasil diterima oleh aplikasi, misalnya karena koneksi terputus setelah proses penyimpanan. Dari sisi pengguna, aplikasi dapat menampilkan pesan gagal walaupun data sebenarnya sudah tercatat di server. Oleh karena itu, pengguna atau aplikasi perlu mengambil ulang data pendaftaran melalui `pendaftaranSaya()` untuk memastikan status terakhir sebelum mencoba mengirim pendaftaran kembali.

Dua kondisi tersebut menunjukkan bahwa kegagalan menerima respons tidak selalu berarti server gagal menyimpan data. Pemeriksaan ulang ke server diperlukan untuk mengetahui keadaan data yang sebenarnya.

## 7. Kesimpulan

Praktikum Pertemuan 11 memperkenalkan persiapan aplikasi Flutter serta proses pengubahan respons JSON menjadi model Dart. Model `Jadwal` menggunakan tipe data yang sesuai untuk atribut identitas, judul, kapasitas, dan jumlah peserta. Nilai jumlah peserta diberikan nilai awal nol apabila informasi relasi tidak tersedia.

Pengujian juga memperlihatkan bahwa alamat backend perlu disesuaikan dengan target aplikasi. Chrome menggunakan `localhost`, emulator Android menggunakan `10.0.2.2`, sedangkan perangkat fisik memerlukan IP lokal komputer. Kelas `Api` mengelola request HTTP, header autentikasi, batas waktu, serta penanganan status respons.

Tambahkan kesimpulan hasil pengujian port salah dan pemulihan berdasarkan screenshot serta keluaran terminal yang benar-benar diperoleh. Dengan demikian, laporan tidak hanya menjelaskan rancangan kode, tetapi juga mencatat hasil pelaksanaan praktikum secara sesuai bukti.
