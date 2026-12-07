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

/// 실패 까닭(웹 chatErrorKind 와 같음): 401 다시 로그인 · 403 개인정보 동의 없음 · 402 오늘 무료 횟수 다 씀 · 400 본인 키 틀림 ·
/// 429 너무 빠름 · 423 관리자가 이용 정지(동의 창 대신 정지 안내) · 503 서버에 AI 키 없음(쉬는 중) · 그 밖(502 · 연결 실패 · 시간 초과)은 잠깐 실패.
enum ChatError { login, consent, freeUsedUp, badKey, tooMany, suspended, unavailable, failed }

const _errorByStatus = {
  401: ChatError.login,
  403: ChatError.consent,
  402: ChatError.freeUsedUp,
  400: ChatError.badKey,
  429: ChatError.tooMany,
  423: ChatError.suspended,
  503: ChatError.unavailable,
};

ChatError chatErrorOf(int? statusCode) => _errorByStatus[statusCode] ?? ChatError.failed;

/// 문구 묶음(chat.*)에서 실패 까닭에 맞는 문구의 이름.
String chatErrorTextKey(ChatError error) => switch (error) {
      ChatError.login => 'chat.needLogin',
      ChatError.consent => 'privacy.inChat.needConsent',
      ChatError.freeUsedUp => 'chat.freeUsedUp',
      ChatError.badKey => 'chat.badKey',
      ChatError.tooMany => 'chat.tooMany',
      ChatError.suspended => 'chat.suspended',
      ChatError.unavailable => 'chat.unavailable',
      ChatError.failed => 'chat.failed',
    };

/// 남은 무료 횟수 문구의 {n} 을 숫자로 채웁니다(웹 fillCount 와 같음).
String fillCount(String template, int n) => template.replaceAll('{n}', '$n');

/// 개인정보 동의 상태(웹 lib/consent.ts 의 ConsentState 와 같음).
/// checking 확인 중 · needed 동의 카드 · agreed 챗봇 사용 가능 · stale 앱의 동의서가 서버보다 옛것 · error 서버에 닿지 못함
enum ConsentState { checking, needed, agreed, stale, error }

/// 서버 응답 → 상태. 서버의 지금 버전이 앱의 버전과 다르면(앱이 옛것) 동의를 받을 수 없으니 stale.
ConsentState consentStateOf(ConsentStatus status, String appVersion) {
  if (status.version != appVersion) return ConsentState.stale;
  return status.agreed ? ConsentState.agreed : ConsentState.needed;
}

/// 필수 두 칸(수집 · 이용, 국외 이전)을 모두 골라야 '동의하고 계속'을 누를 수 있습니다.
bool canAgreeConsent(bool collect, bool transfer, bool saving) => collect && transfer && !saving;

/// 문구 안의 {v} 를 동의서 버전으로 바꿉니다(웹 fillVersion 과 같음).
String fillVersion(String template, String version) => template.replaceAll('{v}', version);

/// 한국어 도우미 챗봇의 상태: 나눈 말 · 기다리는 중 · 실패 까닭.
/// 서버는 대화를 저장하지 않으므로 지난 말은 여기서 들고 있다가 매번 함께 보냅니다.
/// 여행자 화면이 이 컨트롤러를 가지고 있어, 대화 창을 닫았다 열어도 나눈 말이 남습니다.
/// 구글 로그인(auth) 뒤 처음 3번은 무료, 그 뒤에는 이 기기에만 저장한 본인 키(aiKey)로 묻습니다.
/// 로그인한 사람은 지금 버전([consentVersion])의 개인정보 수집 · 이용에 동의해야 물을 수 있습니다(서버도 403 으로 막음).
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api, required this.lang, required this.auth, required this.aiKey, required this.consentVersion}) {
    auth.addListener(_onAuthChanged);
    aiKey.addListener(notifyListeners);
    _onAuthChanged();
  }

  final ApiClient api;
  final String lang; // 답할 언어: ko · en · zh · zht · ja
  final AuthService auth;
  final AiKeyStore aiKey;
  final String consentVersion; // 앱이 보여 주는 동의서 버전(foreigner.json 의 consentVersion)

  List<ChatMessage> messages = [];
  bool busy = false;
  ChatError? error;

  /// 남은 무료 질문 수. 아직 모르면 null.
  int? freeLeft;

  bool get loggedIn => auth.loggedIn;

  /// 개인정보 동의 상태 · 저장 중 · 저장(또는 철회) 실패
  ConsentState consent = ConsentState.checking;
  bool consentSaving = false;
  bool consentFailed = false;

  /// 물을 수 있는지: 로그인했고 지금 버전에 동의함.
  bool get canAsk => loggedIn && consent == ConsentState.agreed;

  /// 본인 키 칸을 보여 줄 때: 무료를 다 썼거나, 키를 이미 넣었거나, 키가 틀렸을 때(웹과 같음).
  bool get needsKeyPanel => canAsk && (freeLeft == 0 || aiKey.hasKey || error == ChatError.badKey);

  String? _lastToken;

  // 로그인하면 남은 횟수를 묻고, 로그아웃하면 지웁니다. 토큰 갱신(같은 사람)에는 다시 묻지 않습니다.
  void _onAuthChanged() {
    final token = auth.accessToken;
    final changedUser = (token == null) != (_lastToken == null);
    _lastToken = token;
    if (token == null) {
      freeLeft = null;
      consent = ConsentState.checking;
    } else if (changedUser || freeLeft == null) {
      refreshFreeLeft();
      refreshConsent();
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

  /// 지금 버전 동의를 했는지 서버에 묻습니다. 서버가 꺼져 있으면 error(화면은 다시 확인 단추).
  Future<void> refreshConsent() async {
    final token = auth.accessToken;
    if (token == null) return;
    consent = ConsentState.checking;
    notifyListeners();
    try {
      final status = await api.getConsent(token);
      if (isDisposed) return;
      consent = consentStateOf(status, consentVersion);
    } on ApiException {
      if (isDisposed) return;
      consent = ConsentState.error;
    }
    notifyListeners();
  }

  /// 필수 두 칸을 고른 뒤 '동의하고 계속'. 앱이 보여 준 버전을 보냅니다.
  Future<void> agreeConsent() async {
    final token = auth.accessToken;
    if (token == null) return;
    consentSaving = true;
    consentFailed = false;
    notifyListeners();
    try {
      final status = await api.agreeConsent(token, consentVersion);
      if (isDisposed) return;
      consent = consentStateOf(status, consentVersion);
      error = null;
    } on ApiException catch (e) {
      if (isDisposed) return;
      if (e.statusCode == 409) {
        consent = ConsentState.stale;
      } else {
        consentFailed = true;
      }
    } finally {
      if (!isDisposed) {
        consentSaving = false;
        notifyListeners();
      }
    }
  }

  /// 동의 철회. 성공하면 다시 동의 카드가 나옵니다.
  Future<void> withdrawConsent() async {
    final token = auth.accessToken;
    if (token == null) return;
    try {
      await api.withdrawConsent(token);
      if (isDisposed) return;
      consent = ConsentState.needed;
    } on ApiException {
      if (isDisposed) return;
      consentFailed = true;
    }
    notifyListeners();
  }

  /// '동의 안 함' — 로그아웃합니다(챗봇만 못 쓰고 다른 화면은 그대로).
  Future<void> declineConsent() => auth.signOut();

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
      if (error == ChatError.consent) refreshConsent(); // 다른 곳에서 철회했으면 서버 기준으로 다시 확인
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
