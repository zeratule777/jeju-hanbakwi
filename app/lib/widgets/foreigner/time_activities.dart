import 'package:flutter/material.dart';

import '../../foreigner/foreigner_logic.dart';
import '../../theme.dart';
import 'foreigner_scope.dart';
import 'open_link.dart';

/// '낮과 밤, 시간별로 즐기기': 낮 · 밤을 고르면 시간 순서대로 활동이 나옵니다.
/// 웹은 활동을 누르면 옆 지도가 바뀌지만, 앱은 카드마다 '구글 지도에서 열기'를 둡니다.
/// 맨 위 띠는 웹처럼 낮 · 밤에 따라 색이 바뀝니다(낮은 감귤빛 아침 하늘, 밤은 현무암 차콜에서 바다 틸로).

/// 낮 · 밤 머리 띠의 색. 웹 TimeActivities 의 PERIOD_BAND 와 같은 토큰을 씁니다.
/// 언어마다 강조색이 달라 palette 를 받습니다. 화면 없이 테스트하려고 밖으로 뺐습니다.
({List<Color> colors, Color text}) periodBand(String period, LangPalette palette) => period == 'night'
    ? (colors: [AppColors.ink, palette.secondary], text: Colors.white)
    : (colors: [palette.primary.withValues(alpha: 0.2), palette.sand], text: AppColors.ink);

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
        _PeriodBand(
          period: _period,
          lead: t.map('time.leads')[_period]!,
          labels: periods,
          label: t.t('time.periodsLabel'),
          palette: scope.palette,
          onChanged: (value) => setState(() => _period = value),
        ),
        const SizedBox(height: 12),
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

/// 낮 · 밤 머리 띠: 아이콘 + 한 줄 소개 + 낮 · 밤 칩. 바뀔 때 색이 부드럽게 넘어가도록 AnimatedContainer 를 씁니다.
class _PeriodBand extends StatelessWidget {
  const _PeriodBand({
    required this.period,
    required this.lead,
    required this.labels,
    required this.label,
    required this.palette,
    required this.onChanged,
  });

  final String period;
  final String lead;
  final Map<String, String> labels;
  final String label;
  final LangPalette palette;
  final ValueChanged<String> onChanged;

  @override
  Widget build(BuildContext context) {
    final band = periodBand(period, palette);
    return AnimatedContainer(
      key: const ValueKey('time-band'),
      duration: const Duration(milliseconds: 350),
      curve: Curves.easeOut,
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        gradient: LinearGradient(colors: band.colors),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(period == 'night' ? Icons.nightlight_outlined : Icons.wb_sunny_outlined, size: 20, color: band.text),
              const SizedBox(width: 8),
              Expanded(
                child: Text(lead, style: TextStyle(color: band.text, fontWeight: FontWeight.w700, height: 1.35)),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Semantics(
            label: label,
            child: Wrap(
              spacing: 8,
              children: [
                for (final key in const ['day', 'night'])
                  ChoiceChip(
                    label: Text(labels[key]!),
                    selected: period == key,
                    showCheckmark: false,
                    visualDensity: VisualDensity.compact,
                    // 밤의 어두운 띠 위에서도 보이도록 고르지 않은 칩은 흰 바탕(웹 chip 과 같음)
                    backgroundColor: Colors.white,
                    onSelected: (_) => onChanged(key),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
