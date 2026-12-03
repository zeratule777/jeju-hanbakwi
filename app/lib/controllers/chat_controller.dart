import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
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

/// 실패 까닭: 503 은 서버에 AI 키가 없음(쉬는 중), 그 밖(502 · 연결 실패 · 시간 초과)은 잠깐 실패.
enum ChatError { unavailable, failed }

ChatError chatErrorOf(int? statusCode) => statusCode == 503 ? ChatError.unavailable : ChatError.failed;

/// 한국어 도우미 챗봇의 상태: 나눈 말 · 기다리는 중 · 실패 까닭.
/// 서버는 대화를 저장하지 않으므로 지난 말은 여기서 들고 있다가 매번 함께 보냅니다.
/// 여행자 화면이 이 컨트롤러를 가지고 있어, 대화 창을 닫았다 열어도 나눈 말이 남습니다.
class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController({required this.api, required this.lang});

  final ApiClient api;
  final String lang; // 답할 언어: ko · en · zh · zht · ja

  List<ChatMessage> messages = [];
  bool busy = false;
  ChatError? error;

  /// 질문을 보내고 답을 기다립니다. 성공하면 true.
  /// 실패하면 그 질문을 대화에서 빼고 false — 화면은 입력 칸에 질문을 남겨 다시 보낼 수 있게 합니다.
  Future<bool> send(String text) async {
    final question = text.trim();
    if (!canSendChat(question, busy)) return false;
    final before = messages;
    final asked = [...messages, ChatMessage(role: 'user', text: question)];
    messages = asked; // 답을 기다리는 동안에도 내 질문이 바로 보이게
    busy = true;
    error = null;
    notifyListeners();
    try {
      final reply = await api.chat(lang, historyToSend(asked));
      if (isDisposed) return false;
      messages = [...asked, ChatMessage(role: 'assistant', text: reply)];
      return true;
    } on ApiException catch (e) {
      if (isDisposed) return false;
      messages = before;
      error = chatErrorOf(e.statusCode);
      return false;
    } finally {
      busy = false;
      notifyListeners();
    }
  }
}
