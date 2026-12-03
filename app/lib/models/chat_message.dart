/// 한국어 도우미 챗봇에서 주고받은 말 한 개 (docs/api.md 의 POST /chat messages 항목).
class ChatMessage {
  final String role; // user(나) · assistant(도우미)
  final String text;

  const ChatMessage({required this.role, required this.text});

  bool get isUser => role == 'user';
}

/// POST /chat 의 답(docs/api.md): 답 글 · 어떤 키로 물었는지(server · user) · 남은 무료 질문 수.
class ChatAnswer {
  const ChatAnswer({required this.reply, required this.keySource, required this.freeLeft});

  final String reply;
  final String keySource;
  final int freeLeft;

  factory ChatAnswer.fromJson(Map<String, dynamic> json) => ChatAnswer(
        reply: json['reply'] as String,
        keySource: json['key_source'] as String,
        freeLeft: json['free_left'] as int,
      );
}
