import assert from 'node:assert/strict';

const base = process.env.API_URL || 'http://localhost:3000/api/v1';
async function call(path, status, token = '', method = 'GET', body) {
  const response = await fetch(base + path, {
    method, signal: AbortSignal.timeout(10000),
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  console.log(`${method} ${path} → ${response.status} (expected ${status})`);
  assert.equal(response.status, status);
  return response.status === 204 ? undefined : response.json();
}

await call('/health', 200);
await call('/auth/me', 401);
await call('/auth/login', 401, '', 'POST', { nim: '2026002', password: 'wrong123' });
const admin = (await call('/auth/login', 200, '', 'POST', { nim: '2026001', password: 'admin123' })).token;
const mhs = (await call('/auth/login', 200, '', 'POST', { nim: '2026002', password: 'mhs123' })).token;
await call('/auth/me', 200, mhs);
await call('/jadwal', 403, mhs, 'POST', { judul: 'Dilarang', kapasitas: 1 });
await call('/jadwal', 400, admin, 'POST', { judul: 'Test', kapasitas: 0 });
let id;
try {
  const created = await call('/jadwal', 201, admin, 'POST', { judul: 'Demo integrasi sementara', kapasitas: 1 });
  id = created.data.id;
  await call(`/jadwal/${id}`, 200);
  await call(`/jadwal/${id}`, 200, admin, 'PUT', { judul: 'Demo diubah', kapasitas: 1 });
  await call(`/jadwal/${id}/peserta`, 201, mhs, 'POST');
  await call(`/jadwal/${id}/peserta`, 409, mhs, 'POST');
  const saya = await call('/peserta/me', 200, mhs);
  assert(saya.data.some(item => item.jadwalId === id));
  await call(`/jadwal/${id}/peserta/me`, 204, mhs, 'DELETE');
} finally {
  if (id) await call(`/jadwal/${id}`, 204, admin, 'DELETE');
}
await call(`/jadwal/${id}`, 404);
console.log('Demo selesai; jadwal sementara dibersihkan. Token tidak dicetak.');