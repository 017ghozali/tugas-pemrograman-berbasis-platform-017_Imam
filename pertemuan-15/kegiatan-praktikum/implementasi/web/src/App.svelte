<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ApiError, type User, type Jadwal, type DaftarJadwal, type Pendaftaran } from './lib/api';
  let user = $state<User | null>(null);
  let token = $state('');
  let nim = $state('2026002');
  let password = $state('');
  let daftar = $state<Jadwal[]>([]);
  let milikSaya = $state<Pendaftaran[]>([]);
  let pesan = $state('');
  let busy = $state(false);
  let q = $state('');
  let page = $state(1);
  let total = $state(0);
  let judul = $state('');
  let kapasitas = $state<number | undefined>(20);
  let editId = $state<number | null>(null);
  const limit = 5;

  function logout() { token = ''; user = null; milikSaya = []; editId = null; }
  async function jalankan(action: () => Promise<void>) {
    if (busy) return;
    busy = true; pesan = '';
    try { await action(); }
    catch (error) {
      if (error instanceof ApiError && error.status === 401) logout();
      pesan = error instanceof Error ? error.message : 'Permintaan gagal';
    } finally { busy = false; }
  }
  async function muat() {
    const hasil = await api<DaftarJadwal>(`/jadwal?q=${encodeURIComponent(q)}&page=${page}&limit=${limit}`);
    daftar = hasil.data; total = hasil.meta.total;
    if (token) milikSaya = (await api<{ data: Pendaftaran[] }>('/peserta/me', token)).data;
  }
  async function login(event: SubmitEvent) {
    event.preventDefault();
    await jalankan(async () => {
      const hasil = await api<{ token: string; user: User }>('/auth/login', '', 'POST', { nim, password });
      token = hasil.token;
      user = (await api<{ data: User }>('/auth/me', token)).data;
      password = ''; await muat(); pesan = 'Login berhasil';
    });
  }
  async function simpan(event: SubmitEvent) {
    event.preventDefault();
    await jalankan(async () => {
      await api(editId ? `/jadwal/${editId}` : '/jadwal', token, editId ? 'PUT' : 'POST', { judul, kapasitas });
      judul = ''; kapasitas = 20; editId = null; page = 1;
      await muat(); pesan = 'Jadwal disimpan';
    });
  }
  function edit(item: Jadwal) { editId = item.id; judul = item.judul; kapasitas = item.kapasitas; }
  async function hapus(id: number) {
    if (!confirm('Hapus jadwal beserta seluruh pendaftarannya?')) return;
    await jalankan(async () => { await api(`/jadwal/${id}`, token, 'DELETE'); page = 1; await muat(); pesan = 'Jadwal dihapus'; });
  }
  async function daftarKelas(id: number) {
    await jalankan(async () => { await api(`/jadwal/${id}/peserta`, token, 'POST'); await muat(); pesan = 'Pendaftaran berhasil'; });
  }
  async function batal(id: number) {
    await jalankan(async () => { await api(`/jadwal/${id}/peserta/me`, token, 'DELETE'); await muat(); pesan = 'Pendaftaran dibatalkan'; });
  }
  onMount(() => { void jalankan(muat); });
</script>

<main>
  <header><p>PEMROGRAMAN BERBASIS PLATFORM</p><h1>Jadwal praktikum</h1><p>Satu API untuk web dan mobile.</p></header>
  <p role="status" aria-live="polite">{busy ? 'Memproses…' : pesan}</p>
  {#if user}
    <section aria-label="Akun"><p>{user.nama} · {user.role}</p><button disabled={busy} onclick={logout}>Keluar</button></section>
  {:else}
    <section><h2>Masuk</h2><form onsubmit={login}>
      <label>NIM<input bind:value={nim} required autocomplete="username" /></label>
      <label>Password<input type="password" bind:value={password} required autocomplete="current-password" /></label>
      <button disabled={busy}>Masuk</button>
    </form><p>Akun lokal: 2026002 / mhs123 atau admin 2026001 / admin123.</p></section>
  {/if}
  {#if user?.role === 'ADMIN'}
    <section><h2>{editId ? 'Ubah jadwal' : 'Jadwal baru'}</h2><form onsubmit={simpan}>
      <label>Judul<input bind:value={judul} required minlength="3" maxlength="120" /></label>
      <label>Kapasitas<input type="number" bind:value={kapasitas} required min="1" max="500" /></label>
      <button disabled={busy}>Simpan</button>
      {#if editId}<button type="button" disabled={busy} onclick={() => { editId = null; judul = ''; kapasitas = 20; }}>Batal ubah</button>{/if}
    </form></section>
  {/if}
  <section><h2>Kelas tersedia</h2>
    <form onsubmit={(event) => { event.preventDefault(); page = 1; void jalankan(muat); }}>
      <label>Cari judul<input bind:value={q} maxlength="120" /></label><button disabled={busy}>Cari</button>
    </form>
    {#each daftar as item (item.id)}
      <article><h3>{item.judul}</h3><p>{item._count.peserta} / {item.kapasitas} peserta</p>
        {#if user}<button disabled={busy || item._count.peserta >= item.kapasitas || milikSaya.some(p => p.jadwalId === item.id)} onclick={() => daftarKelas(item.id)}>Daftar</button>{/if}
        {#if user?.role === 'ADMIN'}<button disabled={busy} onclick={() => edit(item)}>Ubah</button><button disabled={busy} onclick={() => hapus(item.id)}>Hapus</button>{/if}
      </article>
    {:else}<p>Belum ada jadwal untuk pencarian ini.</p>{/each}
    <nav aria-label="Halaman jadwal"><button disabled={busy || page <= 1} onclick={() => { page--; void jalankan(muat); }}>Sebelumnya</button><span>Halaman {page} · {total} jadwal</span><button disabled={busy || page * limit >= total} onclick={() => { page++; void jalankan(muat); }}>Berikutnya</button></nav>
  </section>
  {#if user}<section><h2>Pendaftaran saya</h2>{#each milikSaya as item (item.id)}<article><h3>{item.jadwal.judul}</h3><button disabled={busy} onclick={() => batal(item.jadwalId)}>Batalkan pendaftaran</button></article>{:else}<p>Anda belum mendaftar kelas.</p>{/each}</section>{/if}
</main>
