import 'package:flutter/material.dart';

import '../../foreigner/foreigner_content.dart';
import '../../foreigner/foreigner_logic.dart';
import '../../theme.dart';
import 'foreigner_scope.dart';
import 'open_link.dart';

/// '이 나라 여행자에게 인기' 4곳. 번역이 아니라 언어권마다 따로 고른 추천입니다.
/// 옆으로 밀어 보는 카드 줄 + 아래에 근거 한 줄.
class PopularPicks extends StatelessWidget {
  const PopularPicks({super.key, required this.section});
  final PopularSection section;

  @override
  Widget build(BuildContext context) {
    final t = ForeignerScope.of(context).t;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          height: 360,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: section.picks.length,
            separatorBuilder: (_, _) => const SizedBox(width: 12),
            itemBuilder: (context, i) => _PickCard(pick: section.picks[i], kindLabel: section.kinds[section.picks[i].kind] ?? '', openLabel: t.t('map.open'), photoLabel: t.t('spots.photo')),
          ),
        ),
        const SizedBox(height: 8),
        Text(section.source, style: TextStyle(fontSize: 12, color: Theme.of(context).colorScheme.onSurfaceVariant)),
      ],
    );
  }
}

class _PickCard extends StatelessWidget {
  const _PickCard({required this.pick, required this.kindLabel, required this.openLabel, required this.photoLabel});
  final PopularPick pick;
  final String kindLabel;
  final String openLabel;
  final String photoLabel; // '사진' (출처 앞에 붙임)

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final photo = pick.photo;
    return SizedBox(
      width: 250,
      child: Card(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(
              height: 140,
              width: double.infinity,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  // 사진이 없거나 못 불러오면 색 상자 + 아이콘으로 대신합니다.
                  if (photo != null)
                    Image.asset(photo, fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: scheme.primary.withValues(alpha: 0.12)))
                  else
                    ColoredBox(
                      color: scheme.primary.withValues(alpha: 0.12),
                      child: Icon(pick.kind == 'food' ? Icons.restaurant : Icons.directions_walk, size: 48, color: scheme.primary),
                    ),
                  Positioned(
                    left: 8,
                    top: 8,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                      decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.9), borderRadius: BorderRadius.circular(999)),
                      child: Text(kindLabel, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: scheme.secondary)),
                    ),
                  ),
                  if (pick.credit != null)
                    Positioned(
                      right: 6,
                      bottom: 6,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                        color: Colors.black45,
                        child: Text('$photoLabel: ${pick.credit}', style: const TextStyle(color: Colors.white, fontSize: 10)),
                      ),
                    ),
                ],
              ),
            ),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(12, 10, 12, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(pick.ko, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.ink)),
                    Text(pick.local, style: TextStyle(fontSize: 13, color: scheme.secondary, fontWeight: FontWeight.w600)),
                    const SizedBox(height: 6),
                    Expanded(
                      child: Text(pick.reason,
                          style: TextStyle(fontSize: 13, height: 1.4, color: scheme.onSurfaceVariant), overflow: TextOverflow.fade),
                    ),
                  ],
                ),
              ),
            ),
            LinkButton(label: openLabel, uri: googleMapUri(pick.mapQuery), icon: Icons.map_outlined),
          ],
        ),
      ),
    );
  }
}
