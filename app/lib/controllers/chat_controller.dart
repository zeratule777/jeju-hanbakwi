import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../auth/ai_key_store.dart';
import '../auth/auth_service.dart';
import '../models/chat_message.dart';
import 'safe_notifier.dart';

// ---- 계산(순수 함수). 웹 web/src/lib/chat.ts 와 같은 규칙입니다. ----

/// 서버가 받는 질문 · 도우미의 지난 답의 최대 길이와 지난 말 개수(docs/api.md). 넘기면 서버가 422 로 막습니다.
const chatMaxChars = 500;
const chatAnswerMax = 4000;
const chatHistory = 12;

/// 보낼 수 있는 질문인지: 비어 있지 않고, 너무 길지 않고, 답을 기다리는 중이 아님.
bool canSendChat(String text, bool busy) {
  final length = text.trim().length;
  return !busy && length > 0 && length <= chatMaxChars;
}

/// 서버에 보낼 지난 말: 최근 [chatHistory] 개만(AI 비용), 사람 말로 시작하게, 긴 답은 받는 길이까지.
List<ChatMessage> historyToSend(List<ChatMessage> messages) {
  final recent = messages.length > chatHistory ? messages.sublist(messages.length - chatHistory) : [...messages];
  while (recent.isNotEmpty && !recent.first.isUser) {
    recent.removeAt(0);
  }
  return [
    for (final m in recent)
      m.isUser || m.text.length <= chatAnswerMax ? m : ChatMessage(role: m.role, text: m.text.substring(0, chatAnswerMax)),
  ];
}

/// 실패 까닭(웹 chatErrorKind 와 같음): 401 다시 로그인 · 402 무료 3번 다 씀 · 400 본인 키 틀림 ·
/// 429 너무 빠름 · 503 서버에 AI 키 없음(쉬는 중) · 그 밖(502 · 연결 실패 · 시간 초과)은 잠깐 실패.
enum ChatError { login, freeUsedUp, badKey, tooMany, unavailable, failed }

const _errorByStatus = {
  401: ChatError.login,
  402: ChatError.freeUsedUp,
  400: ChatError.badKey,
  429: ChatError.tooMany,
  503: ChatError.unavailable,
};

ChatError chatErrorOf(int? statusCode) => _errorByStatus[statusCode] ?? ChatError.failed;

/// 문구 묶음(chat.*)에서 실패 까닭에 맞는 문구의 이름.
String chatErrorTextKey(ChatError error) => switch (error) {
      ChatError.login => 'chat.needLogin',
      ChatError.freeUsedUp => 'chat.freeUsedUp',
      ChatError.badKey => 'chat.badKey',
      ChatError.tooMany => 'chat.tooMany',
      ChatError.unavailable => 'chat.unavailable',
      ChatError.failed => 'chat.failed',
    };

/// 남은 무료 횟수 문구의 {n} 을 숫자로 채웁니다(웹 fillCount 와 같음).
String fillCount(String template, int n) => template.replaceAll('{n}', '$n');

/// 한국어 도우미 챗봇의 상태: 나눈 말 · 기다리는 중 · 실패 까닭.
/// 서버는 대화를 저장하지 않으므로 지난 말은 여기서 들고 있다가 매번 함께 보냅니다.
/// 여행자 화면이 이 컨트롤러를 가지고 있어, 대화 창을 닫았다 열어도 나눈 말이 남습니다.
/// 구글 로그인(auth) 뒤 처음 3번은 무료, 그 뒤에는 이 기기에만 저장한 본인 키(aiKey)로 묻습니다.
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api, required this.lang, required this.auth, required this.aiKey}) {
    auth.addListener(_onAuthChanged);
    aiKey.addListener(notifyListeners);
    _onAuthChanged();
  }

  final ApiClient api;
  final String lang; // 답할 언어: ko · en · zh · zht · ja
  final AuthService auth;
  final AiKeyStore aiKey;

  List<ChatMessage> messages = [];
  bool busy = false;
  ChatError? error;

  /// 남은 무료 질문 수. 아직 모르면 null.
  int? freeLeft;

  bool get loggedIn => auth.loggedIn;

  /// 본인 키 칸을 보여 줄 때: 무료를 다 썼거나, 키를 이미 넣었거나, 키가 틀렸을 때(웹과 같음).
  bool get needsKeyPanel => loggedIn && (freeLeft == 0 || aiKey.hasKey || error == ChatError.badKey);

  String? _lastToken;

  // 로그인하면 남은 횟수를 묻고, 로그아웃하면 지웁니다. 토큰 갱신(같은 사람)에는 다시 묻지 않습니다.
  void _onAuthChanged() {
    final token = auth.accessToken;
    final changedUser = (token == null) != (_lastToken == null);
    _lastToken = token;
    if (token == null) {
      freeLeft = null;
    } else if (changedUser || freeLeft == null) {
      refreshFreeLeft();
    }
    notifyListeners();
  }

  /// 남은 무료 횟수를 서버에 묻습니다. 실패해도 묻기는 그대로 됩니다(창 위 숫자만 안 보임).
  Future<void> refreshFreeLeft() async {
    final token = auth.accessToken;
    if (token == null) return;
    try {
      final left = await api.chatFreeLeft(token);
      if (isDisposed) return;
      freeLeft = left;
      notifyListeners();
    } on ApiException {
      // 숫자만 못 보여 줄 뿐이라 넘깁니다.
    }
  }

  /// 질문을 보내고 답을 기다립니다. 성공하면 true.
  /// 실패하면 그 질문을 대화에서 빼고 false — 화면은 입력 칸에 질문을 남겨 다시 보낼 수 있게 합니다.
  Future<bool> send(String text) async {
    final question = text.trim();
    if (!canSendChat(question, busy)) return false;
    final token = auth.accessToken;
    if (token == null) {
      error = ChatError.login;
      notifyListeners();
      return false;
    }
    final before = messages;
    final asked = [...messages, ChatMessage(role: 'user', text: question)];
    messages = asked; // 답을 기다리는 동안에도 내 질문이 바로 보이게
    busy = true;
    error = null;
    notifyListeners();
    try {
      final answer = await api.chat(lang, historyToSend(asked), token: token, userKey: aiKey.key);
      if (isDisposed) return false;
      messages = [...asked, ChatMessage(role: 'assistant', text: answer.reply)];
      freeLeft = answer.freeLeft;
      return true;
    } on ApiException catch (e) {
      if (isDisposed) return false;
      messages = before;
      error = chatErrorOf(e.statusCode);
      if (error == ChatError.freeUsedUp) freeLeft = 0;
      return false;
    } finally {
      busy = false;
      notifyListeners();
    }
  }

  @override
  void dispose() {
    auth.removeListener(_onAuthChanged);
    aiKey.removeListener(notifyListeners);
    super.dispose();
  }
}
