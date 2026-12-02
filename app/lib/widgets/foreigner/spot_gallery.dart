import 'package:flutter/material.dart';

import '../../controllers/foreigner_spots_controller.dart';
import '../../foreigner/foreigner_logic.dart';
import '../../models/foreigner_spot.dart';
import '../../theme.dart';
import '../state_views.dart';
import 'foreigner_scope.dart';
import 'open_link.dart';

/// '외국인에게 쉬운 제주 명소 20': 권역 칩 + 사진 카드. 데이터는 서버(/foreigner-spots)에서 받습니다.
class SpotGallery extends StatelessWidget {
  const SpotGallery({super.key, required this.controller});
  final ForeignerSpotsController controller;

  @override
  Widget build(BuildContext context) {
    final t = ForeignerScope.of(context).t;
    final areas = t.map('spots.areas');
    return ListenableBuilder(
      listenable: controller,
      builder: (context, _) {
        final c = controller;
        final counts = c.counts;
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                for (final area in areaFilters)
                  ChoiceChip(
                    label: Text('${areas[area] ?? area} ${counts[area] ?? 0}'),
                    selected: c.area == area,
                    onSelected: (_) => c.selectArea(area),
                  ),
              ],
            ),
            const SizedBox(height: 10),
            if (c.loading)
              SizedBox(height: 160, child: LoadingView(message: t.t('spots.loading')))
            else ...[
              if (c.offline)
                Container(
                  margin: const EdgeInsets.only(bottom: 10),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(color: const Color(0xFFFFF4E5), borderRadius: BorderRadius.circular(12)),
                  child: Text(t.t('spots.offline'), style: const TextStyle(fontSize: 13)),
                ),
              if (c.visible.isEmpty)
                SizedBox(height: 120, child: EmptyView(message: t.t('spots.empty')))
              else
                LayoutBuilder(
                  builder: (context, box) {
                    // 좁은 화면은 한 줄에 하나, 넓으면 둘.
                    final columns = box.maxWidth >= 640 ? 2 : 1;
                    final width = (box.maxWidth - (columns - 1) * 12) / columns;
                    return Wrap(
                      spacing: 12,
                      runSpacing: 12,
                      children: [for (final spot in c.visible) SizedBox(width: width, child: _SpotCard(spot: spot))],
                    );
                  },
                ),
            ],
          ],
        );
      },
    );
  }
}

class _SpotCard extends StatelessWidget {
  const _SpotCard({required this.spot});
  final ForeignerSpot spot;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final scheme = Theme.of(context).colorScheme;
    final image = spot.imageAsset;
    final local = scope.lang == 'ko'
        ? [spot.en, spot.zh, spot.zht, spot.ja].where((s) => s.isNotEmpty).toSet().join(' · ')
        : spot.nameIn(scope.lang);
    final info = [
      t.t(spot.free ? 'spots.free' : 'spots.paid'),
      if (spot.indoor) t.t('spots.rainOk'),
      if (spot.englishSign) t.t('spots.englishSign'),
      stayText(t.map('spots.stay'), spot.stayMinutes),
    ];

    return Card(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AspectRatio(
            aspectRatio: 16 / 10,
            child: Stack(
              fit: StackFit.expand,
              children: [
                if (image != null)
                  Image.asset(image, fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: AppColors.line))
                else
                  const ColoredBox(color: AppColors.line),
                Positioned(
                  left: 8,
                  top: 8,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                    decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.9), borderRadius: BorderRadius.circular(999)),
                    child: Text(
                      '${t.map('spots.areas')[spot.area] ?? spot.area} · ${t.map('spots.kinds')[spot.kind] ?? spot.kind}',
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: scheme.secondary),
                    ),
                  ),
                ),
                if (spot.imageCredit != null)
                  Positioned(
                    right: 6,
                    bottom: 6,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      color: Colors.black45,
                      child: Text('${t.t('spots.photo')}: ${spot.imageCredit}', style: const TextStyle(color: Colors.white, fontSize: 10)),
                    ),
                  ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // 한글 이름을 크게: 기사님께 그대로 보여 줄 수 있게
                Text(spot.ko, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: AppColors.ink)),
                Text(local, style: TextStyle(color: scheme.secondary, fontWeight: FontWeight.w600)),
                Text(spot.roman, style: TextStyle(fontSize: 12, color: scheme.onSurfaceVariant)),
                const SizedBox(height: 6),
                Text(spotBlurb(spot, scope.lang), style: const TextStyle(fontSize: 14, height: 1.4)),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    for (final label in info)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(color: scheme.primary.withValues(alpha: 0.08), borderRadius: BorderRadius.circular(999)),
                        child: Text(label, style: TextStyle(fontSize: 12, color: scheme.primary, fontWeight: FontWeight.w600)),
                      ),
                  ],
                ),
              ],
            ),
          ),
          LinkButton(label: t.t('map.open'), uri: googleMapUri(spot.mapQuery), icon: Icons.map_outlined),
        ],
      ),
    );
  }
}
