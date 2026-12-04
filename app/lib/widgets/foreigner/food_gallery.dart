import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../foreigner/foreigner_content.dart';
import '../../foreigner/foreigner_logic.dart';
import '../../theme.dart';
import '../state_views.dart';
import 'foreigner_scope.dart';
import 'spot_gallery.dart';

/// 표시 아이콘 (웹 FoodCard 의 FLAG_ICON 과 같은 뜻)
const flagIcons = {
  'spicy': Icons.local_fire_department_outlined,
  'raw': Icons.ac_unit,
  'pork': Icons.kebab_dining_outlined,
  'seafood': Icons.set_meal_outlined,
  'noMeat': Icons.eco_outlined,
};

/// 카드 높이(글자 크기 보통일 때). 예전 4:3 사진 카드는 한 장이 화면 반을 차지했습니다.
/// 사진은 웹 폰 화면과 같은 160 × 142 — 음식이 알아볼 만큼 크되 4 권역 사진보다는 작게.
const _cardHeight = 142.0;
const _photoWidth = 160.0;

const _whenIcons = {
  'morning': Icons.wb_twilight,
  'meal': Icons.ramen_dining_outlined,
  'share': Icons.groups_outlined,
  'snack': Icons.card_giftcard_outlined,
};

/// 제주 향토 음식 14가지 (웹 FoodGallery 와 같은 구성). 여행자가 묻는 세 가지에 차례로 답합니다.
///   1) 언제 먹지?          → '언제 먹나' 줄(아침 · 한 끼 · 함께 나눠 · 간식), 줄마다 좌우로 넘김
///   2) 내가 먹을 수 있을까?  → 줄 안은 처음 먹기 쉬운 음식부터, 사진에 도전 단계
///   3) 피해야 할 게 들었나?  → 카드의 표시와 맨 위 '빼고 보기'(걸린 카드는 숨기지 않고 흐리게)
/// 데이터는 앱에 함께 넣은 JSON 이라 서버를 부르지 않습니다(불러오는 중 · 오류 상태 없음, 비면 '없음').
class FoodGallery extends StatefulWidget {
  const FoodGallery({super.key});

  @override
  State<FoodGallery> createState() => _FoodGalleryState();
}

class _FoodGalleryState extends State<FoodGallery> {
  // '빼고 보기'는 이 칸에서만 쓰는 잠깐의 상태라 컨트롤러 없이 위젯이 갖습니다.
  final Set<String> _skipped = {};

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final foods = scope.content.foods;
    if (foods.isEmpty) return SizedBox(height: 120, child: EmptyView(message: t.t('foods.title')));
    final flags = t.map('foods.flags');

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Wrap(
          spacing: 6,
          runSpacing: 6,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            Text(t.t('foods.skipLabel'), style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.ink)),
            for (final flag in skippableFlags)
              FilterChip(
                // 고른 칩은 강조색 바탕이라 글자 · 아이콘을 흰색으로(바탕과 대비), 줄을 그어 '뺀다'는 뜻을 보탭니다.
                avatar: Icon(flagIcons[flag], size: 16, color: _skipped.contains(flag) ? Colors.white : null),
                label: Text(flags[flag]!,
                    style: TextStyle(
                      color: _skipped.contains(flag) ? Colors.white : null,
                      decoration: _skipped.contains(flag) ? TextDecoration.lineThrough : null,
                      decorationColor: Colors.white,
                    )),
                selected: _skipped.contains(flag),
                showCheckmark: false,
                visualDensity: VisualDensity.compact,
                onSelected: (on) => setState(() => on ? _skipped.add(flag) : _skipped.remove(flag)),
              ),
          ],
        ),
        const SizedBox(height: 2),
        Text(t.t('foods.flagNote'), style: TextStyle(fontSize: 12, color: Theme.of(context).colorScheme.onSurfaceVariant)),
        for (final row in foodRows(foods)) ...[
          const SizedBox(height: 14),
          _RowHeader(when: row.when),
          const SizedBox(height: 6),
          LayoutBuilder(
            builder: (context, box) {
              // 폰은 한 장 남짓이 보여 옆에 더 있다는 걸 알게 하고, 넓은 화면은 줄 하나에 다 들어가게.
              final width = box.maxWidth >= 640 ? (box.maxWidth - 24) / 3 : (box.maxWidth * 0.86).clamp(240.0, 360.0);
              // 카드 높이를 고정해 네 줄이 폰 한 화면에 들어오게 합니다. 글자를 크게 키운 폰에서는 그만큼 늘려 잘리지 않게.
              final height = MediaQuery.textScalerOf(context).scale(_cardHeight).clamp(_cardHeight, _cardHeight * 1.8);
              return SingleChildScrollView(
                key: ValueKey('food-row-${row.when}'),
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    for (final (i, food) in row.foods.indexed) ...[
                      if (i > 0) const SizedBox(width: 10),
                      SizedBox(width: width, height: height, child: FoodCard(food: food, skipped: isSkipped(food, _skipped))),
                    ],
                  ],
                ),
              );
            },
          ),
          if (row.foods.every((food) => isSkipped(food, _skipped)))
            Padding(
              padding: const EdgeInsets.only(top: 8),
              child: Text(t.t('foods.rowEmpty'), style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant)),
            ),
        ],
      ],
    );
  }
}

