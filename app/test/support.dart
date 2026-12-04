import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/foreigner/foreigner_content.dart';
import 'package:jeju_hanbakwi/models/chat_message.dart';
import 'package:jeju_hanbakwi/models/foreigner_spot.dart';
import 'package:jeju_hanbakwi/models/spot.dart';

/// 테스트에서 쓰는 관광지 JSON (docs/api.md 의 Spot 모양).
Map<String, dynamic> spotJson({int id = 1, String title = '성산일출봉', bool indoor = false, String? imageUrl}) => {
  'id': id,
  'title': title,
  'category': '관광지',
  'area': '동부',
  'address': '제주특별자치도 서귀포시 성산읍 일출로 284-12',
  'lat': 33.4581,
  'lng': 126.9426,
  'image_url': imageUrl,
  'overview': '긴 소개 글',
  'one_liner': '한 줄 소개',
  'theme_tags': ['오름', '바다'],
  'indoor': indoor,
};

/// 테스트에서 쓰는 외국인 명소 JSON (docs/api.md 의 GET /foreigner-spots 항목 모양).
Map<String, dynamic> foreignerSpotJson({int id = 1, String ko = '성산일출봉', String area = '동부'}) => {
  'id': id,
  'slug': 'seongsan',
  'ko': ko,
  'roman': 'Seongsan Ilchulbong',
  'en': 'Seongsan Ilchulbong',
  'zh': '城山日出峰',
  'ja': '城山日出峰',
  'zht': '城山日出峰',
  'area': area,
  'kind': '오름·산',
  'address': '서귀포시 성산읍',
  'map_query': 'Seongsan Ilchulbong Jeju',
  'blurb_en': 'A volcanic crater rising from the sea.',
  'blurb_zh': '',
  'blurb_ja': '海からそびえる火山の噴火口。',
  'blurb_zht': '',
  'tip_ko': '해 뜨기 한 시간 전에 출발하세요.',
  'free': false,
  'indoor': false,
  'stay_minutes': 90,
  'english_sign': true,
  'image_url': '/spots/seongsan.jpg',
  'image_credit': 'Bernard Gagnon · CC0',
};

/// 앱에 넣어 둔 진짜 문구 JSON 을 읽습니다(테스트는 app/ 에서 돌아가므로 상대 경로로 바로 읽힘).
ForeignerContent loadTestContent() =>
    ForeignerContent(jsonDecode(File(foreignerJsonPath).readAsStringSync()) as Map<String, dynamic>);

/// 서버 없이 화면을 시험하기 위한 가짜 ApiClient. 어떤 조건으로 불렸는지 기록합니다.
class FakeApi extends ApiClient {
  FakeApi({this.spots = const [], this.total, this.foreignerSpots, this.failSpots = false})
    : super(baseUrl: 'http://fake');

  final List<Spot> spots;
  final int? total;
  /// null 이면 서버가 꺼진 것처럼 /foreigner-spots 가 실패합니다.
  final List<ForeignerSpot>? foreignerSpots;
  bool failSpots;

  final List<Map<String, Object?>> spotCalls = [];

  /// 챗봇 답. chatStatus 를 주면 그 상태 번호로 실패합니다(503 = 서버에 AI 키 없음).
  /// 서버처럼 본인 키 없이 묻는 것은 [freeLeft] 번까지만 되고, 그 뒤는 402 입니다.
  String chatReply = '몸국 (Momguk) — 돼지 뼈 국물에 모자반을 넣은 제주 국';
  int? chatStatus;
  int freeLeft = 3;
  final List<({String lang, List<ChatMessage> messages, String token, String? userKey})> chatCalls = [];

  @override
  Future<ChatAnswer> chat(String lang, List<ChatMessage> messages, {required String token, String? userKey}) async {
    chatCalls.add((lang: lang, messages: messages, token: token, userKey: userKey));
    final status = chatStatus;
    if (status != null) throw ApiException('챗봇 실패', statusCode: status);
    if (userKey == null) {
      if (freeLeft == 0) throw const ApiException('무료 다 씀', statusCode: 402);
      freeLeft--;
    }
    return ChatAnswer(reply: chatReply, keySource: userKey == null ? 'server' : 'user', freeLeft: freeLeft);
  }

  @override
  Future<int> chatFreeLeft(String token) async => freeLeft;

