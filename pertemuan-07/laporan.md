# LAPORAN PRAKTIKUM PERTEMUAN 07

## Penerapan dan Pengujian Autentikasi, Otorisasi, Transaksi, serta Koneksi Database

**Nama:** Imam Ghozeli  
**NIM:** 2024520017  
**Mata Kuliah:** Praktikum Pemrograman Berbasis Platform  
**Lingkungan:** Windows, PowerShell, Visual Studio Code, Node.js, Prisma, MySQL melalui Docker Desktop  
**Repository kerja:** `tugas-pemrograman-berbasis-platform-018-Kukuh`  
**Folder implementasi yang diuji:** `lampiran-kode-lengkap/backend`

> **Keterangan hasil pengujian:** Berdasarkan bukti praktikum yang tersedia, pengujian otomatis terakhir memperoleh 5 test berhasil, 0 gagal, dan 0 dilewati ketika dijalankan menggunakan `RUN_DB_TESTS=1`. Pada percobaan awal, pengujian MySQL belum berhasil karena layanan pada `localhost:3307` belum aktif. Setelah container Docker dijalankan, pengujian dilakukan kembali dan seluruh test berhasil. Percobaan mengubah sementara pemeriksaan role ADMIN belum memiliki bukti berupa screenshot atau log, sehingga statusnya tetap dicatat belum terverifikasi. Bukti commit juga belum tersedia.

---

## 1. Tujuan Praktikum

Praktikum ini dilakukan untuk:

1. Memeriksa proses login menggunakan JWT serta penerapan hak akses berdasarkan role pengguna.
2. Menguji apakah akun mahasiswa dibatasi ketika mencoba menjalankan fitur khusus ADMIN.
3. Memastikan pendaftaran akun umum tidak dapat digunakan untuk membuat akun dengan role `ADMIN`.
4. Menguji proses pendaftaran peserta, penanganan konflik transaksi, dan komunikasi aplikasi dengan MySQL.
5. Mencatat hasil pengujian sesuai bukti yang tersedia tanpa menampilkan token autentikasi secara lengkap.

## 2. File yang Ditinjau

| File | Peran dalam praktikum | Keterangan |
|---|---|---|
| `lampiran-kode-lengkap/backend/src/auth.js` | Menyediakan middleware `requireAuth` dan `requireRole` | Implementasi autentikasi dan pemeriksaan role ditinjau melalui source serta screenshot. |
| `lampiran-kode-lengkap/backend/test/api.test.js` | Menguji HTTP, login, status 401/403, dan register dengan role ADMIN | Pengujian register yang mengirim role `ADMIN` terlihat pada source dan termasuk rangkaian test yang berhasil. |
| `lampiran-kode-lengkap/backend/src/jadwal-service.js` | Mengatur transaksi pendaftaran, perubahan jadwal, dan percobaan ulang | Aturan bisnis dan mekanisme retry diuji. |
| `lampiran-kode-lengkap/backend/test/mysql.test.js` | Menguji konkurensi dan penyimpanan pada MySQL | Dijalankan dengan `RUN_DB_TESTS=1` dan berhasil pada percobaan terakhir. |
| `lampiran-kode-lengkap/backend/compose.yaml` | Menyimpan konfigurasi container | Docker Desktop dipakai untuk menjalankan container. Isi konfigurasi tidak terlihat pada screenshot yang tersedia. |

Bukti susunan backend dan middleware:

![Kode middleware autentikasi dan pembatasan role](kegiatan-praktikum/screenshots/01-autentikasi-jwt-requireAuth.png)

## 3. Penerapan dan Pengujian Fitur

### 3.1 Pemeriksaan autentikasi menggunakan JWT

Implementasi autentikasi berada pada `backend/src/auth.js`, tepatnya fungsi `requireAuth(db, secret)`. Middleware ini memeriksa header `Authorization` yang harus menggunakan format Bearer. Token kemudian diverifikasi memakai `jwt.verify()` dengan algoritma `HS256`.

