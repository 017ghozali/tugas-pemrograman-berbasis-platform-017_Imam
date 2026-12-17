import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiException implements Exception {
  final int status;
  final String message;
  ApiException(this.status, this.message);
  @override
  String toString() => message;
}

class Jadwal {
  final int id;
  final String judul;
  final int kapasitas;
  final int jumlah;
  Jadwal(this.id, this.judul, this.kapasitas, this.jumlah);
  factory Jadwal.fromJson(Map<String, dynamic> json) => Jadwal(
    json['id'] as int, json['judul'] as String, json['kapasitas'] as int,
    (json['_count']?['peserta'] as int?) ?? 0,
  );
}

class Api {
  final http.Client client;
  final String baseUrl;
  String token = '';
  Api({http.Client? client, this.baseUrl = const String.fromEnvironment(
    'API_URL', defaultValue: 'http://10.0.2.2:3000/api/v1',
  )}) : client = client ?? http.Client();

  Future<dynamic> request(String method, String path, [Map<String, dynamic>? body]) async {
    final request = http.Request(method, Uri.parse('$baseUrl$path'));
    request.headers['Accept'] = 'application/json';
    if (token.isNotEmpty) request.headers['Authorization'] = 'Bearer $token';
    if (body != null) {
      request.headers['Content-Type'] = 'application/json';
      request.body = jsonEncode(body);
    }
    final response = await (() async {
      final stream = await client.send(request);
      return http.Response.fromStream(stream);
    })().timeout(const Duration(seconds: 10));
    if (response.statusCode == 204) return null;
    final data = jsonDecode(response.body) as Map<String, dynamic>;
    if (response.statusCode >= 400) {
      if (response.statusCode == 401) token = '';
      throw ApiException(response.statusCode, data['message'] as String? ?? 'Permintaan gagal');
    }
    return data;
  }

  Future<String> login(String nim, String password) async {
    final data = await request('POST', '/auth/login', {'nim': nim, 'password': password});
    token = data['token'] as String;
    return data['user']['nama'] as String;
  }
  Future<List<Jadwal>> jadwal(String query) async {
    final data = await request('GET', '/jadwal?limit=100&q=${Uri.encodeQueryComponent(query)}');
    return (data['data'] as List).map((item) => Jadwal.fromJson(item as Map<String, dynamic>)).toList();
  }
  Future<List<Jadwal>> pendaftaranSaya() async {
    final data = await request('GET', '/peserta/me');
    return (data['data'] as List).map((item) => Jadwal.fromJson(item['jadwal'] as Map<String, dynamic>)).toList();
  }
  Future<void> daftar(int id) async { await request('POST', '/jadwal/$id/peserta'); }
  Future<void> batal(int id) async { await request('DELETE', '/jadwal/$id/peserta/me'); }
  void close() => client.close();
}