/// 줄 머리말: 아이콘 · 제목 · 작은 설명을 한 줄에(좁으면 설명만 아래로). 높이를 아껴 네 줄이 한 화면에 담기게.
class _RowHeader extends StatelessWidget {
  const _RowHeader({required this.when});
  final String when;

  @override
  Widget build(BuildContext context) {
    final t = ForeignerScope.of(context).t;
    final scheme = Theme.of(context).colorScheme;
    return Wrap(
      spacing: 6,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        Icon(_whenIcons[when], size: 18, color: scheme.primary),
        Text(t.t('foods.whens.$when.title'), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.ink)),
        Text(t.t('foods.whens.$when.sub'), style: TextStyle(fontSize: 12, color: scheme.onSurfaceVariant)),
      ],
    );
  }
}

/// 가로형 카드: 왼쪽 사진(폭 160 · 좁은 카드는 절반) · 오른쪽 도전 단계 · 한글 이름 · 소리 · 표시 · 사진 출처.
/// 웹은 카드 위에 재료를 덮지만, 앱은 손가락으로 누르는 화면이라 카드 어디를 눌러도
/// 아래에서 창이 올라와 큰 사진과 재료를 보여 줍니다(명소 '자세히 보기'와 같은 방식).
class FoodCard extends StatelessWidget {
  const FoodCard({super.key, required this.food, this.skipped = false});
  final JejuFood food;

  /// '빼고 보기'에 걸려 흐리게 보일지
  final bool skipped;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final scheme = Theme.of(context).colorScheme;
    final sounds = foodSounds(food, scope.shows);

    return AnimatedOpacity(
      opacity: skipped ? 0.35 : 1,
      duration: const Duration(milliseconds: 200),
      child: Card(
        margin: EdgeInsets.zero,
        clipBehavior: Clip.antiAlias,
        child: Semantics(
          button: true,
          label: '${food.ko} ${t.t('foods.tapHint')}',
          child: InkWell(
            onTap: () => showFoodDetail(context, food),
            child: LayoutBuilder(builder: (context, box) => Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                SizedBox(
                  // 넓은 화면은 한 줄에 카드 세 장이라 카드가 좁아집니다 — 사진이 글 칸을 다 먹지 않게 카드 폭의 절반까지만.
                  width: math.min(_photoWidth, box.maxWidth / 2),
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      Image.asset(food.photo.src, fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: AppColors.line)),
                      // 사진이 더 있으면 왼쪽 위에 장수(웹 카드의 '사진 n장'과 같은 뜻 — 앱은 카드를 누르면 창에서 넘겨 봅니다)
                      if (food.gallery.isNotEmpty)
                        Positioned(
                          left: 5,
                          top: 5,
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(color: AppColors.ink.withValues(alpha: 0.7), borderRadius: BorderRadius.circular(999)),
                            child: Row(mainAxisSize: MainAxisSize.min, children: [
                              const Icon(Icons.photo_library_outlined, size: 12, color: Colors.white),
                              const SizedBox(width: 3),
                              Text('${1 + food.gallery.length}', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Colors.white)),
                            ]),
                          ),
                        ),
                      // 눌러 볼 수 있다는 작은 표시
                      Positioned(
                        right: 5,
                        bottom: 5,
                        child: Container(
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(color: AppColors.ink.withValues(alpha: 0.7), shape: BoxShape.circle),
                          child: const Icon(Icons.restaurant_menu, size: 12, color: Colors.white),
                        ),
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(10, 7, 8, 6),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Flexible(child: _LevelDots(level: food.level)),
                            if (skipped) ...[
                              const SizedBox(width: 4),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 6),
                                decoration: BoxDecoration(color: AppColors.ink.withValues(alpha: 0.8), borderRadius: BorderRadius.circular(999)),
                                child: Text(t.t('foods.skipped'), style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: Colors.white)),
                              ),
                            ],
                          ],
                        ),
                        Text(food.ko,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w800, color: AppColors.ink, height: 1.2)),
                        if (sounds.isNotEmpty)
                          Text(sounds.join(' · '),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: scheme.secondary)),
                        const SizedBox(height: 2),
                        // 표시는 남는 높이만큼만: 좁은 폰에서 두 줄이 되어도 카드 높이를 넘지 않게 잘라 냅니다.
                        Expanded(child: Align(alignment: Alignment.topLeft, child: _FlagLine(food: food, withKind: false))),
                        // 사진 출처: CC BY · CC BY-SA 는 사진이 보이는 곳에 저작자 표시가 의무입니다.
                        Text('${t.t('foods.photo')}: ${food.photo.credit}',
                            maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 10, color: scheme.onSurfaceVariant)),
                      ],
                    ),
                  ),
                ),
              ],
            )),
          ),
        ),
      ),
    );
  }
}

