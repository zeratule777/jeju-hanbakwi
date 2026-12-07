// 한국어 도우미 챗봇: 계산(웹 chat.ts 와 같은 규칙) · 서버 부르기 · 컨트롤러 · 대화 창.
// 로그인은 가짜(FakeAuth), 본인 키는 메모리 저장소, 서버는 무료 3번 규칙을 흉내 내는 FakeApi 입니다.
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
import 'package:jeju_hanbakwi/models/chat_message.dart';
import 'package:jeju_hanbakwi/screens/foreigner_screen.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/chat_helper.dart';

import 'support.dart';

final content = loadTestContent();
const userKey = 'AQ.FakeNewStyleKey_0123456789-abc'; // 모양만 맞춘 가짜 본인 키

ChatController loggedInChat(FakeApi api, {AiKeyStore? aiKey}) =>
    ChatController(
      api: api,
      lang: 'en',
      auth: FakeAuth(token: 'tok'),
      aiKey: aiKey ?? AiKeyStore(MemoryKeyVault()),
      consentVersion: content.consentVersion,
    );

List<ChatMessage> talk(int count) => [
      for (var i = 0; i < count; i++) ChatMessage(role: i.isEven ? 'user' : 'assistant', text: '말 $i'),
    ];

void main() {
  group('계산', () {
    test('canSendChat: 빈 글 · 공백 · 너무 긴 글 · 기다리는 중에는 못 보냄', () {
      expect(canSendChat('몸국이 뭐예요?', false), isTrue);
      expect(canSendChat('   ', false), isFalse);
      expect(canSendChat('가' * chatMaxChars, false), isTrue);
      expect(canSendChat('가' * (chatMaxChars + 1), false), isFalse);
      expect(canSendChat('몸국', true), isFalse);
    });

    test('historyToSend: 최근 12개, 사람 말로 시작, 긴 지난 답은 자름', () {
      final sent = historyToSend(talk(15)); // 최근 12개는 3~14 → 3 은 도우미 말이라 빼고 4~14
      expect(sent.first.text, '말 4');
      expect(sent.last.text, '말 14');
      final long = historyToSend([
        const ChatMessage(role: 'user', text: '몸국?'),
        ChatMessage(role: 'assistant', text: '가' * (chatAnswerMax + 10)),
        const ChatMessage(role: 'user', text: '맵나요?'),
      ]);
      expect(long[1].text.length, chatAnswerMax);
      expect(long[2].text, '맵나요?');
    });

    test('chatErrorOf: 로그인 · 무료 다 씀 · 키 틀림 · 너무 빠름 · 쉬는 중 · 잠깐 실패', () {
      expect(chatErrorOf(401), ChatError.login);
      expect(chatErrorOf(402), ChatError.freeUsedUp);
      expect(chatErrorOf(400), ChatError.badKey);
      expect(chatErrorOf(429), ChatError.tooMany);
      expect(chatErrorOf(423), ChatError.suspended); // 이용 정지 → 동의 창이 아니라 정지 안내
      expect(chatErrorOf(503), ChatError.unavailable);
      expect(chatErrorOf(502), ChatError.failed);
      expect(chatErrorOf(null), ChatError.failed);
    });

    test('다섯 언어 모두 챗봇 문구 · 보기 질문 셋', () {
      for (final lang in ['ko', 'en', 'zh', 'zht', 'ja']) {
        final t = content.messages(lang);
        for (final key in ['open', 'title', 'lead', 'close', 'placeholder', 'send', 'thinking', 'unavailable', 'failed', 'disclaimer',
            'signInLead', 'signIn', 'signOut', 'loginNotReady', 'freeLeft', 'usingOwnKey', 'keyTitle', 'keyHelp', 'keyGet',
            'keyPlaceholder', 'keySave', 'keyRemove', 'keyBadShape', 'needLogin', 'freeUsedUp', 'badKey', 'tooMany']) {
          expect(t.t('chat.$key'), isNotEmpty, reason: '$lang chat.$key');
        }
        for (final error in ChatError.values) {
          expect(t.t(chatErrorTextKey(error)), isNotEmpty, reason: '$lang $error');
        }
        expect(t.t('chat.freeLeft'), contains('{n}'));
        expect(t.list('chat.examples'), hasLength(3));
      }
    });
  });

  group('ApiClient.chat', () {
    http.Response json(Object body, [int status = 200]) =>
        http.Response.bytes(utf8.encode(jsonEncode(body)), status, headers: {'content-type': 'application/json; charset=utf-8'});

    test('POST /chat 에 로그인 토큰 · 언어 · 지난 말을 보내고 답 · 남은 횟수를 돌려준다(본인 키 없으면 머리글 없음)', () async {
      late http.Request seen;
      final api = ApiClient(
        baseUrl: 'http://fake',
        client: MockClient((req) async {
          seen = req;
          return json({'reply': '몸국은 제주 국이에요', 'key_source': 'server', 'free_left': 2});
        }),
      );
      final answer = await api.chat('ja', [const ChatMessage(role: 'user', text: '몸국?')], token: 'tok');
      expect(answer.reply, '몸국은 제주 국이에요');
      expect(answer.freeLeft, 2);
      expect(seen.method, 'POST');
      expect(seen.url.path, '/chat');
      expect(seen.headers['Authorization'], 'Bearer tok');
      expect(seen.headers.containsKey('X-Gemini-Key'), isFalse);
      expect(jsonDecode(seen.body), {
        'lang': 'ja',
        'messages': [
          {'role': 'user', 'text': '몸국?'},
        ],
      });
    });

    test('본인 키는 X-Gemini-Key 머리글로, 남은 횟수는 GET /chat/usage', () async {
      final seen = <http.Request>[];
      final api = ApiClient(
        baseUrl: 'http://fake',
        client: MockClient((req) async {
          seen.add(req);
          return req.url.path == '/chat/usage'
              ? json({'free_total': 3, 'free_used': 1, 'free_left': 2})
              : json({'reply': '답', 'key_source': 'user', 'free_left': 0});
        }),
      );
      await api.chat('en', [const ChatMessage(role: 'user', text: 'hi')], token: 'tok', userKey: userKey);
      expect(seen.last.headers['X-Gemini-Key'], userKey);
      expect(await api.chatFreeLeft('tok'), 2);
      expect(seen.last.method, 'GET');
      expect(seen.last.headers['Authorization'], 'Bearer tok');
    });

    test('503 은 상태 번호를 담은 ApiException, 연결 실패는 상태 번호 없음', () async {
      final busy = ApiClient(baseUrl: 'http://fake', client: MockClient((_) async => json({'detail': 'AI 키 없음'}, 503)));
      await expectLater(
        busy.chat('en', [const ChatMessage(role: 'user', text: 'hi')], token: 'tok'),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 503)),
      );
      final down = ApiClient(baseUrl: 'http://fake', client: MockClient((_) async => throw http.ClientException('연결 거부')));
      await expectLater(
        down.chat('en', [const ChatMessage(role: 'user', text: 'hi')], token: 'tok'),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', null)),
      );
    });
  });

  group('ChatController', () {
    test('보내면 내 말 → 답이 붙고, 지난 말을 함께 보낸다', () async {
      final api = FakeApi();
      final chat = loggedInChat(api);
      expect(await chat.send('  몸국?  '), isTrue);
      expect(chat.messages.map((m) => m.role), ['user', 'assistant']);
      expect(chat.messages.first.text, '몸국?');
      await chat.send('맵나요?');
      expect(api.chatCalls.last.lang, 'en');
      expect(api.chatCalls.last.messages.map((m) => m.text), ['몸국?', api.chatReply, '맵나요?']);
      expect(chat.busy, isFalse);
      expect(api.chatCalls.last.token, 'tok');
    });

    test('로그인하면 남은 횟수를 묻고, 무료 3번 → 402 → 본인 키 칸 → 본인 키로 이어 묻기', () async {
      final api = FakeApi();
      final aiKey = AiKeyStore(MemoryKeyVault());
      final chat = loggedInChat(api, aiKey: aiKey);
      await Future<void>.delayed(Duration.zero);
      expect(chat.freeLeft, 3);
      for (final left in [2, 1, 0]) {
        expect(await chat.send('몸국?'), isTrue);
        expect(chat.freeLeft, left);
      }
      expect(chat.needsKeyPanel, isTrue); // 다 쓰면 키 칸이 열림
      expect(await chat.send('한라봉?'), isFalse);
      expect(chat.error, ChatError.freeUsedUp);

      expect(await aiKey.save(userKey), isNull);
      expect(await chat.send('한라봉?'), isTrue);
      expect(api.chatCalls.last.userKey, userKey); // 본인 키로 물음
      expect(chat.error, isNull);
    });

    test('로그인 전에는 서버를 부르지 않고 로그인 안내, 로그인하면 남은 횟수를 물음 · 로그아웃하면 지움', () async {
      final api = FakeApi();
      final auth = FakeAuth();
      final chat = ChatController(api: api, lang: 'en', auth: auth, aiKey: AiKeyStore(MemoryKeyVault()), consentVersion: content.consentVersion);
      expect(await chat.send('몸국?'), isFalse);
      expect(chat.error, ChatError.login);
      expect(api.chatCalls, isEmpty);
      expect(chat.freeLeft, isNull);

      auth.logIn('tok');
      await Future<void>.delayed(Duration.zero);
      expect(chat.freeLeft, 3);
      await auth.signOut();
      expect(chat.freeLeft, isNull);
      expect(chat.needsKeyPanel, isFalse);
    });

    test('실패하면 그 질문을 빼고 까닭을 남긴다(503 = 쉬는 중)', () async {
      final api = FakeApi()..chatStatus = 503;
      final chat = loggedInChat(api);
      expect(await chat.send('몸국?'), isFalse);
      expect(chat.messages, isEmpty);
      expect(chat.error, ChatError.unavailable);
      api.chatStatus = null;
      expect(await chat.send('몸국?'), isTrue);
      expect(chat.error, isNull);
    });

    test('빈 질문은 보내지 않는다', () async {
      final api = FakeApi();
      expect(await loggedInChat(api).send('  '), isFalse);
      expect(api.chatCalls, isEmpty);
    });
  });

  group('대화 창', () {
    Future<FakeApi> pumpScreen(WidgetTester tester, String lang, {AuthService? auth, AiKeyStore? aiKey, int freeLeft = 3}) async {
      tester.view.physicalSize = const Size(900, 1400);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      final api = FakeApi()..freeLeft = freeLeft;
      await tester.pumpWidget(AppScope(
        api: api,
        shell: ShellController(),
        content: content,
        auth: auth ?? FakeAuth(token: 'tok'),
        aiKey: aiKey ?? AiKeyStore(MemoryKeyVault()),
        child: MaterialApp(home: ForeignerScreen(lang: lang, autoPlay: false)),
      ));
      await tester.pumpAndSettle();
      return api;
    }

    testWidgets('버튼 → 창(보기 질문 셋) → 보기 질문을 누르면 답, 닫았다 열어도 대화가 남음', (tester) async {
      final api = await pumpScreen(tester, 'ja');
      final t = content.messages('ja');
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();
      expect(find.text(t.t('chat.title')), findsOneWidget);
      final examples = t.list('chat.examples');
      for (final example in examples) {
        expect(find.text(example), findsOneWidget);
      }

      await tester.tap(find.text(examples.first));
      await tester.pumpAndSettle();
      expect(api.chatCalls.single.lang, 'ja');
      expect(find.text(api.chatReply), findsOneWidget);
      expect(find.text(examples[1]), findsNothing); // 대화가 시작되면 보기 질문은 사라짐

      await tester.tap(find.byTooltip(t.t('chat.close')));
      await tester.pumpAndSettle();
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();
      expect(find.text(api.chatReply), findsOneWidget);
    });

    testWidgets('직접 적어 보내기 · 서버가 쉬면 안내하고 질문을 입력 칸에 돌려놓음', (tester) async {
      final api = await pumpScreen(tester, 'en');
      final t = content.messages('en');
      api.chatStatus = 503;
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'What is 오메기떡?');
      await tester.pump(); // 글을 적으면 보내기 단추가 한 프레임 뒤 켜짐
      await tester.tap(find.byTooltip(t.t('chat.send')));
      await tester.pumpAndSettle();
      expect(find.text(t.t('chat.unavailable')), findsOneWidget);
      expect(tester.widget<TextField>(find.byType(TextField)).controller!.text, 'What is 오메기떡?');

      api.chatStatus = null;
      await tester.tap(find.byTooltip(t.t('chat.send')));
      await tester.pumpAndSettle();
      expect(find.text(t.t('chat.unavailable')), findsNothing);
      expect(find.text('What is 오메기떡?'), findsOneWidget); // 내 말풍선
      expect(find.text(api.chatReply), findsOneWidget);
    });
  
    testWidgets('로그인 전: 구글 로그인 카드(누르면 로그인 시작) · 입력 칸 막힘 · 보기 질문 없음', (tester) async {
      final auth = FakeAuth();
      await pumpScreen(tester, 'en', auth: auth);
      final t = content.messages('en');
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();
      expect(find.text(t.t('chat.signInLead')), findsOneWidget);
      expect(find.text(t.list('chat.examples').first), findsNothing);
      expect(tester.widget<TextField>(find.byType(TextField)).enabled, isFalse);
      await tester.tap(find.text(t.t('chat.signIn')));
      expect(auth.signInCalls, 1);
    });

    testWidgets('로그인 설정이 없으면 안내만(앱이 죽지 않음)', (tester) async {
      await pumpScreen(tester, 'zh', auth: AuthService.disabled());
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();
      expect(find.text(content.messages('zh').t('chat.loginNotReady')), findsOneWidget);
    });

    testWidgets('무료를 다 쓰면 안내 · 키 칸 → 키 저장하면 "내 키로 묻는 중" · 가린 키 · 지우기', (tester) async {
      final aiKey = AiKeyStore(MemoryKeyVault());
      await pumpScreen(tester, 'en', aiKey: aiKey, freeLeft: 0);
      final t = content.messages('en');
      await tester.tap(find.byType(ChatButton));
      await tester.pumpAndSettle();
      expect(find.text(fillCount(t.t('chat.freeLeft'), 0)), findsOneWidget);
      expect(find.text(t.t('chat.keyHelp')), findsOneWidget); // 0번이면 키 칸이 저절로 열림

      await tester.enterText(find.byType(TextField).last, 'What is 한라봉?');
      await tester.pump();
      await tester.tap(find.byTooltip(t.t('chat.send')));
      await tester.pumpAndSettle();
      expect(find.text(t.t('chat.freeUsedUp')), findsOneWidget);

      final keyField = find.widgetWithText(TextField, t.t('chat.keyPlaceholder'));
      await tester.enterText(keyField, 'short');
      await tester.pump();
      await tester.tap(find.text(t.t('chat.keySave')));
      await tester.pumpAndSettle();
      expect(find.text(t.t('chat.keyBadShape')), findsOneWidget);
      expect(aiKey.hasKey, isFalse);

      await tester.enterText(keyField, ' $userKey ');
      await tester.pump();
      await tester.tap(find.text(t.t('chat.keySave')));
      await tester.pumpAndSettle();
      expect(aiKey.key, userKey);
      expect(find.text(t.t('chat.usingOwnKey')), findsOneWidget);
      expect(find.text(AiKeyStore.mask(userKey)), findsOneWidget);
      expect(find.text(userKey), findsNothing); // 키 전체는 화면에 그리지 않음

      await tester.tap(find.text(t.t('chat.keyRemove')));
      await tester.pumpAndSettle();
      expect(aiKey.hasKey, isFalse);
    });
  });
}
