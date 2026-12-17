# Tugas Mandiri 5 — Membandingkan SQL Mentah dan ORM

Operasi yang dipilih: mengambil satu data berdasarkan ID pada tabel `jadwal` dengan kondisi `id = 1`.

## A. SQL Mentah (mysql2)

```js
const [rows] = await db.execute(
  'SELECT * FROM jadwal WHERE id = ?',
  [1]
);
```

## B. ORM (Prisma)

```js
const jadwal = await prisma.jadwal.findUnique({
  where: {
    id: 1
  }
});
```

## Jawaban Pertanyaan

**1. Apa perbedaan cara penulisan operasi database menggunakan SQL secara langsung dan ORM?**

Pada SQL mentah, operasi ditulis sebagai perintah SQL berbentuk teks. Pada ORM, operasi ditulis dengan fungsi dan objek dalam bahasa pemrograman tanpa menulis perintah SQL. Pada contoh di atas, `SELECT * FROM jadwal WHERE id = ?` pada SQL mentah ditulis sebagai `prisma.jadwal.findUnique({ where: { id: 1 } })` pada ORM.

**2. Apa kelebihan SQL mentah?**

SQL mentah memberi kontrol penuh atas query yang dijalankan. Cara ini cocok untuk query yang kompleks dan lebih mudah dioptimalkan sesuai kebutuhan.

**3. Apa kelebihan ORM?**

ORM membuat penulisan lebih singkat dan mudah dibaca karena memakai kode program. Pengembang juga tidak perlu menulis SQL secara manual, dan kode lebih mudah dirawat.

**4. Apa yang dimaksud dengan SQL injection, dan apa dampaknya terhadap data aplikasi?**

SQL injection adalah serangan dengan menyisipkan perintah SQL berbahaya melalui input aplikasi sehingga query berubah dari yang dimaksudkan. Dampaknya, data dapat dicuri, diubah, atau dihapus oleh pihak yang tidak berhak.

**5. Mengapa penggunaan parameter query dapat mengurangi risiko SQL injection?**

Pada parameter query, perintah SQL dan data dikirim secara terpisah. Database memperlakukan nilai input hanya sebagai data, bukan sebagai bagian dari perintah SQL. Pada contoh di atas, nilai `1` dikirim terpisah melalui `[1]` dan tidak digabung ke dalam query, sehingga input berbahaya tidak dapat mengubah isi query.

**6. Bagaimana ORM membantu pengembang mengakses database?**

ORM memetakan tabel database menjadi objek dalam kode program. Pada contoh di atas, tabel `jadwal` diakses sebagai `prisma.jadwal`, dan kondisi `WHERE id = 1` ditulis sebagai `where: { id: 1 }`. Prisma kemudian mengubahnya menjadi query SQL yang sesuai. Dengan cara ini, pengembang dapat mengakses database memakai bahasa pemrograman yang sudah dikuasai dan hasilnya langsung berupa objek yang mudah digunakan.
