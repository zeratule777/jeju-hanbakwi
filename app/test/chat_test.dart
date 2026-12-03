// 한국어 도우미 챗봇: 계산(웹 chat.ts 와 같은 규칙) · 서버 부르기 · 컨트롤러 · 대화 창.
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/app_scope.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/models/chat_message.dart';
import 'package:jeju_hanbakwi/screens/foreigner_screen.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/chat_helper.dart';

import 'support.dart';

final content = loadTestContent();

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

    test('chatErrorOf: 503 은 쉬는 중, 나머지는 잠깐 실패', () {
      expect(chatErrorOf(503), ChatError.unavailable);
      expect(chatErrorOf(502), ChatError.failed);
      expect(chatErrorOf(null), ChatError.failed);
    });

    test('다섯 언어 모두 챗봇 문구 · 보기 질문 셋', () {
      for (final lang in ['ko', 'en', 'zh', 'zht', 'ja']) {
        final t = content.messages(lang);
        for (final key in ['open', 'title', 'lead', 'close', 'placeholder', 'send', 'thinking', 'unavailable', 'failed', 'disclaimer']) {
          expect(t.t('chat.$key'), isNotEmpty, reason: '$lang chat.$key');
        }
        expect(t.list('chat.examples'), hasLength(3));
      }
    });
  });

  group('ApiClient.chat', () {
    http.Response json(Object body, [int status = 200]) =>
        http.Response.bytes(utf8.encode(jsonEncode(body)), status, headers: {'content-type': 'application/json; charset=utf-8'});

    test('POST /chat 에 언어와 지난 말을 보내고 답을 돌려준다', () async {
      late http.Request seen;
      final api = ApiClient(
        baseUrl: 'http://fake',
        client: MockClient((req) async {
          seen = req;
          return json({'reply': '몸국은 제주 국이에요'});
        }),
      );
      final reply = await api.chat('ja', [const ChatMessage(role: 'user', text: '몸국?')]);
      expect(reply, '몸국은 제주 국이에요');
      expect(seen.method, 'POST');
      expect(seen.url.path, '/chat');
      expect(jsonDecode(seen.body), {
        'lang': 'ja',
        'messages': [
          {'role': 'user', 'text': '몸국?'},
        ],
      });
    });

    test('503 은 상태 번호를 담은 ApiException, 연결 실패는 상태 번호 없음', () async {
      final busy = ApiClient(baseUrl: 'http://fake', client: MockClient((_) async => json({'detail': 'AI 키 없음'}, 503)));
      await expectLater(
        busy.chat('en', [const ChatMessage(role: 'user', text: 'hi')]),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 503)),
      );
      final down = ApiClient(baseUrl: 'http://fake', client: MockClient((_) async => throw http.ClientException('연결 거부')));
      await expectLater(
        down.chat('en', [const ChatMessage(role: 'user', text: 'hi')]),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', null)),
      );
    });
  });

  group('ChatController', () {
    test('보내면 내 말 → 답이 붙고, 지난 말을 함께 보낸다', () async {
      final api = FakeApi();
      final chat = ChatController(api: api, lang: 'en');
      expect(await chat.send('  몸국?  '), isTrue);
      expect(chat.messages.map((m) => m.role), ['user', 'assistant']);
      expect(chat.messages.first.text, '몸국?');
      await chat.send('맵나요?');
      expect(api.chatCalls.last.lang, 'en');
      expect(api.chatCalls.last.messages.map((m) => m.text), ['몸국?', api.chatReply, '맵나요?']);
      expect(chat.busy, isFalse);
    });

    test('실패하면 그 질문을 빼고 까닭을 남긴다(503 = 쉬는 중)', () async {
      final api = FakeApi()..chatStatus = 503;
      final chat = ChatController(api: api, lang: 'en');
      expect(await chat.send('몸국?'), isFalse);
      expect(chat.messages, isEmpty);
      expect(chat.error, ChatError.unavailable);
      api.chatStatus = null;
      expect(await chat.send('몸국?'), isTrue);
      expect(chat.error, isNull);
    });

    test('빈 질문은 보내지 않는다', () async {
      final api = FakeApi();
      expect(await ChatController(api: api, lang: 'en').send('  '), isFalse);
      expect(api.chatCalls, isEmpty);
    });
  });

  group('대화 창', () {
    Future<FakeApi> pumpScreen(WidgetTester tester, String lang) async {
      tester.view.physicalSize = const Size(900, 1400);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      final api = FakeApi();
      await tester.pumpWidget(AppScope(
        api: api,
        shell: ShellController(),
        content: content,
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
  });
}
