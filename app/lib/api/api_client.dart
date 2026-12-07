// 서버와 통하는 유일한 문: 화면과 컨트롤러는 http 를 직접 부르지 않고 여기 메서드만 씁니다.
// 새 서버 주소를 쓰려면 docs/api.md 를 먼저 고치고 이 파일에 메서드를 하나 더하세요.

import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config.dart';
import '../models/chat_message.dart';
import '../models/foreigner_spot.dart';
import '../models/spot.dart';

/// 서버가 돌려준 오류(또는 서버에 닿지 못한 상황)를 한국어 메시지로 담습니다.
class ApiException implements Exception {
  final String message;
  final int? statusCode; // 서버에 닿지 못했으면 null

  const ApiException(this.message, {this.statusCode});

  @override
  String toString() => message;
}

/// 서버(FastAPI)와 통하는 **유일한 문**. docs/api.md 의 주소를 하나씩 메서드로 만들었습니다.
/// 서버 오류는 모두 한국어 메시지를 담은 [ApiException] 으로 바뀌어 나옵니다.
/// [client] 를 밖에서 넣을 수 있게 해 두면 테스트에서 가짜 서버를 꽂을 수 있습니다.
class ApiClient {
  final http.Client _client;
  final String baseUrl;

  /// 서버가 꺼져 있을 때 오래 기다리지 않도록 몇 초 뒤 포기합니다(웹과 같은 5초 + 여유).
  final Duration timeout;

  ApiClient({http.Client? client, String? baseUrl, this.timeout = const Duration(seconds: 8)})
      : _client = client ?? http.Client(),
        baseUrl = baseUrl ?? Config.apiUrl;

  Future<Meta> getMeta() async => Meta.fromJson(await _get('/meta') as Map<String, dynamic>);

  Future<SpotPage> getSpots({
    String? q,
    String? theme,
    String? area,
    String? category,
    bool? indoor,
    int? cursor, // 앞 응답의 next_cursor. 처음에는 null
    int size = 20,
  }) async {
    // 비어 있는 조건은 아예 보내지 않습니다.
    final query = <String, String>{
      if (q != null && q.trim().isNotEmpty) 'q': q.trim(),
      if (theme != null && theme.isNotEmpty) 'theme': theme,
      if (area != null && area.isNotEmpty) 'area': area,
      if (category != null && category.isNotEmpty) 'category': category,
      if (indoor != null) 'indoor': indoor.toString(),
      if (cursor != null) 'cursor': '$cursor',
      'size': '$size',
    };
    return SpotPage.fromJson(await _get('/spots', query: query) as Map<String, dynamic>);
  }

  Future<Spot> getSpot(int id) async => Spot.fromJson(await _get('/spots/$id') as Map<String, dynamic>);

  /// GET /foreigner-spots — 외국인 여행자용 명소 전부. 20곳뿐이라 권역 거르기는 앱 안에서 합니다(웹과 같음).
  Future<List<ForeignerSpot>> getForeignerSpots() async {
    final json = await _get('/foreigner-spots') as Map<String, dynamic>;
    return (json['items'] as List).map((e) => ForeignerSpot.fromJson(e as Map<String, dynamic>)).toList();
  }

