import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export function createApp({ db, secret, origin }) {
  if (!secret) throw new Error('JWT_SECRET belum diisi di file .env');

  const app = express();
  app.use(cors({ origin: origin || '*' }));
  app.use(express.json());

  // Pembungkus agar error di handler async masuk ke penangan error di bawah.
  const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

  // Middleware: baca token JWT dari header "Authorization: Bearer <token>".
  function auth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ pesan: 'Token tidak ditemukan' });
    try {
      req.user = jwt.verify(token, secret);
      next();
    } catch {
      res.status(401).json({ pesan: 'Token tidak valid atau kedaluwarsa' });
    }
  }

  // ---------- Umum ----------
  app.get('/', (req, res) => res.json({ pesan: 'API berjalan' }));

  app.get('/health', wrap(async (req, res) => {
    await db.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'terhubung' });
  }));

  // ---------- Login ----------
  app.post('/auth/login', wrap(async (req, res) => {
    const { nim, password } = req.body || {};
    if (!nim || !password) {
      return res.status(400).json({ pesan: 'nim dan password wajib diisi' });
    }
    const user = await db.user.findUnique({ where: { nim: String(nim) } });
    // Pesan sengaja sama agar tidak membocorkan NIM mana yang terdaftar.
    const cocok = user && await bcrypt.compare(String(password), user.passwordHash);
    if (!cocok) return res.status(401).json({ pesan: 'NIM atau password salah' });

    const token = jwt.sign({ id: user.id, nim: user.nim, role: user.role }, secret, { expiresIn: '2h' });
    res.json({ token, user: { id: user.id, nim: user.nim, nama: user.nama, role: user.role } });
  }));

  app.get('/auth/me', auth, wrap(async (req, res) => {
    const user = await db.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, nim: true, nama: true, role: true },
    });
    if (!user) return res.status(404).json({ pesan: 'Akun tidak ditemukan' });
    res.json(user);
  }));

  // ---------- Jadwal ----------
  app.get('/jadwal', wrap(async (req, res) => {
    const daftar = await db.jadwal.findMany({
      orderBy: { id: 'asc' },
      include: { _count: { select: { peserta: true } } },
    });
    res.json(daftar.map(({ _count, ...j }) => ({
      ...j, terisi: _count.peserta, sisa: j.kapasitas - _count.peserta,
    })));
  }));

  app.get('/jadwal/:id', wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ pesan: 'ID tidak valid' });
    const j = await db.jadwal.findUnique({
      where: { id },
      include: { peserta: { include: { user: { select: { nim: true, nama: true } } } } },
    });
    if (!j) return res.status(404).json({ pesan: 'Jadwal tidak ditemukan' });
    res.json({
      id: j.id, judul: j.judul, kapasitas: j.kapasitas,
      terisi: j.peserta.length, sisa: j.kapasitas - j.peserta.length,
      peserta: j.peserta.map(p => p.user),
    });
  }));

  // Admin menambah jadwal baru.
  app.post('/jadwal', auth, wrap(async (req, res) => {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ pesan: 'Hanya admin' });
    const { judul, kapasitas } = req.body || {};
    if (!judul || !Number.isInteger(kapasitas) || kapasitas < 1) {
      return res.status(400).json({ pesan: 'judul wajib diisi dan kapasitas harus bilangan bulat >= 1' });
    }
    const baru = await db.jadwal.create({ data: { judul, kapasitas } });
    res.status(201).json(baru);
  }));

  // ---------- Pendaftaran ----------
  // Cek kapasitas dan simpan dalam satu transaksi Serializable
  // supaya dua pendaftar bersamaan tidak sama-sama lolos di kursi terakhir.
  app.post('/jadwal/:id/daftar', auth, wrap(async (req, res) => {
    const jadwalId = Number(req.params.id);
    if (!Number.isInteger(jadwalId)) return res.status(400).json({ pesan: 'ID tidak valid' });

    const hasil = await db.$transaction(async tx => {
      const jadwal = await tx.jadwal.findUnique({ where: { id: jadwalId } });
      if (!jadwal) return { status: 404, pesan: 'Jadwal tidak ditemukan' };

      const sudah = await tx.peserta.findUnique({
        where: { jadwalId_userId: { jadwalId, userId: req.user.id } },
      });
      if (sudah) return { status: 409, pesan: 'Kamu sudah terdaftar di jadwal ini' };

      const jumlah = await tx.peserta.count({ where: { jadwalId } });
      if (jumlah >= jadwal.kapasitas) return { status: 409, pesan: 'Kapasitas jadwal sudah penuh' };

      const data = await tx.peserta.create({ data: { jadwalId, userId: req.user.id } });
      return { status: 201, data };
    }, { isolationLevel: 'Serializable' });

    if (hasil.status !== 201) return res.status(hasil.status).json({ pesan: hasil.pesan });
    res.status(201).json(hasil.data);
  }));

  app.delete('/jadwal/:id/daftar', auth, wrap(async (req, res) => {
    const jadwalId = Number(req.params.id);
    if (!Number.isInteger(jadwalId)) return res.status(400).json({ pesan: 'ID tidak valid' });
    const { count } = await db.peserta.deleteMany({ where: { jadwalId, userId: req.user.id } });
    if (count === 0) return res.status(404).json({ pesan: 'Kamu belum terdaftar di jadwal ini' });
    res.json({ pesan: 'Pendaftaran dibatalkan' });
  }));

  app.get('/saya/pendaftaran', auth, wrap(async (req, res) => {
    const daftar = await db.peserta.findMany({
      where: { userId: req.user.id },
      include: { jadwal: true },
      orderBy: { jadwalId: 'asc' },
    });
    res.json(daftar.map(p => p.jadwal));
  }));

  // ---------- 404 dan error ----------
  app.use((req, res) => res.status(404).json({ pesan: 'Rute tidak ditemukan' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ pesan: 'Terjadi kesalahan pada server' });
  });

  return app;
}