Setelah token dinyatakan valid, middleware membaca identitas pengguna dari `payload.sub`. ID tersebut digunakan untuk mencari data akun di database. Jika akun ditemukan, informasi publik pengguna dimasukkan ke `req.user` melalui `publicUser(user)`. Dengan cara ini, role yang digunakan aplikasi berasal dari data terbaru di database, bukan hanya dari klaim role yang terdapat di token.

Bagian kode yang menjadi perhatian:

```javascript
export function requireAuth(db, secret) {
  return asyncRoute(async (req, res, next) => {
    const match = /^Bearer (\S+)$/.exec(req.headers.authorization || '');
    if (!match) throw new HttpError(401, 'Silakan login');

    let payload;
    try {
      payload = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
    } catch {
      throw new HttpError(401, 'Token tidak valid atau kedaluwarsa');
    }

    const id = Number(payload.sub);
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new HttpError(401, 'Token tidak valid');
    }

    const user = await db.user.findUnique({ where: { id } });
    if (!user) throw new HttpError(401, 'Akun tidak ditemukan');
    req.user = publicUser(user);
    next();
  });
}
```

Pemeriksaan ini diperlukan agar token yang tidak sah, sudah kedaluwarsa, atau merujuk pada akun yang tidak tersedia tidak dapat digunakan untuk mengakses sistem. Pengambilan ulang data akun juga membuat pemeriksaan role mengikuti kondisi database terkini.

### 3.2 Pemeriksaan hak akses berdasarkan role

Fungsi `requireRole(role)` juga terdapat di `backend/src/auth.js`. Tugasnya memastikan role pengguna yang sudah melewati autentikasi sesuai dengan role yang dipersyaratkan oleh suatu endpoint.

```javascript
export function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return next(new HttpError(403, 'Akses ditolak'));
    }
    next();
  };
}
```

Apabila role pengguna berbeda dari ketentuan endpoint, middleware mengirimkan error dengan kode HTTP 403. Sebaliknya, pengguna yang memiliki role sesuai dapat melanjutkan proses melalui `next()`.

### 3.3 Pengujian pendaftaran akun dengan role ADMIN

Pengujian ini berada di `backend/test/api.test.js`. Skenario pertama mengirim data register yang menyertakan `role: 'ADMIN'`. Server diharapkan menolak permintaan tersebut dengan status 400. Skenario berikutnya melakukan register tanpa mengirim properti role. Hasil yang diharapkan adalah status 201 dan role akun baru ditetapkan sebagai `MAHASISWA`.

```javascript
const escalated = await request('/auth/register', '', 'POST', {
  nim: '2026003', nama: 'Baru', password: 'baru123', role: 'ADMIN',
});
assert.equal(escalated.status, 400);

const registered = await request('/auth/register', '', 'POST', {
  nim: '2026003', nama: 'Baru', password: 'baru123',
});
assert.equal(registered.status, 201);
assert.deepEqual((await registered.json()).data, {
  id: 3, nim: '2026003', nama: 'Baru', role: 'MAHASISWA'
});
```

Pengaturan tersebut mencegah pengguna umum menaikkan hak aksesnya sendiri melalui form pendaftaran. Pembuatan akun ADMIN dilakukan melalui proses internal atau seed, bukan dari endpoint register yang dapat digunakan publik.

Bukti source test register ADMIN, login, dan pemeriksaan 401/403:

![Test register role ADMIN, login, 401 dan 403](kegiatan-praktikum/screenshots/02-test-register-admin-login-401-403.png)

### 3.4 Percobaan mengubah pemeriksaan role ADMIN

Dalam instruksi latihan, pemeriksaan role ADMIN diminta diubah sementara agar seluruh request dapat melewati guard. Setelah itu, test yang memastikan mahasiswa tidak boleh membuat jadwal seharusnya gagal. Sesudah percobaan, kode guard wajib dikembalikan seperti semula.

