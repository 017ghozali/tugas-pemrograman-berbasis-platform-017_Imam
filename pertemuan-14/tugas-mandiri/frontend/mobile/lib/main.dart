import 'package:flutter/material.dart';
import 'api.dart';

void main() => runApp(const MaterialApp(home: PraktikumPage()));

class PraktikumPage extends StatefulWidget {
  const PraktikumPage({super.key});
  @override
  State<PraktikumPage> createState() => _PraktikumPageState();
}

class _PraktikumPageState extends State<PraktikumPage> {
  final api = Api();
  final nim = TextEditingController(text: '2026002');
  final password = TextEditingController();
  final cari = TextEditingController();
  final form = GlobalKey<FormState>();
  late Future<List<Jadwal>> future;
  List<Jadwal> milikSaya = [];
  String nama = '';
  String pesan = '';
  bool busy = false;

  @override
  void initState() {
    super.initState();
    future = api.jadwal(''); // Future dibuat sekali, bukan pada setiap build.
  }
  @override
  void dispose() {
    nim.dispose(); password.dispose(); cari.dispose(); api.close();
    super.dispose();
  }
  Future<void> jalankan(Future<void> Function() action) async {
    if (busy) return;
    setState(() { busy = true; pesan = ''; });
    try { await action(); }
    catch (error) {
      if (!mounted) return;
      setState(() {
        pesan = error.toString();
        if (error is ApiException && error.status == 401) { nama = ''; milikSaya = []; }
      });
    } finally {
      if (mounted) setState(() { busy = false; });
    }
  }
  Future<void> muat() async {
    final hasil = await api.pendaftaranSaya();
    if (!mounted) return;
    setState(() { milikSaya = hasil; future = api.jadwal(cari.text); });
  }
  Future<void> login() async {
    if (!form.currentState!.validate()) return;
    await jalankan(() async {
      final hasil = await api.login(nim.text.trim(), password.text);
      if (!mounted) return;
      setState(() { nama = hasil; password.clear(); pesan = 'Login berhasil'; });
      await muat();
    });
  }
  Future<void> daftar(int id) => jalankan(() async {
    await api.daftar(id); await muat();
    if (mounted) setState(() { pesan = 'Pendaftaran berhasil'; });
  });
  Future<void> batal(int id) => jalankan(() async {
    await api.batal(id); await muat();
    if (mounted) setState(() { pesan = 'Pendaftaran dibatalkan'; });
  });

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Jadwal praktikum')),
    body: ListView(padding: const EdgeInsets.all(16), children: [
      if (busy) const LinearProgressIndicator(),
      Text(pesan, semanticsLabel: pesan),
      if (nama.isEmpty) Form(key: form, child: Column(children: [
        TextFormField(controller: nim, decoration: const InputDecoration(labelText: 'NIM'),
          validator: (value) => RegExp(r'^\d{7,20}$').hasMatch(value ?? '') ? null : 'NIM 7–20 digit'),
        TextFormField(controller: password, obscureText: true,
          decoration: const InputDecoration(labelText: 'Password'),
          validator: (value) => (value?.length ?? 0) >= 6 ? null : 'Minimal 6 karakter'),
        FilledButton(onPressed: busy ? null : login, child: const Text('Masuk')),
      ])) else Column(children: [
        Text('Selamat datang, $nama'),
        TextButton(onPressed: busy ? null : () => setState(() {
          api.token = ''; nama = ''; milikSaya = [];
        }), child: const Text('Keluar')),
        const Text('Pendaftaran saya'),
        for (final item in milikSaya) ListTile(title: Text(item.judul),
          trailing: TextButton(onPressed: busy ? null : () => batal(item.id), child: const Text('Batal'))),
      ]),
      TextField(controller: cari, decoration: const InputDecoration(labelText: 'Cari judul')),
      FilledButton(onPressed: busy ? null : () => setState(() { future = api.jadwal(cari.text); }), child: const Text('Cari / muat ulang')),
      const Text('Daftar menampilkan maksimal 100 hasil. Gunakan pencarian untuk mempersempit.'),
      FutureBuilder<List<Jadwal>>(future: future, builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) return const Center(child: CircularProgressIndicator());
        if (snapshot.hasError) return Text('Gagal memuat: ${snapshot.error}. Tekan muat ulang.');
        final items = snapshot.data ?? [];
        if (items.isEmpty) return const Text('Belum ada jadwal');
        return Column(children: items.map((item) => Card(child: ListTile(
          title: Text(item.judul), subtitle: Text('${item.jumlah}/${item.kapasitas} peserta'),
          trailing: nama.isEmpty ? null : TextButton(
            onPressed: busy || item.jumlah >= item.kapasitas || milikSaya.any((p) => p.id == item.id)
              ? null : () => daftar(item.id), child: const Text('Daftar')),
        ))).toList());
      }),
    ]),
  );
}
