import 'package:flutter/material.dart';

import '../../foreigner/foreigner_logic.dart';
import '../../theme.dart';
import 'foreigner_scope.dart';
import 'open_link.dart';

/// '낮과 밤, 시간별로 즐기기': 낮 · 밤을 고르면 시간 순서대로 활동이 나옵니다.
/// 웹은 활동을 누르면 옆 지도가 바뀌지만, 앱은 카드마다 '구글 지도에서 열기'를 둡니다.
class TimeActivities extends StatefulWidget {
  const TimeActivities({super.key});

  @override
  State<TimeActivities> createState() => _TimeActivitiesState();
}

class _TimeActivitiesState extends State<TimeActivities> {
  String _period = 'day';

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final scheme = Theme.of(context).colorScheme;
    final periods = t.map('time.periods');
    final items = activitiesFor(scope.content.timeActivities, _period);
    final areas = t.map('spots.areas');

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SegmentedButton<String>(
          segments: [
            ButtonSegment(value: 'day', label: Text(periods['day']!), icon: const Icon(Icons.wb_sunny_outlined)),
            ButtonSegment(value: 'night', label: Text(periods['night']!), icon: const Icon(Icons.nightlight_outlined)),
          ],
          selected: {_period},
          showSelectedIcon: false,
          onSelectionChanged: (s) => setState(() => _period = s.first),
        ),
        const SizedBox(height: 8),
        Text(t.map('time.leads')[_period]!, style: TextStyle(color: scheme.onSurfaceVariant, fontSize: 13)),
        const SizedBox(height: 8),
        if (items.isEmpty) Text(t.t('time.empty')),
        for (final a in items)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(14, 12, 6, 4),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('${t.activity(a.id)['slot']} · ${t.activity(a.id)['hours']}',
                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: scheme.primary)),
                    const SizedBox(height: 4),
                    Text(a.ko, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: AppColors.ink)),
                    for (final l in scope.shows)
                      if ((a.names[l] ?? '').isNotEmpty) Text(a.names[l]!, style: TextStyle(fontSize: 13, color: scheme.onSurfaceVariant)),
                    const SizedBox(height: 6),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Icon(Icons.lightbulb_outline, size: 16, color: scheme.secondary),
                        const SizedBox(width: 6),
                        Expanded(child: Text(t.activity(a.id)['tip']!, style: const TextStyle(fontSize: 13, height: 1.4))),
                      ],
                    ),
                    // 좁은 폰에서 권역 칩과 지도 버튼이 한 줄에 안 들어가면 아랫줄로 내립니다.
                    Wrap(
                      crossAxisAlignment: WrapCrossAlignment.center,
                      spacing: 8,
                      children: [
                        Chip(label: Text(areas[a.zone] ?? a.zone), visualDensity: VisualDensity.compact),
                        LinkButton(label: t.t('map.open'), uri: googleMapUri(a.mapQuery), icon: Icons.map_outlined),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        Text(t.t('time.note'), style: TextStyle(fontSize: 12, color: scheme.onSurfaceVariant)),
      ],
    );
  }
}
