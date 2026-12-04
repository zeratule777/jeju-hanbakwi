import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../brand.dart';
import '../foreigner/foreigner_content.dart';
import '../theme.dart';
import '../widgets/foreigner/backdrop.dart';
import '../widgets/foreigner/idea_board.dart';
import '../widgets/foreigner/open_link.dart';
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
                        // 휴대폰 폭에는 왼쪽 메뉴(서비스 이름이 있는 곳)가 없어, 웹 머리글처럼 맨 위에 이름을 둔다.
                        if (MediaQuery.sizeOf(context).width < 768) ...[
                          const Text(Brand.name,
                              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.primary)),
                          const SizedBox(height: 12),
                        ],
                        Align(
                          alignment: Alignment.centerLeft,
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                            decoration: BoxDecoration(
                              color: AppColors.primary.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(AppRadius.pill),
                            ),
                            child: Text(hub['kicker']!,
                                style: const TextStyle(color: AppColors.primaryDark, fontWeight: FontWeight.w700, fontSize: 13)),
                          ),
                        ),
                        const SizedBox(height: 10),
                        Text(hub['title']!, style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: AppColors.ink, height: 1.25)),
                        const SizedBox(height: 8),
                        Text(hub['lead']!, style: TextStyle(fontSize: 15, color: muted, height: 1.5)),
                        const SizedBox(height: 20),
                        Text(hub['langsTitle']!, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                        const SizedBox(height: 10),
                        LayoutBuilder(
                          builder: (context, box) {
                            final columns = box.maxWidth >= 640 ? 2 : 1;
                            final width = (box.maxWidth - (columns - 1) * 12) / columns;
                            return Wrap(
                              spacing: 12,
                              runSpacing: 12,
                              children: [
                                for (final lang in content.foreignLangs)
                                  SizedBox(width: width, child: LangCardTile(lang: lang, content: content)),
                              ],
                            );
                          },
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

/// 언어 카드 한 장: 사진(아래로 어둡게) 위에 그 언어 이름 · 인사 · 누가 읽는지 · 시작 버튼.
class LangCardTile extends StatelessWidget {
  const LangCardTile({super.key, required this.lang, required this.content});
  final String lang;
  final ForeignerContent content;

  @override
  Widget build(BuildContext context) {
    final card = content.langCard(lang);
    final color = LangPalette.of(lang).primary;
    return Card(
      child: InkWell(
        onTap: () => ForeignerScreen.open(context, lang),
        child: SizedBox(
          height: 190,
          child: Stack(
            fit: StackFit.expand,
            children: [
              Image.asset(card.photo, fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: color)),
              const DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [Color(0x11000000), Color(0xCC000000)],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    Text(content.nativeName(lang),
                        style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w800)),
                    Text(card.greeting, style: const TextStyle(color: Colors.white, fontSize: 15)),
                    Text(card.who, style: const TextStyle(color: Colors.white70, fontSize: 12)),
                    const SizedBox(height: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                      decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(AppRadius.pill)),
                      child: Text('${card.cta}  →',
                          style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 13)),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
