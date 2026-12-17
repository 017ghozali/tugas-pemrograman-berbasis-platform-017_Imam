import 'dart:convert';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:praktikum_mobile/api.dart';

void main() {
  test('login mengirim JSON dan request berikutnya membawa token', () async {
    final client = MockClient((request) async {
      if (request.url.path.endsWith('/auth/login')) {
        expect(jsonDecode(request.body)['nim'], '2026002');
        return http.Response(jsonEncode({'token': 'test-token', 'user': {'nama': 'Citra'}}), 200);
      }
      expect(request.headers['Authorization'], 'Bearer test-token');
      return http.Response(jsonEncode({'data': []}), 200);
    });
    final api = Api(client: client, baseUrl: 'http://localhost/api/v1');
    expect(await api.login('2026002', 'mhs123'), 'Citra');
    expect(await api.pendaftaranSaya(), isEmpty);
    api.close();
  });
  test('401 membersihkan token dan meneruskan pesan', () async {
    final api = Api(client: MockClient((_) async => http.Response('{"message":"Silakan login"}', 401)));
    api.token = 'expired';
    await expectLater(api.pendaftaranSaya(), throwsA(isA<ApiException>()));
    expect(api.token, '');
    api.close();
  });
  test('204 tidak diparse sebagai JSON', () async {
    final api = Api(client: MockClient((_) async => http.Response('', 204)));
    await api.batal(1);
    api.close();
  });
}
