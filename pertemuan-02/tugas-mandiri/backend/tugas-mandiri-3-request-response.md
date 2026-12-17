# Tugas Mandiri 3 — Memahami Request dan Response

## Hasil Pengujian

### GET /get

URL: `https://httpbin.org/get?nama=Imam&kelas=Informatika`

Status: 200 OK

```json
{
  "args": {
    "kelas": "Informatika",
    "nama": "Imam"
  },
  "headers": {
    "Host": "httpbin.org",
    "User-Agent": "PostmanRuntime/..."
  },
  "url": "https://httpbin.org/get?nama=Imam&kelas=Informatika"
}
```

Nilai parameter `nama` dan `kelas` terdapat pada bagian `args`. Nilainya sama dengan data yang dikirim melalui URL, sehingga terbukti bahwa server menerima data tersebut.

![GET /get](img/tugas3-get)

### GET /headers

URL: `https://httpbin.org/headers`

Status: 200 OK

```json
{
  "headers": {
    "Host": "httpbin.org",
    "User-Agent": "PostmanRuntime/..."
  }
}
```

Endpoint ini menampilkan header yang diterima server dari client.

![GET /headers](img/tugas3-headers)

### Alur Request dan Response

```
Request  →  Server  →  Response
```

## Jawaban Pertanyaan

**1. Apa yang dimaksud dengan permintaan (request), dan pihak mana yang mengirimkannya?**

Request adalah pesan permintaan yang dikirim untuk meminta atau mengirim data ke server. Request dikirim oleh client, dalam pengujian ini adalah Postman.

**2. Apa yang dimaksud dengan respons (response), dan pihak mana yang mengirimkannya?**

Response adalah balasan atas request yang diterima, berisi status code dan data. Response dikirim oleh server, dalam pengujian ini adalah httpbin.org.

**3. Apa fungsi query parameter?**

Query parameter berfungsi mengirim data tambahan melalui URL, ditulis setelah tanda `?` dan dipisahkan dengan `&`. Pada pengujian, `nama=Kukuh` dan `kelas=Informatika` dikirim lewat URL, lalu server menampilkannya kembali pada bagian `args`.

**4. Apa fungsi HTTP header?**

HTTP header berfungsi membawa informasi tambahan tentang request atau response. Contohnya header `User-Agent` yang berisi informasi aplikasi pengirim request. Pada pengujian nilainya `PostmanRuntime/...`, yang menunjukkan bahwa request dikirim dari Postman.

**5. Apa perbedaan penempatan data pada query parameter di URL dan pada body permintaan?**

Query parameter ditempatkan di URL, sehingga datanya terlihat pada alamat, dan umumnya dipakai pada request GET untuk data yang singkat. Body ditempatkan di dalam isi request dan tidak terlihat pada URL, serta umumnya dipakai pada POST, PUT, dan PATCH untuk data yang lebih banyak, seperti JSON.