  /// 개인정보 동의(GET · POST · DELETE /me/consent). 처음부터 동의한 사람으로 둬 챗봇 테스트가 그대로 돌게 합니다.
  /// [consentServerVersion] 은 서버의 지금 버전(앱 JSON 의 버전과 같게), [consentStatus] 를 주면 그 상태 번호로 실패.
  bool consentAgreed = true;
  String consentServerVersion = loadTestContent().consentVersion;
  int? consentStatus;
  final List<String> consentCalls = []; // 'GET' · 'POST 버전' · 'DELETE'

  @override
  Future<ConsentStatus> getConsent(String token) async {
    consentCalls.add('GET');
    if (consentStatus != null) throw ApiException('동의 확인 실패', statusCode: consentStatus);
    return ConsentStatus(version: consentServerVersion, agreed: consentAgreed);
  }

  @override
  Future<ConsentStatus> agreeConsent(String token, String version) async {
    consentCalls.add('POST $version');
    if (version != consentServerVersion) throw const ApiException('동의서가 바뀜', statusCode: 409);
    consentAgreed = true;
    return ConsentStatus(version: consentServerVersion, agreed: true);
  }

  @override
  Future<void> withdrawConsent(String token) async {
    consentCalls.add('DELETE');
    consentAgreed = false;
  }

  @override
  Future<Meta> getMeta() async => const Meta(themes: ['바다', '오름'], areas: ['제주시', '동부'], categories: ['관광지']);

  @override
  Future<List<ForeignerSpot>> getForeignerSpots() async {
    final list = foreignerSpots;
    if (list == null) throw const ApiException('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    return list;
  }

  @override
  Future<SpotPage> getSpots({
    String? q,
    String? theme,
    String? area,
    String? category,
    bool? indoor,
    int? cursor,
    int size = 20,
  }) async {
    spotCalls.add({'q': q, 'theme': theme, 'area': area, 'indoor': indoor, 'cursor': cursor, 'size': size});
    if (failSpots) throw const ApiException('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    // 진짜 서버처럼: total 은 첫 묶음(cursor 없음)에서만, 아직 남았으면 next_cursor 를 줍니다.
    final all = total ?? spots.length;
    final received = (cursor ?? 0) + spots.length;
    return SpotPage(
      items: spots,
      nextCursor: received < all ? received : null,
      total: cursor == null ? all : null,
      size: size,
    );
  }
}

/// 응답 시점을 테스트가 정하는 API. gated 를 켜면 getSpots 가 Completer 가 풀릴 때까지 기다립니다.
class GatedApi extends FakeApi {
  GatedApi({super.spots, super.total});
  bool gated = false;
  final pending = <({String? theme, int? cursor, Completer<SpotPage> done})>[];

  @override
  Future<SpotPage> getSpots({
    String? q,
    String? theme,
    String? area,
    String? category,
    bool? indoor,
    int? cursor,
    int size = 20,
  }) {
    if (!gated) {
      return super.getSpots(q: q, theme: theme, area: area, category: category, indoor: indoor, cursor: cursor, size: size);
    }
    final done = Completer<SpotPage>();
    pending.add((theme: theme, cursor: cursor, done: done));
    return done.future;
  }
}

/// 테스트용 묶음. 첫 묶음(기본)은 total 이 숫자, 이어지는 묶음은 total 을 null 로 줍니다.
SpotPage pageOf(List<String> titles, {int? total = 2, int? nextCursor, int startId = 100}) => SpotPage(
  items: [for (var i = 0; i < titles.length; i++) Spot.fromJson(spotJson(id: startId + i, title: titles[i]))],
  nextCursor: nextCursor,
  total: total,
  size: 20,
);

/// Supabase 없이 로그인한 척하는 가짜 로그인. [logIn] · [signOut] 으로 바꿉니다.
class FakeAuth extends AuthService {
  FakeAuth({String? token}) : _token = token, super(configured: true);

  String? _token;
  int signInCalls = 0;

  @override
  bool get loggedIn => _token != null;

  @override
  String? get accessToken => _token;

  void logIn(String token) {
    _token = token;
    notifyListeners();
  }

  @override
  Future<void> signInWithGoogle() async => signInCalls++;

  @override
  Future<void> signOut() async {
    _token = null;
    notifyListeners();
  }
}
