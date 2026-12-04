import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../auth/ai_key_store.dart';
import '../../controllers/chat_controller.dart';
import '../../screens/privacy_screen.dart';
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

/// 대화 창: 제목 · (로그인 뒤) 남은 무료 횟수 · 소개 · (로그인 전) 구글 로그인 · (첫 로그인 뒤) 개인정보 동의 카드 ·
/// (처음엔) 보기 질문 · 나눈 말 · 기다리는 중 / 실패 · 본인 키 칸 · 동의 철회 · 입력 칸 · AI 안내. 웹 ChatHelper 와 같은 흐름입니다.
/// 웹은 동의 창을 화면 가운데 띄우고, 앱은 로그인한 이 창 안에 카드로 보여 줍니다(로그인도 이 창에서 하므로).
class ChatSheet extends StatefulWidget {
  const ChatSheet({super.key, required this.controller});

  final ChatController controller;

  @override
  State<ChatSheet> createState() => _ChatSheetState();
}

class _ChatSheetState extends State<ChatSheet> {
  final _input = TextEditingController();
  final _scroll = ScrollController();
  bool _keyOpen = false; // 본인 키 칸을 직접 열었는지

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
                if (chat.loggedIn) _StatusRow(chat: chat, onToggleKey: () => setState(() => _keyOpen = !_keyOpen)),
                Expanded(
                  child: ListView(
                    controller: _scroll,
                    padding: const EdgeInsets.all(16),
                    children: [
                      Text(t.t('chat.lead'), style: TextStyle(color: palette.muted)),
                      const SizedBox(height: 12),
                      if (!chat.auth.configured) _Notice(text: t.t('chat.loginNotReady')),
                      if (chat.auth.configured && !chat.loggedIn) _SignInCard(onSignIn: chat.auth.signInWithGoogle),
                      if (chat.loggedIn && chat.consent == ConsentState.checking)
                        Row(children: [
                          const SizedBox.square(dimension: 16, child: CircularProgressIndicator(strokeWidth: 2)),
                          const SizedBox(width: 8),
                          Text(t.t('privacy.inChat.checking'), style: TextStyle(color: palette.muted)),
                        ]),
                      if (chat.loggedIn && (chat.consent == ConsentState.needed || chat.consent == ConsentState.stale))
                        ConsentCard(chat: chat, lang: scope.lang),
                      if (chat.loggedIn && chat.consent == ConsentState.error) ...[
                        _Notice(text: t.t('privacy.consent.failed')),
                        Align(
                          alignment: Alignment.centerLeft,
                          child: TextButton(onPressed: chat.refreshConsent, child: Text(t.t('privacy.inChat.giveConsent'))),
                        ),
                      ],
                      if (chat.canAsk && chat.messages.isEmpty)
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
                      if (chat.error != null) _Notice(text: t.t(chatErrorTextKey(chat.error!))),
                      // 본인 키 칸은 대화 맨 아래 — "아래에 키를 넣으세요" 안내와 맞게(웹과 같음)
                      if (chat.canAsk && (_keyOpen || chat.needsKeyPanel)) _KeyPanel(store: chat.aiKey),
                      // 동의 철회 · 처리방침 — 상태 줄은 좁은 폰에서 넘치므로 대화 맨 아래에 작게 둡니다.
                      if (chat.canAsk)
                        Wrap(
                          spacing: 4,
                          children: [
                            TextButton(
                              onPressed: () => _confirmWithdraw(context, chat),
                              child: Text(t.t('privacy.inChat.withdraw'), style: TextStyle(fontSize: 12, color: palette.muted)),
                            ),
                            TextButton(
                              onPressed: () => PrivacyScreen.open(context, scope.lang),
                              child: Text(t.t('privacy.link'), style: TextStyle(fontSize: 12, color: palette.muted)),
                            ),
                          ],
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
                              enabled: chat.canAsk,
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
                              onPressed: chat.canAsk && canSendChat(_input.text, chat.busy) ? _send : null,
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

/// 안내 · 실패 문구 상자.
class _Notice extends StatelessWidget {
  const _Notice({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    final palette = ForeignerScope.of(context).palette;
    return Container(
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        border: Border.all(color: palette.line),
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: Text(text, style: TextStyle(color: palette.muted)),
    );
  }
}

/// 로그인 전: 무료 3번 안내 + 구글 로그인 버튼. 로그인은 브라우저에서 하고 앱으로 돌아옵니다(딥링크).
class _SignInCard extends StatelessWidget {
  const _SignInCard({required this.onSignIn});

  final Future<void> Function() onSignIn;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: scope.palette.sand,
        border: Border.all(color: scope.palette.line),
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(scope.t.t('chat.signInLead')),
          const SizedBox(height: 12),
          FilledButton.icon(onPressed: onSignIn, icon: const Icon(Icons.login), label: Text(scope.t.t('chat.signIn'))),
        ],
      ),
    );
  }
}

/// 로그인 뒤 창 위 한 줄: 남은 무료 횟수(또는 본인 키 사용 중) · 키 칸 열기 · 로그아웃.
class _StatusRow extends StatelessWidget {
  const _StatusRow({required this.chat, required this.onToggleKey});

  final ChatController chat;
  final VoidCallback onToggleKey;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final left = chat.freeLeft;
    final status = chat.aiKey.hasKey ? t.t('chat.usingOwnKey') : (left == null ? '' : fillCount(t.t('chat.freeLeft'), left));
    final small = TextStyle(fontSize: 12, color: scope.palette.muted);
    return Container(
      color: scope.palette.sand,
      padding: const EdgeInsets.symmetric(horizontal: 12),
      child: Row(
        children: [
          Flexible(child: Text(status, style: small.copyWith(fontWeight: FontWeight.w700, color: AppColors.ink))),
          TextButton.icon(
            onPressed: onToggleKey,
            icon: const Icon(Icons.key, size: 16),
            label: Text(t.t('chat.keyTitle'), style: small),
          ),
          const Spacer(),
          TextButton(onPressed: chat.auth.signOut, child: Text(t.t('chat.signOut'), style: small)),
        ],
      ),
    );
  }
}

/// 본인 Gemini 키 넣기 · 지우기. 키는 이 기기 보안 저장소에만 두고, 화면에는 앞뒤 4글자만 보여 줍니다.
class _KeyPanel extends StatefulWidget {
  const _KeyPanel({required this.store});