**Status:** percobaan ini belum dapat dipastikan terlaksana karena tidak ditemukan screenshot atau catatan log yang menunjukkan perubahan sementara dan hasil test-nya. Bukti source yang tersedia justru menampilkan pemeriksaan role normal, yaitu kondisi `req.user.role !== role` yang menghasilkan status 403.

Untuk melengkapi bagian ini, percobaan dapat dilakukan dengan langkah berikut:

1. Periksa kondisi repository melalui `git status` dan catat keadaan awal.
2. Ubah sementara `requireRole` sehingga request langsung diteruskan dengan `next()` tanpa membandingkan role.
3. Jalankan test HTTP. Perhatikan bahwa test mahasiswa yang semestinya memperoleh 403 akan gagal karena pembatasan akses sedang dinonaktifkan.
4. Pulihkan kembali implementasi `requireRole` ke bentuk semula.
5. Jalankan semua test sekali lagi untuk memastikan pembatasan role sudah aktif dan seluruh test kembali lulus.

Perubahan sementara tersebut tidak boleh ikut di-commit.

## 4. Menjalankan Pengujian

Seluruh perintah berikut dijalankan melalui terminal PowerShell di Visual Studio Code, dari direktori backend.

Untuk menjalankan test umum:

```powershell
npm test
```

Untuk menyertakan pengujian yang terhubung ke MySQL:

```powershell
$env:RUN_DB_TESTS="1"
npm test
```

Bukti lingkungan yang tersedia menunjukkan penggunaan Windows PowerShell, direktori `lampiran-kode-lengkap/backend`, Docker Desktop, serta variabel `RUN_DB_TESTS=1`. Informasi versi Node.js, npm, MySQL, dan Prisma tidak terlihat pada bukti, sehingga tidak dicantumkan.

### 4.1 Kendala koneksi database

Pada pelaksanaan pertama, test MySQL tidak dapat terhubung ke database. Pesan yang muncul adalah `Can't reach database server at 'localhost:3307'`. Pada saat itu, Docker Desktop belum menampilkan container yang berjalan. Setelah container project dinyalakan melalui Docker Desktop, perintah pengujian dijalankan ulang.

![Percobaan awal MySQL gagal karena server localhost 3307 tidak terjangkau](kegiatan-praktikum/screenshots/03-mysql-gagal-sebelum-docker.png)

![Container Docker project sudah berjalan](kegiatan-praktikum/screenshots/04-docker-container-berjalan.png)

## 5. Rekap Hasil Pengujian

| No. | Skenario | Hasil yang diharapkan | Hasil berdasarkan pengujian | Bukti |
|---:|---|---|---|---|
| 1 | Login memakai password benar (`mhs123`) | HTTP 200 dan token diterima | Assertion status 200 berhasil | Screenshot 02 dan 05 |
| 2 | Login memakai password salah (`wrong123`) | HTTP 401 | Assertion 401 berhasil | Screenshot 02 |
| 3 | Membuka `/auth/me` tanpa token, dengan token palsu, atau token kedaluwarsa | HTTP 401 | Assertion 401 berhasil | Screenshot 02 |
| 4 | Mahasiswa mengirim POST ke `/jadwal` | HTTP 403 | Assertion 403 berhasil | Screenshot 02 |
| 5 | Register menyertakan `role: ADMIN` | HTTP 400 | Assertion 400 berhasil | Screenshot 02 dan hasil test akhir |
| 6 | Register tanpa mengirim role | HTTP 201 dengan role bawaan `MAHASISWA` | Assertion status 201 dan data role berhasil | Source test pada screenshot 02; termasuk test HTTP yang lulus |
| 7 | Pendaftaran saat kelas penuh/duplikat atau kapasitas diturunkan secara tidak valid | Proses ditolak dan data tidak ditambahkan | Test aturan transaksi berhasil | Log akhir screenshot 05 |
| 8 | Terjadi konflik transaksi berkode P2034 | Sistem mencoba ulang paling banyak tiga kali | Test retry berhasil | Log akhir screenshot 05 |
| 9 | Dua pengguna memperebutkan satu kursi pada MySQL | Hanya satu pendaftaran berhasil; jumlah data satu; relasi cascade diperiksa | Test MySQL berhasil pada eksekusi terakhir | Screenshot 05 |
| 10 | Guard ADMIN dibuat longgar untuk sementara | Test mahasiswa membuat jadwal harus gagal, kemudian guard dipulihkan | Belum ada bukti percobaan | Belum tersedia |

