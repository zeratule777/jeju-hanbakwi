import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';

import 'support.dart';

/// 한글이 깨지지 않도록 UTF-8 로 응답을 만들어 주는 도우미.
http.Response jsonResponse(Object body, [int status = 200]) => http.Response.bytes(
      utf8.encode(jsonEncode(body)),
      status,
      headers: {'content-type': 'application/json; charset=utf-8'},
    );

void main() {
  test('getSpots: 비어 있는 조건은 빼고 쿼리 문자열을 만든다', () async {
    late Uri seen;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async {
        seen = req.url;
        return jsonResponse({'items': [spotJson()], 'next_cursor': 16, 'total': null, 'size': 8});
      }),
    );
    final page = await api.getSpots(q: ' 폭포 ', theme: '바다', area: '', indoor: true, cursor: 8, size: 8);
    expect(seen.path, '/spots');
    expect(seen.queryParameters, {'q': '폭포', 'theme': '바다', 'indoor': 'true', 'cursor': '8', 'size': '8'});
    expect(page.items.single.title, '성산일출봉');
    expect(page.nextCursor, 16);
    expect(page.total, isNull);
  });

  test('getSpots: 처음에는 cursor 를 보내지 않고 page 도 보내지 않는다', () async {
    late Uri seen;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async {
        seen = req.url;
        return jsonResponse({'items': <Object>[], 'next_cursor': null, 'total': 0, 'size': 20});
      }),
    );
    await api.getSpots();
    expect(seen.queryParameters, {'size': '20'});
  });

  test('오류 응답의 {detail} 을 ApiException 으로 던진다', () async {
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async => jsonResponse({'detail': '관광지를 찾을 수 없어요'}, 404)),
    );
    await expectLater(
      api.getSpot(999),
      throwsA(
        isA<ApiException>()
            .having((e) => e.message, 'message', '관광지를 찾을 수 없어요')
            .having((e) => e.statusCode, 'status', 404),
      ),
    );
  });

  test('서버에 닿지 못하면 안내 문구가 담긴 ApiException', () async {
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async => throw http.ClientException('연결 거부')),
    );
    await expectLater(
      api.getMeta(),
      throwsA(
        isA<ApiException>()
            .having((e) => e.message, 'message', contains('서버에 연결할 수 없어요'))
            .having((e) => e.statusCode, 'status', isNull),
      ),
    );
  });

  test('getForeignerSpots: /foreigner-spots 의 items 를 읽는다', () async {
    late Uri seen;
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async {
        seen = req.url;
        return jsonResponse({'items': [foreignerSpotJson(), foreignerSpotJson(id: 2, ko: '협재해수욕장', area: '서부')], 'total': 2});
      }),
    );
    final spots = await api.getForeignerSpots();
    expect(seen.path, '/foreigner-spots');
    expect(spots.map((s) => s.ko), ['성산일출봉', '협재해수욕장']);
    expect(spots.last.area, '서부');
  });

  test('getForeignerSpots: 서버 오류면 ApiException (화면은 샘플로 대신함)', () async {
    final api = ApiClient(
      baseUrl: 'http://fake',
      client: MockClient((req) async => jsonResponse({'detail': '서버 오류'}, 500)),
    );
    await expectLater(api.getForeignerSpots(), throwsA(isA<ApiException>().having((e) => e.statusCode, 'status', 500)));
  });
}
