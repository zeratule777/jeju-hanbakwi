import 'package:flutter/material.dart';

import '../../foreigner/foreigner_content.dart';
import '../../foreigner/foreigner_logic.dart';
import '../../theme.dart';
import '../state_views.dart';
import 'foreigner_scope.dart';
import 'open_link.dart';

/// 제주 향토 음식 10가지 사진 카드 (웹 FoodGallery 와 같은 내용).
/// 한글 이름은 크게(식당에서 보여 주도록), 그 언어로 '소리 나는 대로' 적은 이름은 작게.
/// 사진을 누르면 그 자리에 주요 재료가 덮여 나오고, 다시 누르면 사진으로 돌아옵니다.
/// 데이터는 앱에 함께 넣은 JSON 이라 서버를 부르지 않습니다(불러오는 중 · 오류 상태 없음, 비면 '없음').
class FoodGallery extends StatelessWidget {
  const FoodGallery({super.key});

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final foods = scope.content.foods;
    if (foods.isEmpty) return SizedBox(height: 120, child: EmptyView(message: scope.t.t('foods.title')));

    return LayoutBuilder(
      builder: (context, box) {
        // 명소 카드와 같이: 좁은 화면은 한 줄에 하나, 넓으면 둘.
        final columns = box.maxWidth >= 640 ? 2 : 1;
        final width = (box.maxWidth - (columns - 1) * 12) / columns;
        return Wrap(
          spacing: 12,
          runSpacing: 12,
          children: [for (final food in foods) SizedBox(width: width, child: FoodCard(food: food))],
        );
      },
    );
  }
}

class FoodCard extends StatefulWidget {
  const FoodCard({super.key, required this.food});
  final JejuFood food;

  @override
  State<FoodCard> createState() => _FoodCardState();
}

class _FoodCardState extends State<FoodCard> {
  // 카드마다 따로 뒤집습니다(여러 음식을 나란히 비교할 수 있게).
  bool _open = false;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final scheme = Theme.of(context).colorScheme;
    final food = widget.food;
    final pill = BorderRadius.circular(999);

    return Card(
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Semantics(
            button: true,
            expanded: _open,
            label: '${food.ko} ${t.t('foods.tapHint')}',
            child: InkWell(
              onTap: () => setState(() => _open = !_open),
              child: AspectRatio(
                aspectRatio: 4 / 3,
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    Image.asset(food.photo.src, fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: AppColors.line)),
                    Positioned(
                      left: 8,
                      top: 8,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.9), borderRadius: pill),
                        child: Text(
                          t.map('foods.kinds')[food.kind] ?? food.kind,
                          style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: scheme.secondary),
                        ),
                      ),
                    ),
                    if (_open)
                      // 재료는 사진 위에 덮어 보여 줍니다. 글자가 사진 위에서도 읽히도록 바탕을 진하게.
                      ColoredBox(
                        color: AppColors.ink.withValues(alpha: 0.85),
                        child: Padding(
                          padding: const EdgeInsets.all(20),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(t.t('foods.ingredients'),
                                  style: const TextStyle(color: Colors.white70, fontSize: 13, fontWeight: FontWeight.w700)),
                              const SizedBox(height: 6),
                              for (final item in foodIngredients(food, scope.lang))
                                Padding(
                                  padding: const EdgeInsets.only(bottom: 3),
                                  child: Text('· $item',
                                      style: const TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w700, height: 1.3)),
                                ),
                              const SizedBox(height: 6),
                              Row(
                                children: [
                                  const Icon(Icons.replay, size: 13, color: Colors.white70),
                                  const SizedBox(width: 4),
                                  Text(t.t('foods.backToPhoto'), style: const TextStyle(color: Colors.white70, fontSize: 12)),
                                ],
                              ),
                            ],
                          ),
                        ),
                      )
                    else
                      Positioned(
                        right: 8,
                        bottom: 8,
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                          decoration: BoxDecoration(color: AppColors.ink.withValues(alpha: 0.7), borderRadius: pill),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.restaurant_menu, size: 13, color: Colors.white),
                              const SizedBox(width: 4),
                              Text(t.t('foods.tapHint'),
                                  style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w600)),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),
          // 사진 출처: CC BY · CC BY-SA 는 저작자 표시가 의무. 누르면 원본(위키미디어) 쪽을 엽니다.
          InkWell(
            onTap: () => openLink(context, Uri.parse(food.photo.sourceUrl)),
            child: Padding(
              padding: const EdgeInsets.fromLTRB(14, 6, 14, 0),
              child: Text(
                '${t.t('foods.photo')}: ${food.photo.credit}',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 11, color: scheme.onSurfaceVariant),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 4, 14, 14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(food.ko, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: AppColors.ink)),
                for (final sound in foodSounds(food, scope.shows))
                  Text(sound, style: TextStyle(color: scheme.secondary, fontWeight: FontWeight.w600)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
