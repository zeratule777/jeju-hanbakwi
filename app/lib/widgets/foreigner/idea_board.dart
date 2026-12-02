import 'package:flutter/material.dart';

import '../../foreigner/foreigner_content.dart';
import '../../foreigner/foreigner_logic.dart';
import '../../theme.dart';

/// 웹 아이디어 카드의 icon 이름 → 앱 아이콘
IconData ideaIcon(String name) => switch (name) {
      'show' => Icons.badge_outlined,
      'menu' => Icons.restaurant_menu,
      'phrase' => Icons.chat_bubble_outline,
      'zones' => Icons.map_outlined,
      'landmark' => Icons.place_outlined,
      'safety' => Icons.health_and_safety_outlined,
      _ => Icons.lightbulb_outline,
    };

/// 홈의 '개선 아이디어': 분류 칩(전체 · 언어 장벽 · 낯선 지리) + 옆으로 넘기는 카드.
class IdeaBoard extends StatefulWidget {
  const IdeaBoard({super.key, required this.content});
  final ForeignerContent content;

  @override
  State<IdeaBoard> createState() => _IdeaBoardState();
}

class _IdeaBoardState extends State<IdeaBoard> {
  String _filter = 'all';

  @override
  Widget build(BuildContext context) {
    final labels = widget.content.categoryLabel;
    final ideas = filterIdeas(widget.content.ideas, _filter);
    final scheme = Theme.of(context).colorScheme;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Wrap(
          spacing: 6,
          children: [
            for (final key in const ['all', 'language', 'geography'])
              ChoiceChip(
                label: Text(labels[key] ?? key),
                selected: _filter == key,
                onSelected: (_) => setState(() => _filter = key),
              ),
          ],
        ),
        const SizedBox(height: 10),
        if (ideas.isEmpty)
          Text(widget.content.foreignerText['ideasEmpty']!)
        else
          SizedBox(
            height: 300,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: ideas.length,
              separatorBuilder: (_, _) => const SizedBox(width: 12),
              itemBuilder: (context, i) {
                final idea = ideas[i];
                return SizedBox(
                  width: 270,
                  child: Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Icon(ideaIcon(idea.icon), color: scheme.primary),
                              const SizedBox(width: 8),
                              Text(labels[idea.category] ?? idea.category,
                                  style: TextStyle(fontSize: 12, color: scheme.secondary, fontWeight: FontWeight.w700)),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Text(idea.title, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: AppColors.ink)),
                          const SizedBox(height: 6),
                          // 카드 높이는 같게 두고, 글이 길거나 글자를 크게 키운 폰이면 카드 안에서 위아래로 밀어 봅니다.
                          Expanded(
                            child: SingleChildScrollView(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(idea.problem, style: TextStyle(fontSize: 13, color: scheme.onSurfaceVariant)),
                                  const SizedBox(height: 4),
                                  Text(idea.solution, style: const TextStyle(fontSize: 13, height: 1.4)),
                                  const SizedBox(height: 6),
                                  for (final h in idea.how) Text('· $h', style: const TextStyle(fontSize: 12, height: 1.4)),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
          ),
      ],
    );
  }
}