  final AiKeyStore store;

  @override
  State<_KeyPanel> createState() => _KeyPanelState();
}

class _KeyPanelState extends State<_KeyPanel> {
  final _field = TextEditingController();
  bool _badShape = false;

  @override
  void dispose() {
    _field.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    // 붙여 넣을 때 섞인 빈칸 · 줄바꿈은 지웁니다(웹과 같음).
    // 모양이 틀리거나 저장이 안 되면 화면 언어의 안내를 보여 줍니다(store 의 한국어 까닭은 쓰지 않음).
    final failed = await widget.store.save(_field.text.replaceAll(RegExp(r'\s+'), ''));
    if (!mounted) return;
    setState(() => _badShape = failed != null);
    if (failed == null) _field.clear();
  }

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final store = widget.store;
    final small = TextStyle(fontSize: 12, color: scope.palette.muted);
    return Container(
      margin: const EdgeInsets.only(top: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: scope.palette.sand,
        border: Border.all(color: scope.palette.line),
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            Icon(Icons.key, size: 18, color: scope.palette.primary),
            const SizedBox(width: 6),
            Text(t.t('chat.keyTitle'), style: const TextStyle(fontWeight: FontWeight.w700)),
          ]),
          const SizedBox(height: 4),
          Text(t.t('chat.keyHelp'), style: small),
          const SizedBox(height: 8),
          if (store.hasKey)
            Row(children: [
              Text(store.masked ?? '', style: const TextStyle(fontFamily: 'monospace')),
              TextButton(onPressed: store.clear, child: Text(t.t('chat.keyRemove'))),
            ])
          else
            Row(children: [
              Expanded(
                child: TextField(
                  controller: _field,
                  obscureText: true,
                  autocorrect: false,
                  enableSuggestions: false,
                  decoration: InputDecoration(hintText: t.t('chat.keyPlaceholder'), isDense: true),
                  onSubmitted: (_) => _save(),
                ),
              ),
              const SizedBox(width: 8),
              ListenableBuilder(
                listenable: _field,
                builder: (context, _) => FilledButton(
                  onPressed: _field.text.trim().isEmpty ? null : _save,
                  child: Text(t.t('chat.keySave')),
                ),
              ),
            ]),
          if (_badShape) Padding(padding: const EdgeInsets.only(top: 6), child: Text(t.t('chat.keyBadShape'), style: small)),
          TextButton(
            style: TextButton.styleFrom(padding: EdgeInsets.zero),
            onPressed: () => launchUrl(Uri.parse('https://aistudio.google.com/apikey'), mode: LaunchMode.externalApplication),
            child: Text(t.t('chat.keyGet')),
          ),
        ],
      ),
    );
  }
}

