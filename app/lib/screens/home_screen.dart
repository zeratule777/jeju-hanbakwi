import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../theme.dart';
import '../widgets/foreigner/backdrop.dart';
import '../widgets/foreigner/idea_board.dart';
import '../widgets/foreigner/open_link.dart';
import '../widgets/passport_hub.dart';
import 'foreigner_screen.dart';

/// 홈 = 언어 고르기 (웹 / 와 같은 내용).
/// 감귤 무늬 바탕 위에 언어 카드 넷 → 한국어 견본 → 외국인이 겪는 불편 → 개선 아이디어 → 다음 단계.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final content = AppScope.of(context).content;
    final hub = content.hub;
    final text = content.foreignerText;
    final muted = LangPalette.home.muted;

    return Theme(
      data: buildTheme(LangPalette.home),
      child: Builder(
        builder: (context) => ColoredBox(
          color: LangPalette.home.sand,
          child: PatternBackdrop(
            pattern: patternFor('home'),
            color: AppColors.primary,
            child: SafeArea(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 32),
                child: Center(
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 960),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        // 여권: 표지(제주 말 인사) → 입국 도장 면. 앱은 스크롤이 편해 도장을 위에서 아래로 한 장씩.
                        PassportCover(content: content),
                        DecoratedBox(
                          decoration: const BoxDecoration(
                            color: AppColors.passportPage,
                            border: Border(top: BorderSide(color: AppColors.primary, width: 4)),
                            borderRadius: BorderRadius.vertical(bottom: Radius.circular(AppRadius.card)),
                          ),
                          child: Padding(
                            padding: const EdgeInsets.fromLTRB(16, 18, 16, 20),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                Text(hub['visasTitle']!,
                                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, letterSpacing: 1.5, color: muted)),
                                const SizedBox(height: 12),
                                for (final (i, lang) in content.foreignLangs.indexed) ...[
                                  if (i > 0) const SizedBox(height: 18),
                                  VisaStampTile(
                                    lang: lang,
                                    index: i,
                                    content: content,
                                    onTap: () => ForeignerScreen.open(context, lang),
                                  ),
                                ],
                              ],
                            ),
                          ),
                        ),
                        const SizedBox(height: 10),
                        Text(hub['statNote']!, style: TextStyle(fontSize: 12, color: muted, height: 1.45)),
                        const SizedBox(height: 10),
                        Align(
                          alignment: Alignment.centerLeft,
                          child: OutlinedButton.icon(
                            onPressed: () => ForeignerScreen.open(context, 'ko'),
                            icon: const Icon(Icons.translate),
                            label: Text(hub['koreanSample']!),
                          ),
                        ),
                        const SizedBox(height: 32),
                        SectionTitle(title: text['painsTitle']!, lead: hub['painsLead']!),
                        const SizedBox(height: 12),
                        for (final pain in content.pains)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: Card(
                              child: Padding(
                                padding: const EdgeInsets.all(16),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(content.categoryLabel[pain.category] ?? pain.category,
                                        style: const TextStyle(fontSize: 12, color: AppColors.secondary, fontWeight: FontWeight.w700)),
                                    const SizedBox(height: 4),
                                    Text(pain.title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                                    const SizedBox(height: 4),
                                    Text(pain.situation, style: TextStyle(fontSize: 14, color: muted, height: 1.45)),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        const SizedBox(height: 22),
                        SectionTitle(title: text['ideasTitle']!, lead: text['ideasLead']!),
                        const SizedBox(height: 12),
                        IdeaBoard(content: content),
                        const SizedBox(height: 32),
                        Text(text['nextTitle']!, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                        const SizedBox(height: 12),
                        for (final step in content.nextSteps)
                          ListTile(
                            contentPadding: EdgeInsets.zero,
                            leading: CircleAvatar(
                              radius: 16,
                              backgroundColor: AppColors.primary,
                              child: Text(step.step, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700)),
                            ),
                            title: Text(step.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                            subtitle: Text(step.body),
                          ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
