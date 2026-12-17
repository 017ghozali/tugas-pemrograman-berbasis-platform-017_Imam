# Tugas Pendahuluan Pertemuan 02

## 1. Perbandingan `/posts/1` dan `/users/1`

`/posts/1` berisi data satu postingan:

```json
{ "userId": 1, "id": 1, "title": "sunt aut facere ...", "body": "quia et suscipit ..." }
```

`/users/1` berisi data satu pengguna:

```json
{
  "id": 1, "name": "Leanne Graham", "username": "Bret", "email": "Sincere@april.biz",
  "address": { "street": "Kulas Light", "city": "Gwenborough", "geo": { "lat": "-37.3159", "lng": "81.1496" } },
  "phone": "1-770-736-8031 x56442", "website": "hildegard.org",
  "company": { "name": "Romaguera-Crona" }
}
```

Perbedaannya:
- `posts` hanya punya 4 field: `id`, `userId`, `title`, `body`. Strukturnya sederhana.
- `users` punya lebih banyak field, dan ada yang berisi objek lagi, yaitu `address` (di dalamnya ada `geo`) dan `company`.
- `id` pada posts adalah penanda post, sedangkan `id` pada users adalah penanda user.
- `userId` hanya ada di posts. Fungsinya menunjukkan siapa penulis post tersebut.
- `title` dan `body` adalah judul dan isi post. `name`, `email`, `phone`, dan seterusnya adalah data diri user.

Jadi posts berisi konten, users berisi identitas pembuatnya.

## 2. Struktur tabel dan relasi

**users**: `id`, `name`, `username`, `email`, `address`, `phone`, `website`, `company`

**posts**: `id`, `userId`, `title`, `body`

```
 users                       posts
+-----------+              +-----------+
| id (PK)   | 1          N | id (PK)   |
| name      |--------------| userId(FK)|
| username  |   menulis    | title     |
| email     |              | body      |
| ...       |              +-----------+
+-----------+
```

Hubungannya one-to-many: satu user bisa punya banyak post, tapi satu post hanya punya satu user. Penghubungnya adalah `posts.userId` yang mengarah ke `users.id`.

## 3. Hubungan URL, method, dan data yang dikembalikan

| URL | Method | Hasil |
|---|---|---|
| `/posts` | GET | Semua post (array, 100 data) |
| `/posts/1` | GET | Satu post dengan id 1 |
| `/posts` | POST | Post baru dibuat, dikembalikan dengan id 101 |
| `/posts/1` | PUT | Post 1 diganti seluruhnya |
| `/posts/1` | PATCH | Sebagian isi post 1 diubah |
| `/posts/1` | DELETE | Post 1 dihapus, hasilnya `{}` |

URL menunjukkan data apa yang diakses. `/posts` artinya semua post, `/posts/1` artinya satu post saja. Method menunjukkan apa yang dilakukan pada data itu (ambil, tambah, ganti, ubah, hapus). Jadi URL yang sama bisa menghasilkan hal berbeda kalau methodnya berbeda. Bentuk datanya juga ikut berbeda: `/posts` menghasilkan array, `/posts/1` menghasilkan satu objek.

## 4. Perbedaan `/posts/1` dan `?userId=1`

- `/posts/1` mengambil **satu post** yang id-nya 1. Hasilnya satu objek. Dipakai kalau kita sudah tahu post mana yang dicari.
- `/posts?userId=1` menyaring post berdasarkan penulisnya. Hasilnya **array** berisi semua post milik user 1 (ada 10 post).

Kalau datanya tidak ada, `/posts/999` mengembalikan `{}` (status 404), sedangkan `/posts?userId=999` mengembalikan array kosong `[]`.

## 5. Perbandingan GET, POST, PUT, PATCH, DELETE

| Method | Status code | Hasil | Perubahan data |
|---|---|---|---|
| GET | 200 OK | Data yang diminta | Tidak ada, hanya membaca |
| POST | 201 Created | Data yang dikirim + id baru (101) | Menambah data baru |
| PUT | 200 OK | Data hasil penggantian | Mengganti seluruh isi data |
| PATCH | 200 OK | Data dengan field yang diubah | Mengubah sebagian field saja |
| DELETE | 200 OK | `{}` | Menghapus data |
