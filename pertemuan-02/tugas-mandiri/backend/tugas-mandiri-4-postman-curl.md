# Tugas Mandiri 4 — Pengujian API dengan Postman dan curl

## A. Pengujian dengan Postman

### GET https://httpbin.org/get

Status: 200 OK

```json
{
  "args": {},
  "headers": {
    "Host": "httpbin.org",
    "User-Agent": "PostmanRuntime/..."
  },
  "url": "https://httpbin.org/get"
}
```

![GET Postman](img/tugas4-get-postman.png)

### POST https://httpbin.org/post

Data yang dikirim:

```json
{
  "nama": "Imam",
  "kelas": "Informatika"
}
```

Status: 200 OK

```json
{
  "args": {},
  "data": "{\"nama\":\"Imam\",\"kelas\":\"Informatika\"}",
  "json": {
    "kelas": "Informatika",
    "nama": "Imam"
  },
  "url": "https://httpbin.org/post"
}
```

![POST Postman](img/tugas4-post-postman.png)

### Perbandingan respons

Bagian `args` menampilkan query parameter yang dikirim melalui URL. Pada kedua pengujian, bagian ini kosong karena tidak ada query parameter yang dikirim. Bagian `json` dan `data` menampilkan data JSON yang dikirim melalui body, yaitu `nama = Kukuh` dan `kelas = Informatika`. Bagian ini hanya terisi pada permintaan POST, karena GET tidak mengirim body.

## B. Pengujian dengan curl

### curl -i https://httpbin.org/get

```
HTTP/2 200
content-type: application/json
content-length: ...

{
  "args": {},
  "headers": {
    "Host": "httpbin.org",
    "User-Agent": "curl/..."
  },
  "url": "https://httpbin.org/get"
}
```

Kode status 200 menunjukkan permintaan berhasil. `Content-Type: application/json` menunjukkan isi respons berformat JSON, dan `Content-Length` menunjukkan ukuran isi respons. Setelah header, tampil isi respons berupa data JSON.

![curl -i](img/tugas4-curl-i.png)

### curl -i https://httpbin.org/status/404

```
HTTP/2 404
content-type: text/html; charset=utf-8
content-length: 0
```

Kode status 404 menunjukkan data tidak ditemukan. `Content-Length: 0` menunjukkan tidak ada isi respons setelah header.

## C. Perbandingan curl -s dan curl -i

![curl -s](img/tugas4-curl-s.png)

Perintah `curl -s` hanya menampilkan isi respons, sedangkan `curl -i` menampilkan status dan header terlebih dahulu sebelum isi respons. Opsi `-s` (silent) berfungsi menyembunyikan progress dan pesan tambahan sehingga keluaran lebih bersih. Opsi `-i` (include) berfungsi menyertakan header respons, seperti kode status dan `Content-Type`, pada keluaran. Opsi `-s` digunakan ketika hanya isi data yang dibutuhkan, sedangkan `-i` digunakan ketika perlu memeriksa kode status dan header.
