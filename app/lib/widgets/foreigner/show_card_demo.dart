import 'package:flutter/material.dart';

import '../../foreigner/foreigner_content.dart';
import '../../foreigner/foreigner_logic.dart';
import '../../theme.dart';
import 'foreigner_scope.dart';
import 'open_link.dart';

/// '직접 체험해 보기': 택시 · 버스에서 휴대폰 화면을 보여 주기만 하면 되는 카드.
/// 목적지(지도 있음)와 상황별 한마디(지도 없음) 두 가지를 고를 수 있습니다.
class ShowCardDemo extends StatefulWidget {
  const ShowCardDemo({super.key});

  @override
  State<ShowCardDemo> createState() => _ShowCardDemoState();
}

class _ShowCardDemoState extends State<ShowCardDemo> {
  bool _placeMode = true;
  int _selected = 0;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final items = _placeMode ? scope.content.showPlaces : scope.content.showPhrases;
    final item = items[_selected.clamp(0, items.length - 1)];

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SegmentedButton<bool>(
              segments: [
                ButtonSegment(value: true, label: Text(t.t('show.place')), icon: const Icon(Icons.place_outlined)),
                ButtonSegment(value: false, label: Text(t.t('show.phrase')), icon: const Icon(Icons.chat_bubble_outline)),
              ],
              selected: {_placeMode},
              showSelectedIcon: false,
              onSelectionChanged: (s) => setState(() {
                _placeMode = s.first;
                _selected = 0;
              }),
            ),
            const SizedBox(height: 12),
            for (var i = 0; i < items.length; i++)
              _ItemRow(item: items[i], selected: i == _selected, onTap: () => setState(() => _selected = i)),
            const SizedBox(height: 12),
            ShowCard(item: item, isPlace: _placeMode),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 4,
              children: [
                FilledButton.icon(
                  onPressed: () => showBigCard(context, item, isPlace: _placeMode),
                  icon: const Icon(Icons.open_in_full, size: 18),
                  label: Text(t.t('show.bigView')),
                ),
                // 소리는 구글 번역 화면의 스피커로 듣습니다(앱에 음성 엔진을 따로 넣지 않으려고).
                for (final link in t.translateLinks())
                  LinkButton(
                    label: link.label,
                    uri: googleTranslateUri(_placeMode ? placeRequestLine(item.ko) : item.ko, to: link.to),
                    icon: Icons.volume_up_outlined,
                  ),
                if (_placeMode && item.mapQuery != null)
                  LinkButton(label: t.t('map.open'), uri: googleMapUri(item.mapQuery!), icon: Icons.map_outlined),
              ],
            ),
            if (!_placeMode)
              Text(t.t('show.noMap'), style: TextStyle(fontSize: 12, color: Theme.of(context).colorScheme.onSurfaceVariant)),
          ],
        ),
      ),
    );
  }
}

class _ItemRow extends StatelessWidget {
  const _ItemRow({required this.item, required this.selected, required this.onTap});
  final ShowItem item;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final scheme = Theme.of(context).colorScheme;
    final meaning = [for (final l in scope.shows) item.names[l] ?? ''].where((s) => s.isNotEmpty).join(' · ');
    return Padding(
      padding: const EdgeInsets.only(bottom: 6),
      child: Material(
        color: selected ? scheme.primary.withValues(alpha: 0.08) : AppColors.surface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: BorderSide(color: selected ? scheme.primary : scheme.outline),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            child: Text.rich(
              TextSpan(
                children: [
                  TextSpan(text: item.ko, style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.ink)),
                  TextSpan(text: '   $meaning', style: TextStyle(fontSize: 13, color: scheme.onSurfaceVariant)),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// 보여 주는 카드: 기사님께 하는 말 + 한글 크게 + 소리 나는 대로 + 그 언어 뜻.
class ShowCard extends StatelessWidget {
  const ShowCard({super.key, required this.item, required this.isPlace});
  final ShowItem item;
  final bool isPlace;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final scheme = Theme.of(context).colorScheme;
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(color: scheme.primary.withValues(alpha: 0.07), borderRadius: BorderRadius.circular(AppRadius.card)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (isPlace) Text(scope.content.driverLine.ko, style: TextStyle(color: scheme.secondary, fontWeight: FontWeight.w700)),
          Text(item.ko, style: const TextStyle(fontSize: 30, fontWeight: FontWeight.w800, color: AppColors.ink)),
          Text(item.roman, style: TextStyle(color: scheme.onSurfaceVariant)),
          const SizedBox(height: 6),
          for (final l in scope.shows)
            if ((item.names[l] ?? '').isNotEmpty)
              Text(item.names[l]!, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.ink)),
        ],
      ),
    );
  }
}

/// '크게 보기': 화면 가득 한글을 크게. 기사님이 멀리서도 읽을 수 있게 검은 바탕에 흰 글자.
Future<void> showBigCard(BuildContext context, ShowItem item, {required bool isPlace}) {
  final scope = ForeignerScope.of(context);
  final t = scope.t;
  return showDialog<void>(
    context: context,
    useSafeArea: false,
    builder: (dialogContext) => Dialog.fullscreen(
      backgroundColor: AppColors.ink,
      // 뒤 화면이 비쳐 보이면 기사님이 읽기 어려워서, 바탕을 한 번 더 꽉 채웁니다.
      child: ColoredBox(
        color: AppColors.ink,
        child: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              Align(
                alignment: Alignment.topRight,
                child: TextButton.icon(
                  onPressed: () => Navigator.of(dialogContext).pop(),
                  icon: const Icon(Icons.close, color: Colors.white),
                  label: Text(t.t('show.close'), style: const TextStyle(color: Colors.white)),
                ),
              ),
              Expanded(
                child: Center(
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Column(
                      children: [
                        if (isPlace)
                          Text(scope.content.driverLine.ko, style: const TextStyle(color: Colors.white70, fontSize: 24)),
                        const SizedBox(height: 12),
                        Text(item.ko, style: const TextStyle(color: Colors.white, fontSize: 64, fontWeight: FontWeight.w800)),
                        const SizedBox(height: 12),
                        Text(item.roman, style: const TextStyle(color: Colors.white70, fontSize: 20)),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
      ),
    ),
  );
}
