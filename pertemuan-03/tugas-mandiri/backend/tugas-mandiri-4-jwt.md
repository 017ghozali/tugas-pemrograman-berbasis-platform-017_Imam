# Tugas Mandiri 4 — Menganalisis Struktur dan Validitas JWT

## Payload Token

```json
{
  "sub": "[isi dari token]",
  "nim": "[isi dari token]",
  "role": "[isi dari token]",
  "iat": [isi dari token],
  "exp": [isi dari token]
}
```

## Jawaban Pertanyaan

**1. Klaim apa yang mengidentifikasi pengguna dalam payload token?**

Klaim `sub` mengidentifikasi pengguna pemilik token. Klaim `nim` juga membantu mengenali pengguna tersebut.

**2. Klaim apa yang digunakan server untuk memeriksa peran pengguna?**

Klaim `role`. Server membaca nilai ini untuk menentukan hak akses pengguna.

**3. Klaim apa yang menunjukkan waktu penerbitan dan waktu kedaluwarsa token? Jelaskan perbedaan fungsinya.**

Klaim `iat` menunjukkan waktu token diterbitkan, sedangkan `exp` menunjukkan waktu token tidak berlaku lagi. `iat` mencatat kapan token dibuat, sedangkan `exp` digunakan server untuk menolak token yang sudah kedaluwarsa. Selisih keduanya adalah masa berlaku token, yaitu [isi: exp dikurangi iat] detik.

**4. Mengapa perubahan payload menyebabkan verifikasi signature gagal?**

Signature dibuat dari header dan payload menggunakan kunci rahasia server. Jika payload diubah, signature lama tidak lagi cocok dengan isi payload yang baru. Server menghitung ulang signature, mendapati hasilnya berbeda, lalu menolak token karena dianggap telah dimanipulasi.

## Hasil Pengujian

| Token yang diuji | Endpoint | Hasil yang diharapkan | Hasil pengujian Anda |
|---|---|---|---|
| Token asli yang masih berlaku | GET /auth/me | 200 | [isi sesuai respons server] |
| Token dengan payload yang diubah tanpa memperbarui tanda tangan | GET /auth/me | 401 | [isi sesuai respons server] |

## Kesimpulan

Payload JWT memuat klaim tentang pengguna (`sub`, `nim`, `role`) dan masa berlaku token (`iat`, `exp`). Perubahan pada payload membuat signature tidak cocok sehingga server menolak token dengan status 401.
