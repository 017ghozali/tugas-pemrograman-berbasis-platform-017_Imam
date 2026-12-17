import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:praktikum_mobile/main.dart';

void main() {
  testWidgets('Halaman awal menampilkan judul, form login, dan pencarian',
      (WidgetTester tester) async {
    await tester.pumpWidget(const MaterialApp(home: PraktikumPage()));
    await tester.pump();

    expect(find.text('Jadwal praktikum'), findsOneWidget);
    expect(find.text('Masuk'), findsOneWidget);
    expect(find.text('Cari / muat ulang'), findsOneWidget);
  });

  testWidgets('Login dengan password kosong ditolak validasi tanpa request',
      (WidgetTester tester) async {
    await tester.pumpWidget(const MaterialApp(home: PraktikumPage()));
    await tester.pump();

    await tester.tap(find.text('Masuk'));
    await tester.pump();

    expect(find.text('Minimal 6 karakter'), findsOneWidget);
    expect(find.textContaining('Selamat datang'), findsNothing);
  });
}