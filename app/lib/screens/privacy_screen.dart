import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/chat_controller.dart';

/// 개인정보 처리방침 화면. 로그인 없이 언제든 봅니다(여행자 화면 맨 아래 · 챗봇 동의 카드의 '전문 보기').
/// 글은 웹 원본(i18n privacy 묶음)을 foreigner.json 으로 받은 것이라 서버가 꺼져도 보입니다. 원본 문서는 docs/privacy.md.
class PrivacyScreen extends StatelessWidget {
  const PrivacyScreen({super.key, required this.lang});

  final String lang;

  /// 여행자 화면 · 챗봇 창에서 이 화면을 엽니다.
  static Future<void> open(BuildContext context, String lang) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => PrivacyScreen(lang: lang)));

  @override
  Widget build(BuildContext context) {
    final content = AppScope.of(context).content;
    final t = content.messages(lang);
    final textTheme = Theme.of(context).textTheme;
    final muted = Theme.of(context).colorScheme.onSurfaceVariant;
    return Scaffold(
      appBar: AppBar(title: Text(t.t('privacy.title'))),
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
          children: [
            Text(fillVersion(t.t('privacy.version'), content.consentVersion), style: TextStyle(color: muted)),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                border: Border.all(color: Theme.of(context).dividerColor),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(t.t('privacy.sample')),
            ),
            for (final section in t.privacySections()) ...[
              const SizedBox(height: 20),
              Text(section.title, style: textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
              const SizedBox(height: 6),
              for (final item in section.items)
                Padding(
                  padding: const EdgeInsets.only(bottom: 4),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('·  ', style: TextStyle(color: muted)),
                      Expanded(child: Text(item, style: TextStyle(color: muted, height: 1.45))),
                    ],
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }
}