/// 아래에서 올라오는 음식 창. 새 창(route)은 ForeignerScope · 언어 색 바깥이라 둘을 다시 감싸 줍니다.
Future<void> showFoodDetail(BuildContext context, JejuFood food) {
  final scope = ForeignerScope.of(context);
  final theme = Theme.of(context);
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    showDragHandle: true,
    builder: (_) => Theme(
      data: theme,
      child: ForeignerScope(lang: scope.lang, content: scope.content, palette: scope.palette, child: FoodDetailSheet(food: food)),
    ),
  );
}

/// 큰 사진 · 한글 이름(식당에서 그대로 보여 주게 크게) · 재료 · 표시 · 사진 출처(누르면 원본)
class FoodDetailSheet extends StatelessWidget {
  const FoodDetailSheet({super.key, required this.food});
  final JejuFood food;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final scheme = Theme.of(context).colorScheme;

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          // 대표 사진 + 갤러리를 넘겨 봅니다(명소 창과 같은 부품). 출처 줄은 지금 사진의 것, 누르면 원본.
          SpotGallery(items: foodGalleryFor(food), title: food.ko),
          const SizedBox(height: 4),
          _LevelDots(level: food.level),
          Text(food.ko, style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800, color: AppColors.ink)),
          for (final sound in foodSounds(food, scope.shows))
            Text(sound, style: TextStyle(color: scheme.secondary, fontWeight: FontWeight.w600)),
          const SizedBox(height: 8),
          _FlagLine(food: food),
          const SizedBox(height: 14),
          Text(t.t('foods.ingredients'), style: TextStyle(fontSize: 13, fontWeight: FontWeight.w700, color: scheme.onSurfaceVariant)),
          const SizedBox(height: 4),
          for (final item in foodIngredients(food, scope.lang))
            Padding(
              padding: const EdgeInsets.only(bottom: 3),
              child: Text('· $item', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink, height: 1.3)),
            ),
        ],
      ),
    );
  }
}

/// 도전 단계 점 세 개(채운 만큼 어려움) + 이름
class _LevelDots extends StatelessWidget {
  const _LevelDots({required this.level});
  final int level;

  @override
  Widget build(BuildContext context) {
    final t = ForeignerScope.of(context).t;
    final scheme = Theme.of(context).colorScheme;
    final label = t.map('foods.levels')['$level'] ?? '';
    return Semantics(
      label: '${t.t('foods.levelLabel')}: $label',
      excludeSemantics: true,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (var n = 1; n <= 3; n++)
            Container(
              width: 6,
              height: 6,
              margin: const EdgeInsets.only(right: 2),
              decoration: BoxDecoration(shape: BoxShape.circle, color: n <= level ? scheme.primary : AppColors.line),
            ),
          const SizedBox(width: 4),
          Flexible(
            child: Text(label,
                maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: scheme.onSurfaceVariant)),
          ),
        ],
      ),
    );
  }
}

/// 음식 갈래(창에서만) + 먹기 전에 알아 둘 표시
class _FlagLine extends StatelessWidget {
  const _FlagLine({required this.food, this.withKind = true});
  final JejuFood food;
  final bool withKind;

  @override
  Widget build(BuildContext context) {
    final t = ForeignerScope.of(context).t;
    final muted = Theme.of(context).colorScheme.onSurfaceVariant;
    final flags = t.map('foods.flags');
    final size = withKind ? 13.0 : 11.0;
    return Wrap(
      spacing: 8,
      runSpacing: 2,
      clipBehavior: Clip.hardEdge,
      children: [
        if (withKind)
          Text(t.map('foods.kinds')[food.kind] ?? food.kind,
              style: TextStyle(fontSize: size, fontWeight: FontWeight.w700, color: AppColors.ink)),
        for (final flag in food.flags)
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(flagIcons[flag], size: size + 1, color: muted),
              const SizedBox(width: 2),
              Flexible(child: Text(flags[flag] ?? flag, maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: size, color: muted))),
            ],
          ),
      ],
    );
  }
}
