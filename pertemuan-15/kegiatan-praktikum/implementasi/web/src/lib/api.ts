export type User = { id: number; nim: string; nama: string; role: 'ADMIN' | 'MAHASISWA' };
export type Jadwal = { id: number; judul: string; kapasitas: number; _count: { peserta: number } };
export type Pendaftaran = { id: number; jadwalId: number; jadwal: Jadwal };
export type DaftarJadwal = { data: Jadwal[]; meta: { page: number; limit: number; total: number } };
const base = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

// Token hanya hidup di memori. Refresh halaman mengharuskan login kembali.
export async function api<T>(path: string, token = '', method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`${base}${path}`, {
    method, signal: AbortSignal.timeout(10000),
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json();
  if (!response.ok) throw new ApiError(response.status, data.message || 'Permintaan gagal');
  return data as T;
}
