/// 한국어 도우미 챗봇에서 주고받은 말 한 개 (docs/api.md 의 POST /chat messages 항목).
class ChatMessage {
  final String role; // user(나) · assistant(도우미)
  final String text;

  const ChatMessage({required this.role, required this.text});

  bool get isUser => role == 'user';
}
