import 'package:flutter/material.dart';

import '../../controllers/chat_controller.dart';
import '../../theme.dart';
import 'foreigner_scope.dart';

/// 한국어 도우미 챗봇 버튼(여행자 화면 오른쪽 아래). 누르면 아래에서 대화 창이 올라옵니다.
/// 웹의 ChatHelper 와 같은 동작이고, 앱에서는 다른 자세히 보기 창들처럼 아래 창으로 엽니다.
class ChatButton extends StatelessWidget {
  const ChatButton({super.key, required this.controller});

  final ChatController controller;

  @override
  Widget build(BuildContext context) {
    final t = ForeignerScope.of(context).t;
    return FloatingActionButton.extended(
      onPressed: () => openChatSheet(context, controller),
      icon: const Icon(Icons.contact_support_outlined),
      label: Text(t.t('chat.open')),
    );
  }
}

Future<void> openChatSheet(BuildContext context, ChatController controller) {
  final scope = ForeignerScope.of(context);
  final theme = Theme.of(context); // 아래 창은 화면 밖에 그려져 언어별 색 · 문구를 다시 넘겨 줍니다
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    showDragHandle: true,
    builder: (_) => Theme(
      data: theme,
      child: ForeignerScope(lang: scope.lang, content: scope.content, palette: scope.palette, child: ChatSheet(controller: controller)),
    ),
  );
}

/// 대화 창: 제목 · 소개 · (처음엔) 보기 질문 · 나눈 말 · 기다리는 중 / 쉬는 중 / 실패 · 입력 칸 · AI 안내.
class ChatSheet extends StatefulWidget {
  const ChatSheet({super.key, required this.controller});

  final ChatController controller;

  @override
  State<ChatSheet> createState() => _ChatSheetState();
}

class _ChatSheetState extends State<ChatSheet> {
  final _input = TextEditingController();
  final _scroll = ScrollController();

  @override
  void dispose() {
    _input.dispose();
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _send([String? text]) async {
    final question = text ?? _input.text;
    if (!canSendChat(question, widget.controller.busy)) return;
    _input.clear();
    _toBottom();
    final ok = await widget.controller.send(question);
    if (!mounted) return;
    // 실패하면 질문을 입력 칸에 돌려놓아, 고치거나 그대로 다시 보낼 수 있게 합니다(웹과 같음).
    if (!ok) _input.text = question;
    _toBottom();
  }

  void _toBottom() => WidgetsBinding.instance.addPostFrameCallback((_) {
        if (_scroll.hasClients) _scroll.jumpTo(_scroll.position.maxScrollExtent);
      });

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final palette = scope.palette;
    return Padding(
      // 키보드가 올라오면 입력 칸이 가려지지 않게 그만큼 띄웁니다.
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: SizedBox(
        height: MediaQuery.sizeOf(context).height * 0.85,
        child: ListenableBuilder(
          listenable: widget.controller,
          builder: (context, _) {
            final chat = widget.controller;
            return Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 8, 8),
                  child: Row(
                    children: [
                      Icon(Icons.contact_support_outlined, color: palette.primary),
                      const SizedBox(width: 8),
                      Expanded(child: Text(t.t('chat.title'), style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800))),
                      IconButton(tooltip: t.t('chat.close'), icon: const Icon(Icons.close), onPressed: () => Navigator.of(context).pop()),
                    ],
                  ),
                ),
                const Divider(height: 1),
                Expanded(
                  child: ListView(
                    controller: _scroll,
                    padding: const EdgeInsets.all(16),
                    children: [
                      Text(t.t('chat.lead'), style: TextStyle(color: palette.muted)),
                      const SizedBox(height: 12),
                      if (chat.messages.isEmpty)
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            for (final example in t.list('chat.examples'))
                              ActionChip(label: Text(example), onPressed: chat.busy ? null : () => _send(example)),
                          ],
                        ),
                      for (final message in chat.messages) _Bubble(text: message.text, mine: message.isUser, label: t.t(message.isUser ? 'chat.you' : 'chat.helper')),
                      if (chat.busy)
                        Padding(
                          padding: const EdgeInsets.only(top: 8),
                          child: Row(children: [
                            const SizedBox.square(dimension: 16, child: CircularProgressIndicator(strokeWidth: 2)),
                            const SizedBox(width: 8),
                            Text(t.t('chat.thinking'), style: TextStyle(color: palette.muted)),
                          ]),
                        ),
                      if (chat.error != null)
                        Container(
                          margin: const EdgeInsets.only(top: 8),
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            border: Border.all(color: palette.line),
                            borderRadius: BorderRadius.circular(AppRadius.card),
                          ),
                          child: Text(t.t(chat.error == ChatError.unavailable ? 'chat.unavailable' : 'chat.failed'), style: TextStyle(color: palette.muted)),
                        ),
                    ],
                  ),
                ),
                const Divider(height: 1),
                Padding(
                  padding: const EdgeInsets.fromLTRB(12, 8, 12, 8),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: TextField(
                              controller: _input,
                              maxLength: chatMaxChars,
                              minLines: 1,
                              maxLines: 3,
                              textInputAction: TextInputAction.send,
                              onSubmitted: (_) => _send(),
                              decoration: InputDecoration(hintText: t.t('chat.placeholder'), counterText: '', isDense: true),
                            ),
                          ),
                          const SizedBox(width: 8),
                          ListenableBuilder(
                            listenable: _input,
                            builder: (context, _) => IconButton.filled(
                              tooltip: t.t('chat.send'),
                              icon: const Icon(Icons.send),
                              onPressed: canSendChat(_input.text, chat.busy) ? _send : null,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(t.t('chat.disclaimer'), style: TextStyle(fontSize: 11, color: palette.muted)),
                    ],
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

/// 말풍선 하나. 내 말은 오른쪽 강조색, 도우미 말은 왼쪽 옅은 바탕.
class _Bubble extends StatelessWidget {
  const _Bubble({required this.text, required this.mine, required this.label});

  final String text;
  final bool mine;
  final String label; // 화면 읽기 프로그램용 이름(나 · 도우미)

  @override
  Widget build(BuildContext context) {
    final palette = ForeignerScope.of(context).palette;
    return Align(
      alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
      child: Semantics(
        label: label,
        child: Container(
          margin: const EdgeInsets.only(top: 8),
          constraints: BoxConstraints(maxWidth: MediaQuery.sizeOf(context).width * 0.8),
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
          decoration: BoxDecoration(
            color: mine ? palette.primary : palette.sand,
            border: mine ? null : Border.all(color: palette.line),
            borderRadius: BorderRadius.circular(AppRadius.card),
          ),
          child: SelectableText(text, style: TextStyle(color: mine ? Colors.white : AppColors.ink, height: 1.45)),
        ),
      ),
    );
  }
}