### 5.1 Hasil akhir test otomatis

Ringkasan yang terlihat pada terminal setelah container Docker aktif:

```text
 tests 5
 pass 5
 fail 0
 cancelled 0
 skipped 0
 todo 0
```

![Output pengujian akhir: 5 pass, 0 fail, 0 skipped](kegiatan-praktikum/screenshots/05-hasil-test-akhir-5-pass.png)

Hasil tersebut berasal dari pelaksanaan test terakhir dengan `RUN_DB_TESTS=1`. Dengan demikian, pengujian yang melibatkan MySQL telah berhasil setelah layanan database tersedia. Kendala koneksi pada percobaan pertama tetap dicatat agar laporan sesuai dengan proses yang benar-benar terjadi.

## 6. Dokumentasi Output dan Rencana Commit

Hasil test terakhir disimpan dalam bentuk screenshot terminal pada bagian 5.1. Kondisi lingkungan yang dapat dikenali dari bukti adalah Windows PowerShell, folder backend `lampiran-kode-lengkap/backend`, Docker Desktop dalam keadaan aktif, dan variabel `RUN_DB_TESTS=1`. Token autentikasi secara lengkap tidak dimasukkan ke laporan.

**Status commit: belum ada bukti commit.** Setelah percobaan guard sementara diselesaikan, implementasi guard dikembalikan, dan test kembali berhasil, perintah berikut dapat dijalankan dari root repository:

```powershell
git status
git add backend/src/auth.js backend/test/api.test.js
# Sesuaikan path jika repository kelompok memiliki struktur berbeda.
git commit -m "test: verify role guard and reject admin registration"
```

Hindari memasukkan `.env`, token, maupun file rahasia ke dalam commit. Periksa hasil `git status` sebelum dan sesudah proses commit. Jika perubahan harus disimpan pada repository proyek kelompok, lakukan commit di repository tersebut sesuai ketentuan praktikum. Laporan ini disimpan pada repository tugas individu di `pertemuan-07/laporan.md`.

## 7. Jawaban Pertanyaan Penjelasan Kode

### 7.1 Dari mana data masukan fitur diperoleh dan di bagian mana validasinya dilakukan?

Pada proses autentikasi, data dikirim oleh pengguna melalui request HTTP. Informasi login dan register ditempatkan pada body berformat JSON, sedangkan token akses disertakan melalui header `Authorization` dengan pola `Bearer <token>`.

Pemeriksaan token dilakukan oleh middleware `requireAuth` di `backend/src/auth.js`. Middleware tersebut memeriksa format header, memvalidasi JWT, kemudian mencari akun berdasarkan ID pada database. Setelah itu, `requireRole` pada file yang sama bertugas membatasi akses berdasarkan role akun.

Khusus proses register, data dari body request diperiksa oleh handler pendaftaran pada `backend/src/app.js`. Bukti pengujian di `backend/test/api.test.js` menunjukkan bahwa permintaan yang menyertakan `role: 'ADMIN'` ditolak dengan kode 400. Jika properti role tidak dikirim, pendaftaran berhasil dengan status 201 dan akun memperoleh role `MAHASISWA`.

### 7.2 Bagian kode apa yang melakukan perubahan data, dan kapan hasilnya dikirim kepada pengguna?