/// 동의 철회 전에 한 번 묻습니다. 철회하면 다시 동의할 때까지 도우미를 쓸 수 없습니다.
Future<void> _confirmWithdraw(BuildContext context, ChatController chat) async {
  final t = ForeignerScope.of(context).t;
  final ok = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      content: Text(t.t('privacy.inChat.withdrawConfirm')),
      actions: [
        TextButton(onPressed: () => Navigator.of(context).pop(false), child: Text(t.t('chat.close'))),
        TextButton(onPressed: () => Navigator.of(context).pop(true), child: Text(t.t('privacy.inChat.withdraw'))),
      ],
    ),
  );
  if (ok == true) await chat.withdrawConsent();
}

/// 개인정보 수집 · 이용 동의 카드(웹 ConsentDialog 와 같은 내용): 표 · 전문 보기 · 필수 두 칸 · 동의 안 함(로그아웃) · 동의하고 계속.
class ConsentCard extends StatefulWidget {
  const ConsentCard({super.key, required this.chat, required this.lang});

  final ChatController chat;
  final String lang;

  @override
  State<ConsentCard> createState() => _ConsentCardState();
}

class _ConsentCardState extends State<ConsentCard> {
  bool _collect = false;
  bool _transfer = false;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final palette = scope.palette;
    final chat = widget.chat;
    final stale = chat.consent == ConsentState.stale;
    final small = TextStyle(fontSize: 13, color: palette.muted);
    // 바탕색은 Material 로 칠합니다(체크 칸 줄의 눌림 효과가 색 상자에 가려지지 않게).
    return Material(
      color: palette.sand,
      shape: RoundedRectangleBorder(side: BorderSide(color: Theme.of(context).dividerColor), borderRadius: BorderRadius.circular(16)),
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(children: [
              Icon(Icons.verified_user_outlined, color: palette.primary),
              const SizedBox(width: 8),
              Expanded(child: Text(t.t('privacy.consent.title'), style: const TextStyle(fontWeight: FontWeight.w800))),
            ]),
            const SizedBox(height: 4),
            Text(fillVersion(t.t('privacy.version'), chat.consentVersion), style: small.copyWith(fontSize: 11)),
            const SizedBox(height: 8),
            Text(t.t('privacy.consent.lead')),
            const SizedBox(height: 8),
            for (final row in t.consentRows())
              Padding(
                padding: const EdgeInsets.only(bottom: 6),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(row.label, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                    Text(row.value, style: small),
                  ],
                ),
              ),
            Align(
              alignment: Alignment.centerLeft,
              child: TextButton.icon(
                onPressed: () => PrivacyScreen.open(context, widget.lang),
                icon: const Icon(Icons.open_in_new, size: 16),
                label: Text(t.t('privacy.consent.viewFull')),
              ),
            ),
            CheckboxListTile(
              value: _collect,
              onChanged: (v) => setState(() => _collect = v ?? false),
              controlAffinity: ListTileControlAffinity.leading,
              contentPadding: EdgeInsets.zero,
              dense: true,
              title: Text(t.t('privacy.consent.agreeCollect')),
            ),
            CheckboxListTile(
              value: _transfer,
              onChanged: (v) => setState(() => _transfer = v ?? false),
              controlAffinity: ListTileControlAffinity.leading,
              contentPadding: EdgeInsets.zero,
              dense: true,
              title: Text(t.t('privacy.consent.agreeTransfer')),
            ),
            if (stale || chat.consentFailed) _Notice(text: t.t(stale ? 'privacy.consent.stale' : 'privacy.consent.failed')),
            const SizedBox(height: 8),
            FilledButton(
              onPressed: canAgreeConsent(_collect, _transfer, chat.consentSaving) && !stale ? chat.agreeConsent : null,
              child: Text(t.t(chat.consentSaving ? 'privacy.consent.saving' : 'privacy.consent.agree')),
            ),
            const SizedBox(height: 4),
            OutlinedButton(onPressed: chat.declineConsent, child: Text(t.t('privacy.consent.decline'))),
            const SizedBox(height: 8),
            Text(t.t('privacy.sample'), style: small.copyWith(fontSize: 11)),
          ],
        ),
      ),
    );
  }
}
