import { test } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { daftarPeserta, ubahJadwal, serializable } from '../src/jadwal-service.js';

const secret = 'test-only-secret-at-least-32-characters';
const users = [
  { id: 1, nim: '2026001', nama: 'Admin', role: 'ADMIN', passwordHash: bcrypt.hashSync('admin123', 4) },
  { id: 2, nim: '2026002', nama: 'Citra', role: 'MAHASISWA', passwordHash: bcrypt.hashSync('mhs123', 4) },
];

test('HTTP: autentikasi, hak akses, validasi dan respons CRUD', async (t) => {
  const db = {
    user: {
      findUnique: async ({ where }) => users.find(u => where.nim ? u.nim === where.nim : u.id === where.id),
      create: async ({ data }) => ({ id: 3, ...data }),
    },
    jadwal: {
      create: async ({ data }) => ({ id: 7, ...data }),
      delete: async () => ({}),
      findUnique: async () => null,
      findMany: async () => [], count: async () => 0,
    },
    $transaction: async values => Promise.all(values),
    $queryRaw: async () => [{ value: 1 }],
  };
  const server = createApp({ db, secret }).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;
  async function request(path, token, method = 'GET', body) {
    return fetch(base + path, { method, headers: {
      'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}),
    }, body: body === undefined ? undefined : JSON.stringify(body) });
  }
  assert.equal((await request('/')).status, 200);
  assert.equal((await request('/health')).status, 200);
  const escalated = await request('/auth/register', '', 'POST', {
    nim: '2026003', nama: 'Baru', password: 'baru123', role: 'ADMIN',
  });
  assert.equal(escalated.status, 400);
  const registered = await request('/auth/register', '', 'POST', {
    nim: '2026003', nama: 'Baru', password: 'baru123',
  });
  assert.equal(registered.status, 201);
  assert.deepEqual((await registered.json()).data, { id: 3, nim: '2026003', nama: 'Baru', role: 'MAHASISWA' });
  assert.equal((await request('/auth/me')).status, 401);
  assert.equal((await request('/auth/me', 'forged')).status, 401);
  const expired = jwt.sign({}, secret, { subject: '2', expiresIn: -1 });
  assert.equal((await request('/auth/me', expired)).status, 401);
  const wrong = await request('/auth/login', '', 'POST', { nim: '2026002', password: 'wrong123' });
  assert.equal(wrong.status, 401);
  const login = await request('/auth/login', '', 'POST', { nim: '2026002', password: 'mhs123' });
  assert.equal(login.status, 200);
  const { token } = await login.json();
  const me = await request('/auth/me', token);
  assert.equal(me.status, 200);
  assert.deepEqual((await me.json()).data, { id: 2, nim: '2026002', nama: 'Citra', role: 'MAHASISWA' });
  const admin = jwt.sign({}, secret, { subject: '1', expiresIn: '1h' });
  assert.equal((await request('/jadwal', token, 'POST', { judul: 'Kelas', kapasitas: 2 })).status, 403);
  assert.equal((await request('/jadwal', admin, 'POST', { judul: 'Kelas', kapasitas: 0 })).status, 400);
  assert.equal((await request('/jadwal', admin, 'POST', { judul: 'Kelas', kapasitas: '2' })).status, 400);
  assert.equal((await request('/jadwal', admin, 'POST', { judul: 'Kelas', kapasitas: 2 })).status, 201);
  assert.equal((await request('/jadwal/7', admin, 'DELETE')).status, 204);
  assert.equal((await request('/jadwal/999')).status, 404);
  assert.equal((await request('/jadwal/nope')).status, 400);
  assert.equal((await request('/jadwal?page=0')).status, 400);
  assert.equal((await request('/tidak-ada')).status, 404);
});

test('transaksi menolak kelas penuh, duplikat, dan penurunan kapasitas', async () => {
  let created = false;
  const tx = {
    jadwal: { findUnique: async () => ({ id: 1, kapasitas: 1 }) },
    peserta: { findUnique: async () => null, count: async () => 1,
      create: async () => { created = true; } },
  };
  const db = { $transaction: async (action, options) => {
    assert.equal(options.isolationLevel, 'Serializable');
    return action(tx);
  } };
  await assert.rejects(daftarPeserta(db, 1, 2), error => error.status === 409 && error.message === 'Kelas penuh');
  assert.equal(created, false);
  tx.peserta.findUnique = async () => ({ id: 1 });
  await assert.rejects(daftarPeserta(db, 1, 2), /Sudah terdaftar/);
  await assert.rejects(ubahJadwal(db, 1, { judul: 'Kelas', kapasitas: 0 }), /Kapasitas di bawah/);
  tx.peserta.findUnique = async () => null;
  tx.peserta.count = async () => 0;
  await daftarPeserta(db, 1, 2);
  assert.equal(created, true);
  tx.jadwal.findUnique = async () => null;
  await assert.rejects(daftarPeserta(db, 999, 2), error => error.status === 404);
});

test('retry hanya untuk P2034 dan dibatasi tiga percobaan', async () => {
  let attempts = 0;
  const db = { $transaction: async () => {
    attempts++; if (attempts < 3) throw Object.assign(new Error('conflict'), { code: 'P2034' });
    return 'ok';
  } };
  assert.equal(await serializable(db, () => {}), 'ok');
  assert.equal(attempts, 3);
  attempts = 0;
  db.$transaction = async () => { attempts++; throw Object.assign(new Error('conflict'), { code: 'P2034' }); };
  await assert.rejects(serializable(db, () => {}), /conflict/);
  assert.equal(attempts, 3);
  attempts = 0;
  db.$transaction = async () => { attempts++; throw new Error('offline'); };
  await assert.rejects(serializable(db, () => {}), /offline/);
  assert.equal(attempts, 1);
});