Dalam proses mengikuti jadwal, perubahan data dilakukan oleh fungsi service `daftarPeserta(db, jadwalId, userId)`. Fungsi ini menjalankan operasi database di dalam transaksi. Sebelum data peserta dibuat, aturan bisnis diperiksa terlebih dahulu. Misalnya, pendaftaran tidak diteruskan jika jadwal tidak tersedia, kelas sudah penuh, atau pengguna telah terdaftar.

Jika seluruh pemeriksaan terpenuhi, data peserta dibuat melalui transaksi. Setelah fungsi service memberikan hasil kepada handler endpoint, handler mengirimkan respons HTTP kepada pengguna melalui `res`.

Pada proses register, akun dibuat melalui operasi database setelah input dinyatakan valid. Respons keberhasilan dikirim sesudah proses pembuatan akun selesai. Source yang tersedia memperlihatkan pemanggilan dan hasil test register, tetapi tidak memuat keseluruhan kode handler. Oleh sebab itu, uraian ini tidak menambahkan rincian urutan perintah handler yang tidak tampak pada sumber.

### 7.3 Apa akibatnya jika request gagal sebelum data tersimpan dan jika kegagalan terjadi setelah penyimpanan? Jelaskan dengan satu fungsi.

Contoh yang digunakan adalah fungsi `daftarPeserta` pada `backend/src/jadwal-service.js`.

- **Kegagalan sebelum penyimpanan atau commit:** proses dapat dihentikan ketika pemeriksaan menemukan jadwal tidak ada, pengguna sudah terdaftar, atau kapasitas kelas telah habis. Dalam keadaan tersebut, operasi pembuatan peserta tidak berhasil dilakukan. Karena proses menggunakan transaksi, perubahan yang belum di-commit tidak menjadi data pendaftaran permanen. Salah satu test aturan bisnis memeriksa kondisi kelas penuh dengan memastikan nilai `created` tetap `false`.
- **Kegagalan setelah commit tetapi sebelum respons diterima pengguna:** database mungkin sudah menyimpan pendaftaran, tetapi koneksi terputus atau pengiriman respons mengalami gangguan. Akibatnya, pengguna dapat mengira proses gagal meskipun data sudah tersimpan. Jika request dikirim ulang, pemeriksaan duplikasi pada `daftarPeserta` semestinya mencegah pendaftaran kedua dan menolak pengguna yang sudah terdaftar. Hal ini menunjukkan pentingnya transaksi serta pemeriksaan data ganda.

Perlu diperhatikan bahwa sumber yang tersedia memperlihatkan test dan perilaku `daftarPeserta`, tetapi tidak menampilkan seluruh isi fungsi maupun handler HTTP pendaftaran. Penjelasan mengenai kegagalan setelah commit merupakan konsekuensi umum dari proses penyimpanan database yang terpisah dari pengiriman respons HTTP, bukan bukti bahwa simulasi gangguan jaringan tersebut sudah dilakukan.

## 8. Kesimpulan

Pengujian terakhir menunjukkan bahwa rangkaian pemeriksaan autentikasi dan hak akses, validasi pendaftaran akun, aturan transaksi, mekanisme retry untuk konflik P2034, serta integrasi MySQL berhasil dijalankan. Hasil akhirnya adalah 5 test lulus, tanpa test gagal maupun dilewati. Sebelum memperoleh hasil tersebut, koneksi database sempat bermasalah karena container Docker belum aktif dan server `localhost:3307` belum dapat dijangkau. Setelah container dinyalakan, test diulang dan berjalan dengan hasil berhasil.

Masih ada dua hal yang perlu diselesaikan agar dokumentasi praktikum lebih lengkap, yaitu melampirkan bukti percobaan ketika guard ADMIN dilonggarkan sementara lalu dikembalikan, serta menambahkan bukti commit repository. Implementasi guard pada screenshot akhir tetap menunjukkan pemeriksaan role yang normal, sehingga pembatasan akses tidak dibiarkan terbuka.
