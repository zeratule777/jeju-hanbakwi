// 개인정보 동의: 계산(웹 consent.ts 와 같은 규칙) · 서버 부르기(/me/consent) · 컨트롤러 · 동의 카드 · 처리방침 화면.
// 로그인은 가짜(FakeAuth), 서버는 동의 여부를 흉내 내는 FakeApi 입니다. (docs/privacy.md, docs/api.md)
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app_scope.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/screens/foreigner_screen.dart';
import 'package:jeju_hanbakwi/screens/privacy_screen.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/chat_helper.dart';

import 'support.dart';

final content = loadTestContent();
final version = content.consentVersion;
const hangul = r'[가-힣ᄀ-ᇿ㄰-㆏]';

ChatController chatFor(FakeApi api, AuthService auth) =>
    ChatController(api: api, lang: 'en', auth: auth, aiKey: AiKeyStore(MemoryKeyVault()), consentVersion: version);

Future<void> settle() => Future<void>.delayed(Duration.zero);

void main() {
  group('계산', () {
    test('지금 버전에 동의했으면 agreed, 아니면 needed, 서버 버전이 다르면 stale', () {
      expect(consentStateOf(ConsentStatus(version: version, agreed: true), version), ConsentState.agreed);
      expect(consentStateOf(ConsentStatus(version: version, agreed: false), version), ConsentState.needed);
      expect(consentStateOf(const ConsentStatus(version: '2099-01-01', agreed: true), version), ConsentState.stale);
    });

    test('필수 두 칸을 모두 골라야 하고 저장 중에는 막는다 · {v} 채우기 · 403 은 동의 없음', () {
      expect(canAgreeConsent(true, true, false), isTrue);
      expect(canAgreeConsent(true, false, false), isFalse);
      expect(canAgreeConsent(false, true, false), isFalse);
      expect(canAgreeConsent(true, true, true), isFalse);
      expect(fillVersion('Version {v}', '2026-12-04'), 'Version 2026-12-04');
      expect(chatErrorOf(403), ChatError.consent);
      expect(chatErrorTextKey(ChatError.consent), 'privacy.inChat.needConsent');
    });

    test('앱 JSON: 버전 · 다섯 언어 처리방침 절 · 동의 표가 같은 모양, 외국어에 한글 없음', () {
      expect(version, matches(RegExp(r'^\d{4}-\d{2}-\d{2}$')));
      final ko = content.messages('ko');
      for (final lang in ['ko', 'en', 'zh', 'zht', 'ja']) {
        final t = content.messages(lang);
        expect(t.privacySections().map((s) => s.items.length).toList(), ko.privacySections().map((s) => s.items.length).toList(), reason: lang);
        expect(t.consentRows().length, ko.consentRows().length, reason: lang);
        expect(t.t('privacy.version'), contains('{v}'), reason: lang);
        if (lang != 'ko') {
          final all = [
            for (final s in t.privacySections()) ...[s.title, ...s.items],
            for (final r in t.consentRows()) ...[r.label, r.value],
            t.t('privacy.consent.agreeCollect'),
            t.t('privacy.consent.agreeTransfer'),
            t.t('privacy.inChat.needConsent'),
          ];
          for (final text in all) {
            expect(RegExp(hangul).hasMatch(text), isFalse, reason: '$lang: $text');
          }
        }
      }
    });
  });

  group('ApiClient /me/consent', () {
    http.Response json(Object body, [int status = 200]) =>
        http.Response.bytes(utf8.encode(jsonEncode(body)), status, headers: {'content-type': 'application/json; charset=utf-8'});

    test('GET 은 토큰으로 묻고, POST 는 버전을 보내고, DELETE 는 204 · 409 는 상태 번호를 담음', () async {
      final seen = <http.Request>[];
      final api = ApiClient(
        baseUrl: 'http://fake',
        client: MockClient((req) async {
          seen.add(req);
          if (req.method == 'DELETE') return http.Response('', 204);
          if (req.method == 'POST' && jsonDecode(req.body)['version'] != '2026-12-04') return json({'detail': '바뀜'}, 409);
          return json({'version': '2026-12-04', 'agreed': req.method == 'POST', 'agreed_at': null});
        }),
      );
      expect((await api.getConsent('tok')).agreed, isFalse);
      expect(seen.last.url.path, '/me/consent');
      expect(seen.last.headers['Authorization'], 'Bearer tok');

      expect((await api.agreeConsent('tok', '2026-12-04')).agreed, isTrue);
      expect(seen.last.method, 'POST');
      expect(jsonDecode(seen.last.body), {'version': '2026-12-04'});

      await api.withdrawConsent('tok');
      expect(seen.last.method, 'DELETE');

      await expectLater(api.agreeConsent('tok', '2000-01-01'), throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 409)));
    });
  });

  group('ChatController 동의', () {
    test('로그인하면 동의 여부를 묻고, 동의 전에는 물을 수 없다 → 동의하면 물을 수 있다', () async {
      final api = FakeApi()..consentAgreed = false;
      final auth = FakeAuth();
      final chat = chatFor(api, auth);
      expect(api.consentCalls, isEmpty); // 로그인 전에는 묻지 않음
      auth.logIn('tok');
      await settle();
      expect(chat.consent, ConsentState.needed);
      expect(chat.canAsk, isFalse);

      await chat.agreeConsent();
      expect(api.consentCalls.last, 'POST $version');
      expect(chat.consent, ConsentState.agreed);
      expect(chat.canAsk, isTrue);
    });

    test('서버 버전이 다르면 stale(동의를 보내지 않음), 동의 중 409 도 stale', () async {
      final api = FakeApi()
        ..consentAgreed = false
        ..consentServerVersion = '2099-01-01';
      final chat = chatFor(api, FakeAuth(token: 'tok'));
      await settle();
      expect(chat.consent, ConsentState.stale);
      await chat.agreeConsent();
      expect(chat.consent, ConsentState.stale);
      expect(chat.canAsk, isFalse);
    });

    test('서버에 닿지 못하면 error → 다시 확인하면 needed', () async {
      final api = FakeApi()
        ..consentAgreed = false
        ..consentStatus = 502;
      final chat = chatFor(api, FakeAuth(token: 'tok'));
      await settle();
      expect(chat.consent, ConsentState.error);
      api.consentStatus = null;
      await chat.refreshConsent();
      expect(chat.consent, ConsentState.needed);
    });

    test('철회하면 다시 needed · 동의 안 함은 로그아웃 · /chat 403 이면 다시 확인', () async {
      final api = FakeApi();
      final auth = FakeAuth(token: 'tok');
      final chat = chatFor(api, auth);
      await settle();
      expect(chat.consent, ConsentState.agreed);
      await chat.withdrawConsent();
      expect(api.consentCalls.last, 'DELETE');
      expect(chat.consent, ConsentState.needed);

      // 다른 기기에서 철회한 것처럼: 앱은 agreed 로 알고 있다가 /chat 이 403
      await chat.agreeConsent();
      api
        ..consentAgreed = false
        ..chatStatus = 403;
      expect(await chat.send('몸국?'), isFalse);
      expect(chat.error, ChatError.consent);
      await settle();
      expect(chat.consent, ConsentState.needed);

      await chat.declineConsent();
      expect(auth.loggedIn, isFalse);
    });
  });

  group('화면', () {
    Future<FakeApi> pumpScreen(WidgetTester tester, String lang, {required bool agreed, AuthService? auth}) async {
      tester.view.physicalSize = const Size(900, 1600);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      final api = FakeApi()..consentAgreed = agreed;
      await tester.pumpWidget(AppScope(
        api: api,
        shell: ShellController(),
        content: content,
        auth: auth ?? FakeAuth(token: 'tok'),
        aiKey: AiKeyStore(MemoryKeyVault()),
        child: MaterialApp(home: ForeignerScreen(lang: lang, autoPlay: false)),
      ));
      await tester.pumpAndSettle();
      return api;
    }

    testWidgets('동의 전: 카드만(보기 질문 없음 · 입력 막힘) → 두 칸을 골라야 동의 → 보기 질문이 나옴', (tester) async {
      final api = await pumpScreen(tester, 'en', agreed: false);
      final t = content.messages('en');
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();

      expect(find.byType(ConsentCard), findsOneWidget);
      expect(find.text(t.list('chat.examples').first), findsNothing);
      expect(tester.widget<TextField>(find.byType(TextField)).enabled, isFalse);

      final agree = find.widgetWithText(FilledButton, t.t('privacy.consent.agree'));
      expect(tester.widget<FilledButton>(agree).onPressed, isNull);
      await tester.tap(find.text(t.t('privacy.consent.agreeCollect')));
      await tester.pump();
      expect(tester.widget<FilledButton>(agree).onPressed, isNull); // 한 칸만으로는 안 됨
      await tester.ensureVisible(find.text(t.t('privacy.consent.agreeTransfer')));
      await tester.tap(find.text(t.t('privacy.consent.agreeTransfer')));
      await tester.pump();
      await tester.ensureVisible(agree);
      await tester.tap(agree);
      await tester.pumpAndSettle();

      expect(api.consentCalls.last, 'POST $version');
      expect(find.byType(ConsentCard), findsNothing);
      expect(find.text(t.list('chat.examples').first), findsOneWidget);
      expect(tester.widget<TextField>(find.byType(TextField)).enabled, isTrue);
    });

    testWidgets('동의 안 함 → 로그아웃되어 로그인 카드', (tester) async {
      final auth = FakeAuth(token: 'tok');
      await pumpScreen(tester, 'ja', agreed: false, auth: auth);
      final t = content.messages('ja');
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();
      final decline = find.text(t.t('privacy.consent.decline'));
      await tester.ensureVisible(decline);
      await tester.tap(decline);
      await tester.pumpAndSettle();
      expect(auth.loggedIn, isFalse);
      expect(find.byType(ConsentCard), findsNothing);
      expect(find.text(t.t('chat.signIn')), findsOneWidget);
    });

    testWidgets('전문 보기 → 처리방침 화면(그 언어 · 버전 · 절 제목)', (tester) async {
      await pumpScreen(tester, 'zht', agreed: false);
      final t = content.messages('zht');
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();
      await tester.tap(find.text(t.t('privacy.consent.viewFull')));
      await tester.pumpAndSettle();
      expect(find.byType(PrivacyScreen), findsOneWidget);
      expect(find.text(t.t('privacy.title')), findsOneWidget);
      expect(find.text(fillVersion(t.t('privacy.version'), version)), findsOneWidget);
      expect(find.text(t.privacySections().first.title), findsOneWidget);
    });

    testWidgets('동의한 뒤: 동의 철회(확인 창) → 동의 카드가 다시 나옴', (tester) async {
      final api = await pumpScreen(tester, 'en', agreed: true);
      final t = content.messages('en');
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();
      expect(find.byType(ConsentCard), findsNothing);
      await tester.tap(find.text(t.t('privacy.inChat.withdraw')));
      await tester.pumpAndSettle();
      await tester.tap(find.descendant(of: find.byType(AlertDialog), matching: find.text(t.t('privacy.inChat.withdraw'))));
      await tester.pumpAndSettle();
      expect(api.consentCalls.last, 'DELETE');
      expect(find.byType(ConsentCard), findsOneWidget);
    });

    testWidgets('여행자 화면 맨 아래 링크로 로그인 없이 처리방침을 연다', (tester) async {
      await pumpScreen(tester, 'ko', agreed: false, auth: FakeAuth());
      final t = content.messages('ko');
      final link = find.text(t.t('privacy.link'));
      await tester.ensureVisible(link);
      await tester.tap(link);
      await tester.pumpAndSettle();
      expect(find.byType(PrivacyScreen), findsOneWidget);
      expect(find.text(t.t('privacy.sample')), findsOneWidget);
    });
  });
}