  /// POST /chat — 한국어 도우미의 답 한 개(docs/api.md). 로그인 필요: [token] 은 구글 로그인 토큰,
  /// [userKey] 는 오늘 무료 횟수를 다 쓴 뒤 쓰는 본인 Gemini 키(있을 때만 X-Gemini-Key 로 보냄 — 서버는 저장하지 않음).
  /// AI 는 몇 초에서 30초까지 걸려 따로 넉넉히 기다립니다.
  /// 실패하면 [ApiException] — 401 로그인 · 402 무료 다 씀 · 400 키 틀림 · 429 너무 빠름 · 503 서버 AI 키 없음.
  Future<ChatAnswer> chat(String lang, List<ChatMessage> messages, {required String token, String? userKey}) async {
    final uri = Uri.parse('$baseUrl/chat');
    final request = http.Request('POST', uri)
      ..headers.addAll(_chatHeaders(token, userKey))
      ..headers['Content-Type'] = 'application/json'
      ..body = jsonEncode({
        'lang': lang,
        'messages': [for (final m in messages) {'role': m.role, 'text': m.text}],
      });
    final http.Response response;
    try {
      response = await http.Response.fromStream(await _client.send(request).timeout(chatTimeout));
    } catch (_) {
      throw const ApiException('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    }
    final text = utf8.decode(response.bodyBytes);
    if (response.statusCode == 200) return ChatAnswer.fromJson(jsonDecode(text) as Map<String, dynamic>);
    throw ApiException(_detailOf(text, response.statusCode), statusCode: response.statusCode);
  }

  /// GET /chat/usage — 이 계정에 남은 무료 질문 수(docs/api.md).
  Future<int> chatFreeLeft(String token) async {
    final json = await _get('/chat/usage', headers: _chatHeaders(token, null)) as Map<String, dynamic>;
    return json['free_left'] as int;
  }

  // ---- 개인정보 동의 (docs/api.md 의 /me/consent) ----

  /// GET /me/consent — 서버의 지금 동의서 버전과, 그 버전에 동의했는지(로그인 필요).
  Future<ConsentStatus> getConsent(String token) async =>
      ConsentStatus.fromJson(await _get('/me/consent', headers: _chatHeaders(token, null)) as Map<String, dynamic>);

  /// POST /me/consent — 화면이 보여 준 동의서 [version] 으로 동의합니다. 서버의 지금 버전과 다르면 409.
  Future<ConsentStatus> agreeConsent(String token, String version) async => ConsentStatus.fromJson(
        await _send('POST', '/me/consent', _chatHeaders(token, null), jsonEncode({'version': version})) as Map<String, dynamic>,
      );

  /// DELETE /me/consent — 동의 철회.
  Future<void> withdrawConsent(String token) async {
    await _send('DELETE', '/me/consent', _chatHeaders(token, null));
  }

  Map<String, String> _chatHeaders(String token, String? userKey) => {
        'Accept': 'application/json',
        'Authorization': 'Bearer $token',
        if (userKey != null && userKey.isNotEmpty) 'X-Gemini-Key': userKey,
      };

  /// 챗봇 답을 기다리는 시간(웹과 같은 45초). 서버가 붐비는 모델 대신 가벼운 모델로 다시 물으면 30초 가까이 걸립니다.
  static const chatTimeout = Duration(seconds: 45);

  // ---- 공통 처리 ----

  Future<dynamic> _get(String path, {Map<String, String>? query, Map<String, String>? headers}) async {
    final uri = Uri.parse('$baseUrl$path').replace(queryParameters: (query == null || query.isEmpty) ? null : query);
    final request = http.Request('GET', uri)..headers['Accept'] = 'application/json';
    if (headers != null) request.headers.addAll(headers);

    final http.Response response;
    try {
      response = await http.Response.fromStream(await _client.send(request).timeout(timeout));
    } catch (_) {
      // 서버가 꺼져 있거나 주소가 틀린 경우. 앱이 죽지 않고 안내 문구를 보여 주게 합니다.
      throw const ApiException('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    }

    // 한글이 깨지지 않도록 바이트를 직접 UTF-8 로 풉니다.
    final text = utf8.decode(response.bodyBytes);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return text.isEmpty ? null : jsonDecode(text);
    }
    throw ApiException(_detailOf(text, response.statusCode), statusCode: response.statusCode);
  }

  /// 본문을 보내는 요청(POST · DELETE). 응답 처리는 _get 과 같습니다.
  Future<dynamic> _send(String method, String path, Map<String, String> headers, [String? body]) async {
    final request = http.Request(method, Uri.parse('$baseUrl$path'))..headers.addAll(headers);
    if (body != null) {
      request.headers['Content-Type'] = 'application/json';
      request.body = body;
    }
    final http.Response response;
    try {
      response = await http.Response.fromStream(await _client.send(request).timeout(timeout));
    } catch (_) {
      throw const ApiException('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    }
    final text = utf8.decode(response.bodyBytes);
    if (response.statusCode >= 200 && response.statusCode < 300) {
      return text.isEmpty ? null : jsonDecode(text);
    }
    throw ApiException(_detailOf(text, response.statusCode), statusCode: response.statusCode);
  }

  /// 오류 본문 `{detail: "..."}` 에서 설명을 꺼냅니다. 모양이 다르면 기본 문구.
  String _detailOf(String text, int status) {
    try {
      final json = jsonDecode(text);
      if (json is Map && json['detail'] is String) return json['detail'] as String;
    } catch (_) {}
    if (status == 404) return '찾을 수 없어요.';
    return '문제가 생겼어요. (오류 $status)';
  }

  void close() => _client.close();
}

/// GET · POST /me/consent 의 응답: 서버의 지금 동의서 버전과 그 버전에 동의했는지.
class ConsentStatus {
  final String version;
  final bool agreed;

  const ConsentStatus({required this.version, required this.agreed});

  factory ConsentStatus.fromJson(Map<String, dynamic> json) =>
      ConsentStatus(version: json['version'] as String, agreed: json['agreed'] as bool);
}
