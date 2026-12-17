# Tugas Mandiri 1 — Mengenal HTTP Method dan Endpoint

Layanan yang dipakai: HTTPBin (`BASE=https://httpbin.org`). Pengujian dilakukan dengan Postman.

## Ringkasan Hasil Pengujian

| No | Method | Endpoint | Data yang dikirim | Status | Hasil |
|----|--------|----------|-------------------|--------|-------|
| 1 | GET | /get | Query parameter (`nama`, `kelas`) | 200 OK | Server mengembalikan parameter di bagian `args` |
| 2 | POST | /post | JSON/body | 200 OK | Server mengembalikan data di bagian `data` dan `json` |
| 3 | PUT | /put | JSON/body | 200 OK | Server mengembalikan data di bagian `data` dan `json` |
| 4 | PATCH | /patch | JSON/body | 200 OK | Server mengembalikan data di bagian `data` dan `json` |
| 5 | DELETE | /delete | - | 200 OK | Server mengembalikan info request, `json` bernilai `null` |

---

## 1. GET /get

- **Method:** GET
- **URL lengkap:** `https://httpbin.org/get?nama=Budi&kelas=A`
- **Tujuan endpoint:** menguji request GET, yaitu mengambil data tanpa mengubah apa pun di server.
- **Data yang dikirim:** query parameter `nama=Budi` dan `kelas=A`.
- **Status:** 200 OK
- **Response body:**

```json
{
  "args": {
    "kelas": "A",
    "nama": "Budi"
  },
  "headers": {
    "Host": "httpbin.org",
    "User-Agent": "PostmanRuntime/..."
  },
  "origin": "xxx.xxx.xxx.xxx",
  "url": "https://httpbin.org/get?nama=Budi&kelas=A"
}
```

- **Penjelasan:** parameter yang saya kirim lewat URL muncul lagi di `args`. Server juga menampilkan `headers` (info dari Postman), `origin` (alamat IP pengirim), dan `url` (alamat lengkap yang diminta).

![GET /get](img/get.png)

---

## 2. POST /post

- **Method:** POST
- **URL lengkap:** `https://httpbin.org/post`
- **Tujuan endpoint:** menguji request POST, yaitu mengirim data ke server (biasanya untuk membuat data baru).
- **Data yang dikirim** (body JSON):

```json
{
  "nama": "Budi",
  "kelas": "A",
  "nim": "12345"
}
```

- **Status:** 200 OK
- **Response body:**

```json
{
  "args": {},
  "data": "{\"nama\":\"Budi\",\"kelas\":\"A\",\"nim\":\"12345\"}",
  "files": {},
  "form": {},
  "headers": {
    "Content-Type": "application/json",
    "Content-Length": "47",
    "Host": "httpbin.org"
  },
  "json": {
    "kelas": "A",
    "nama": "Budi",
    "nim": "12345"
  },
  "origin": "xxx.xxx.xxx.xxx",
  "url": "https://httpbin.org/post"
}
```

- **Penjelasan:** `args` kosong karena data tidak dikirim lewat URL. Isi body muncul di `data` (dalam bentuk teks) dan di `json` (sudah dibaca sebagai objek). Header `Content-Type: application/json` menunjukkan bahwa data yang dikirim berformat JSON.

![POST /post](img/post.png)

---

## 3. PUT /put

- **Method:** PUT
- **URL lengkap:** `https://httpbin.org/put`
- **Tujuan endpoint:** menguji request PUT, yaitu mengganti data secara keseluruhan.
- **Data yang dikirim** (body JSON):

```json
{
  "nama": "Budi Santoso",
  "kelas": "B",
  "nim": "12345"
}
```

- **Status:** 200 OK
- **Response body:** bentuknya sama seperti POST, yaitu `data` berisi teks JSON yang dikirim, `json` berisi objeknya, dan `url` bernilai `https://httpbin.org/put`.
- **Penjelasan:** server menampilkan kembali data yang saya kirim. PUT dipakai untuk mengganti seluruh data, jadi semua field dikirim lengkap.

![PUT /put](img/put.png)

---

## 4. PATCH /patch

- **Method:** PATCH
- **URL lengkap:** `https://httpbin.org/patch`
- **Tujuan endpoint:** menguji request PATCH, yaitu mengubah sebagian data saja.
- **Data yang dikirim** (body JSON):

```json
{
  "kelas": "C"
}
```

- **Status:** 200 OK
- **Response body:** bentuknya sama seperti POST dan PUT, tetapi `json` hanya berisi `{"kelas": "C"}` dan `url` bernilai `https://httpbin.org/patch`.
- **Penjelasan:** hanya field `kelas` yang dikirim. Ini beda dengan PUT yang mengirim semua field.

![PATCH /patch](img/patch.png)

---

## 5. DELETE /delete

- **Method:** DELETE
- **URL lengkap:** `https://httpbin.org/delete`
- **Tujuan endpoint:** menguji request DELETE, yaitu menghapus data.
- **Data yang dikirim:** tidak ada.
- **Status:** 200 OK
- **Response body:**

```json
{
  "args": {},
  "data": "",
  "files": {},
  "form": {},
  "headers": {
    "Host": "httpbin.org"
  },
  "json": null,
  "origin": "xxx.xxx.xxx.xxx",
  "url": "https://httpbin.org/delete"
}
```

- **Penjelasan:** karena tidak ada data yang dikirim, `data` kosong dan `json` bernilai `null`. HTTPBin hanya menampilkan info request dan tidak benar-benar menghapus apa pun.

![DELETE /delete](img/delete.png)

---

## Kesimpulan

- Method menentukan jenis aksi (ambil, tambah, ganti, ubah, hapus), sedangkan endpoint menentukan alamat tujuannya.
- GET mengirim data lewat URL (`args`), sedangkan POST, PUT, dan PATCH mengirim data lewat body (`data` dan `json`).
- HTTPBin selalu membalas dengan status 200 dan menampilkan kembali isi request, sehingga cocok untuk belajar membaca request dan response.
