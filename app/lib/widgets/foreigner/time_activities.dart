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

/// 낮 · 밤 하늘이 바뀌는 시간 (웹 lib/daySky.ts 의 SKY_FADE_MS 와 같음).
const skyFade = Duration(milliseconds: 1200);

/// 밤하늘 별 자리: (가로 비율, 세로 비율, 점 크기). 글자 위에 찍혀 점처럼 읽히지 않게 띠 위 · 아래 여백에만 두고,
/// 오른쪽 해 · 달 자리(0.84 넘는 곳)도 비웁니다. 웹 SKY_STARS 와 같음.
const skyStars = <(double, double, double)>[
  (0.06, 0.07, 2), (0.17, 0.90, 3), (0.30, 0.06, 2), (0.42, 0.91, 2),
  (0.53, 0.08, 3), (0.64, 0.90, 2), (0.72, 0.06, 2), (0.80, 0.89, 3),
];

/// 지금 시간대에서 낮(해) · 밤(별 · 달)이 얼마나 보일지(0 ~ 1). 웹 skyOpacity 와 같음.
({double day, double night}) skyOpacity(String period) => period == 'night' ? (day: 0, night: 1) : (day: 1, night: 0);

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
        // 밤이면 아래 일정 칸도 어두워집니다(웹 A안과 같음). 낮 색 → 밤 색을 하늘과 같은 1.2초에 걸쳐 섞습니다.
        TweenAnimationBuilder<double>(
          key: const ValueKey('time-night'),
          tween: Tween(end: _period == 'night' ? 1 : 0),
          duration: MediaQuery.disableAnimationsOf(context) ? Duration.zero : skyFade,
          builder: (context, n, _) {
            Color mix(Color day, Color night) => Color.lerp(day, night, n)!;
            final muted = mix(scheme.onSurfaceVariant, NightColors.muted);
            final ink = mix(AppColors.ink, NightColors.ink);
            final link = mix(scheme.secondary, NightColors.chipInk);
            return Container(
              padding: EdgeInsets.all(10 * n),
              decoration: BoxDecoration(color: NightColors.panel.withValues(alpha: n), borderRadius: BorderRadius.circular(16)),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (items.isEmpty) Text(t.t('time.empty'), style: TextStyle(color: muted)),
                  for (final a in items)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: Card(
                        color: mix(AppColors.surface, NightColors.card),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(AppRadius.card),
                          side: BorderSide(color: mix(scope.palette.line, NightColors.line)),
                        ),
                        child: Padding(
                          padding: const EdgeInsets.fromLTRB(14, 12, 6, 4),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              // 시간 글자는 낮엔 강조색, 밤엔 옅은 회청색(어두운 칸에서 4.5:1 이상)
                              Text('${t.activity(a.id)['slot']} · ${t.activity(a.id)['hours']}',
                                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: mix(scheme.primary, NightColors.muted))),
                              const SizedBox(height: 4),
                              Text(a.ko, style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800, color: ink)),
                              for (final l in scope.shows)
                                if ((a.names[l] ?? '').isNotEmpty) Text(a.names[l]!, style: TextStyle(fontSize: 13, color: muted)),
                              const SizedBox(height: 6),
                              Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Icon(Icons.lightbulb_outline, size: 16, color: mix(scheme.secondary, AppColors.skySun)),
                                  const SizedBox(width: 6),
                                  Expanded(child: Text(t.activity(a.id)['tip']!, style: TextStyle(fontSize: 13, height: 1.4, color: ink))),
                                ],
                              ),
                              // 좁은 폰에서 권역 칩과 지도 버튼이 한 줄에 안 들어가면 아랫줄로 내립니다.
                              Wrap(
                                crossAxisAlignment: WrapCrossAlignment.center,
                                spacing: 8,
                                children: [
                                  Chip(
                                    label: Text(areas[a.zone] ?? a.zone,
                                        style: TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: mix(AppColors.ink, NightColors.chipInk))),
                                    backgroundColor: mix(AppColors.surface, NightColors.chip),
                                    side: BorderSide(color: mix(scope.palette.line, NightColors.chip)),
                                    visualDensity: VisualDensity.compact,
                                  ),
                                  LinkButton(label: t.t('map.open'), uri: googleMapUri(a.mapQuery), icon: Icons.map_outlined, color: link),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  Text(t.t('time.note'), style: TextStyle(fontSize: 12, color: muted)),
                ],
              ),
            );
          },
        ),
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
    final sky = skyOpacity(period);
    // 동작 줄이기면 하늘이 바로 바뀝니다.
    final fade = MediaQuery.disableAnimationsOf(context) ? Duration.zero : skyFade;
    // 하늘 두 색 사이는 AnimatedContainer 가 천천히 섞고, 별 · 해 · 달은 투명도만 바꿉니다.
    return AnimatedContainer(
      key: const ValueKey('time-band'),
      duration: fade,
      curve: Curves.easeInOut,
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        gradient: LinearGradient(colors: band.colors),
      ),
      child: Stack(children: [
        Positioned.fill(child: ExcludeSemantics(child: AnimatedOpacity(
          key: const ValueKey('sky-stars'),
          opacity: sky.night * 0.85,
          duration: fade,
          child: LayoutBuilder(builder: (context, box) => Stack(children: [
            for (final (x, y, size) in skyStars)
              Positioned(
                left: box.maxWidth * x,
                top: box.maxHeight * y,
                child: Container(width: size, height: size, decoration: const BoxDecoration(color: Colors.white, shape: BoxShape.circle)),
              ),
          ])),
        ))),
        // 해 · 달 자리: 띠 오른쪽 끝(글자 쪽은 오른쪽 64 를 비워 겹치지 않음)
        Positioned(right: 16, top: 14, width: 34, height: 34, child: ExcludeSemantics(child: Stack(children: [
          AnimatedOpacity(
            key: const ValueKey('sky-sun'),
            opacity: sky.day,
            duration: fade,
            child: const DecoratedBox(decoration: BoxDecoration(color: AppColors.skySun, shape: BoxShape.circle), child: SizedBox.expand()),
          ),
          // 달: 흰 동그라미에서 비켜 놓은 동그라미를 빼 초승달 모양만 그립니다(뒤 하늘색이 그대로 보임).
          AnimatedOpacity(
            key: const ValueKey('sky-moon'),
            opacity: sky.night,
            duration: fade,
            child: const CustomPaint(painter: _CrescentPainter(), child: SizedBox.expand()),
          ),
        ]))),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 14, 64, 14),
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
        ),
      ]),
    );
  }
}

/// 초승달: 동그라미에서 왼쪽 위로 비켜 놓은 동그라미를 뺀 모양(웹은 안쪽 그림자로 같은 모양을 만듭니다).
class _CrescentPainter extends CustomPainter {
  const _CrescentPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final r = size.width / 2;
    final moon = Path()..addOval(Rect.fromCircle(center: Offset(r, r), radius: r));
    final bite = Path()..addOval(Rect.fromCircle(center: Offset(r - size.width * 0.32, r - size.width * 0.15), radius: r));
    canvas.drawPath(Path.combine(PathOperation.difference, moon, bite), Paint()..color = Colors.white.withValues(alpha: 0.9));
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
