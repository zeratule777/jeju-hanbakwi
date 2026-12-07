import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../foreigner/foreigner_logic.dart';
import '../../foreigner/jeju_map.dart';
import '../../theme.dart';
import 'foreigner_scope.dart';
import 'section_stamp.dart';
import 'zone_symbols.dart';

/// 권역 색: 그림 조각 · 이름표 · 핀 · 명소 타일 윗선에 같은 색을 써서 어느 권역인지 맞춰 보게 합니다.
/// 그림에서 이웃한 권역끼리 색이 달라 보이게 제주시 · 서귀포는 primary, 동부 · 서부는 secondary (웹 jejuZones.ts 와 같은 규칙).
Color zoneColor(String? id, ColorScheme scheme) => switch (id) {
      'jeju' || 'seogwipo' => scheme.primary,
      'east' || 'west' => scheme.secondary,
      _ => AppColors.line,
    };

/// 제주를 네 권역으로 나눈 그림(웹 ZoneMap 과 같은 모양). 실제 해안선을 줄인 곡선 위에
/// 권역 면 · 명소 핀 · 권역 상징물 · 바다 쪽 이름표(이름 + 곳 수)를 그립니다.
/// 무엇을 골랐는지는 부르는 쪽(ZoneSpots)이 갖고 있어, 칩 · 아래 명소 줄과 같은 선택을 함께 씁니다.
/// 지도 위 도장: 고른 권역의 상징물을 두 겹 고리로 둘러쌉니다(웹 lib/mapStamp.ts 와 같은 값).
/// 상징물 둘레는 핀이 들어오지 않게 비운 자리라 핀 · 이름표를 가리지 않습니다.
const mapStampRing = (outer: 27.0, inner: 22.0);
const mapStampTilt = <String, double>{'jeju': -8, 'east': 6, 'seogwipo': -5, 'west': 9};

/// 압정 모양 핀(웹 lib/mapStamp.ts 의 PUSHPIN 과 같은 값): 바늘 끝이 명소 자리, 오른쪽 위로 비스듬히 꽂힌 머리.
/// 머리 크기는 예전 동그라미 핀(반지름 4.5)과 비슷하게. 값은 그림 좌표(바늘 끝 기준).
const pushpinHead = Offset(5, -13);
const pushpinHeadR = 5.0;

/// 도장 다음에 떨어지는 명소 핀(웹 lib/mapStamp.ts 의 pinDropDelayMs 와 같은 값).
/// 도장이 찍힌 뒤(0.38초) 고른 권역의 핀이 0.09초 간격으로, 늦어도 1.1초 안에 떨어지기 시작합니다.
const pinDropLength = Duration(milliseconds: 450);
int pinDropDelayMs(int i) => math.min(stampThunkDuration.inMilliseconds + i * 90, 1100);

/// 도장 + 핀이 모두 끝나는 시간. 핀이 없으면 도장 길이만큼.
Duration mapStampTimeline(int dropCount) =>
    dropCount == 0 ? stampThunkDuration : Duration(milliseconds: pinDropDelayMs(dropCount - 1) + pinDropLength.inMilliseconds);

/// 핀 하나가 떨어지는 진행(0~1)에 따른 위치(그림 좌표로 위로 얼마나 떠 있나)와 불투명도.
/// 웹과 같이 28 위에서 시작해 살짝 튕기며 내려앉습니다.
({double dy, double opacity}) pinDropAt(double p) {
  final t = p.clamp(0.0, 1.0);
  return (dy: -28 * (1 - Curves.easeOutBack.transform(t)), opacity: math.min(1.0, t * 2));
}

class ZoneMap extends StatelessWidget {
  const ZoneMap({super.key, required this.selected, required this.onChoose, required this.pins, required this.counts});

  /// 강조할 권역 id ('전체'면 null)
  final String? selected;
  final ValueChanged<String> onChoose;
  final List<MapPin> pins;

  /// 권역 id 별 곳 수. 불러오는 중이면 null(곳 수 동그라미를 숨김)
  final Map<String, int>? counts;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final map = scope.content.zoneMap;
    final scheme = Theme.of(context).colorScheme;
    final timeline = mapStampTimeline(selected == null ? 0 : pins.where((pin) => pin.zone == selected).length);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        AspectRatio(
          aspectRatio: map.view.width / map.view.height,
          child: LayoutBuilder(
            builder: (context, box) {
              final scale = box.maxWidth / map.view.width;
              final pills = layoutPills(map, t.map('zones.names'), counts, scale, scheme);
              return Semantics(
                label: t.t('zones.svgTitle'),
                child: GestureDetector(
                  onTapUp: (d) {
                    final p = d.localPosition / scale + map.view.topLeft;
                    final pill = pills.where((pill) => pill.rect.contains(p)).firstOrNull;
                    onChoose(pill?.id ?? map.zoneAtPoint(p));
                  },
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    // 권역을 고를 때마다(key) 도장이 새로 '쾅' 찍히고, 이어서 그 권역 핀이 하나씩 떨어집니다.
                    // 동작 줄이기면 바로 다 찍힌 모습.
                    child: TweenAnimationBuilder<double>(
                      key: ValueKey('map-stamp-${selected ?? 'none'}'),
                      tween: Tween(begin: MediaQuery.disableAnimationsOf(context) ? 1 : 0, end: 1),
                      duration: timeline,
                      builder: (context, progress, _) => CustomPaint(
                      size: Size(box.maxWidth, box.maxHeight),
                      painter: _ZonePainter(
                        map: map,
                        scale: scale,
                        selected: selected,
                        stampT: math.min(1.0, progress * timeline.inMilliseconds / stampThunkDuration.inMilliseconds),
                        elapsedMs: progress * timeline.inMilliseconds,
                        scheme: scheme,
                        pins: pins,
                        pills: pills,
                        hallasan: _text(t.t('zones.hallasan'), 11, scale, AppColors.ink),
                        north: _text(t.t('zones.north'), 12, scale, AppColors.muted),
                      ),
                    ),
                    ),
                  ),
                ),
              );
            },
          ),
        ),
        const SizedBox(height: 4),
        Text(t.t('zones.caption'), textAlign: TextAlign.center, style: TextStyle(fontSize: 12, color: scheme.onSurfaceVariant)),
      ],
    );
  }
}

/// 그림 좌표로 쓴 글자 크기. 폰처럼 그림이 작게 줄어들면 글자가 너무 작아지지 않게 화면에서 최소 [minPx] 를 지킵니다.
double _fontSize(double size, double scale, {double minPx = 10}) => math.max(size, minPx / scale);

TextPainter _text(String text, double size, double scale, Color color) => TextPainter(
      text: TextSpan(text: text, style: TextStyle(fontSize: _fontSize(size, scale), fontWeight: FontWeight.w700, color: color)),
      textDirection: TextDirection.ltr,
    )..layout();

/// 바다 쪽 이름표 하나: 자리(그림 좌표) · 이름 글자 · 곳 수 글자
class ZonePill {
  ZonePill({required this.id, required this.rect, required this.name, required this.count, required this.unit});
  final String id;
  final Rect rect;
  final TextPainter name;
  final TextPainter? count;
  final double unit; // 이름표 여백 · 동그라미 크기 배율(글자가 커진 만큼 함께 키움)
}

/// 이름표 자리 계산. 그리기와 '누른 곳 찾기'가 같은 자리를 쓰도록 한곳에서 정합니다.
List<ZonePill> layoutPills(JejuMap map, Map<String, String> names, Map<String, int>? counts, double scale, ColorScheme scheme) {
  return [
    for (final entry in map.pills.entries)
      () {
        final id = entry.key;
        final font = _fontSize(13, scale);
        final unit = font / 13;
        final name = TextPainter(
          text: TextSpan(text: names[id] ?? id, style: TextStyle(fontSize: font, fontWeight: FontWeight.w700, color: zoneColor(id, scheme))),
          textDirection: TextDirection.ltr,
        )..layout();
        final count = counts == null
            ? null
            : (TextPainter(
                text: TextSpan(text: '${counts[id] ?? 0}', style: TextStyle(fontSize: 11 * unit, fontWeight: FontWeight.w700, color: Colors.white)),
                textDirection: TextDirection.ltr,
              )..layout());
        final width = 14 * unit + name.width + 6 * unit + (count == null ? 8 * unit : 28 * unit);
        final center = map.pillCenter(entry.value, width);
        return ZonePill(id: id, rect: Rect.fromCenter(center: center, width: width, height: 28 * unit), name: name, count: count, unit: unit);
      }(),
  ];
}

class _ZonePainter extends CustomPainter {
  _ZonePainter({
    required this.map,
    required this.scale,
    required this.selected,
    required this.stampT,
    required this.elapsedMs,
    required this.scheme,
    required this.pins,
    required this.pills,
    required this.hallasan,
    required this.north,
  });
  final JejuMap map;
  final double scale;
  final String? selected;
  final double stampT; // 도장 움직임 진행(0~1)
  final double elapsedMs; // 고른 뒤 지난 시간(핀 떨어지기 차례 계산)
  final ColorScheme scheme;
  final List<MapPin> pins;
  final List<ZonePill> pills;
  final TextPainter hallasan;
  final TextPainter north;

  bool _dimmed(String id) => selected != null && selected != id;

  @override
  void paint(Canvas canvas, Size size) {
    // 그림 좌표(x -40~640)를 위젯 크기에 맞춥니다. 아래는 모두 그림 좌표로 그립니다.
    canvas.scale(scale);
    canvas.translate(-map.view.left, -map.view.top);
    final coast = map.coastPath();

    canvas.drawRect(map.view, Paint()..color = MapColors.sea);
    canvas.drawPath(coast, Paint()..color = MapColors.land);

    // 권역 면 + 흰 점선 경계 (땅 안에만)
    canvas.save();
    canvas.clipPath(coast);
    map.sectors().forEach((id, path) {
      final alpha = selected == id ? 0.28 : _dimmed(id) ? 0.06 : 0.16;
      canvas.drawPath(path, Paint()..color = zoneColor(id, scheme).withValues(alpha: alpha));
    });
    final dash = Paint()
      ..color = Colors.white
      ..strokeWidth = 1.5;
    for (final end in map.boundaryEnds) {
      _dashedLine(canvas, map.hallasan, end, dash);
    }
    canvas.restore();

    // 해안선: 바깥 옅은 띠 + 가는 선
    canvas.drawPath(coast, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5
      ..color = MapColors.coastGlow.withValues(alpha: 0.55));
    canvas.drawPath(coast, Paint()
      ..style = PaintingStyle.stroke
      ..color = MapColors.coast);
    canvas.drawOval(map.udo, Paint()..color = MapColors.land);
    canvas.drawOval(map.udo, Paint()
      ..style = PaintingStyle.stroke
      ..color = MapColors.coast);

    // 한라산: 눈 덮인 꼭대기 + 이름
    final h = map.hallasan;
    canvas.drawPath(Path()
      ..moveTo(h.dx, h.dy - 13)
      ..relativeLineTo(11, 16)
      ..relativeLineTo(-22, 0)
      ..close(), Paint()..color = MapColors.peak);
    canvas.drawPath(Path()
      ..moveTo(h.dx, h.dy - 13)
      ..relativeLineTo(4, 6)
      ..relativeLineTo(-8, 0)
      ..close(), Paint()..color = Colors.white);
    hallasan.paint(canvas, Offset(h.dx - hallasan.width / 2, h.dy + 16 - hallasan.height / 2));

    // 권역 상징물(고르지 않은 권역은 흐리게)
    map.symbols.forEach((id, at) {
      canvas.save();
      canvas.translate(at.dx, at.dy);
      canvas.scale(map.symbolScale);
      if (_dimmed(id)) canvas.saveLayer(const Rect.fromLTWH(-24, -20, 48, 40), Paint()..color = Colors.black.withValues(alpha: 0.35));
      paintZoneSymbol(canvas, id);
      if (_dimmed(id)) canvas.restore();
      canvas.restore();
    });

    _paintStamp(canvas);

    // 명소 핀(압정): 상징물 위에 그려 혹시 가까워져도 보이게. 폰에서 너무 작아지지 않게 머리는 화면에서 반지름 3.3 이상,
    // 그만큼 바늘 · 그림자도 함께 키웁니다.
    final k = math.max(pushpinHeadR, 3.3 / scale) / pushpinHeadR;
    var order = 0; // 고른 권역 핀의 떨어지는 차례
    for (final pin in pins) {
      var at = map.project(pin.lat, pin.lng);
      var alpha = _dimmed(pin.zone) ? 0.2 : 1.0;
      if (selected != null && pin.zone == selected) {
        final f = pinDropAt((elapsedMs - pinDropDelayMs(order++)) / pinDropLength.inMilliseconds);
        if (f.opacity <= 0) continue;
        at = at.translate(0, f.dy);
        alpha = f.opacity;
      }
      _paintPushpin(canvas, at, k, zoneColor(pin.zone, scheme), alpha);
    }

    north.paint(canvas, Offset(map.view.right - 10 - north.width, 18 - north.height / 2));

    // 바다 쪽 이름표
    for (final pill in pills) {
      final color = zoneColor(pill.id, scheme);
      final dim = _dimmed(pill.id);
      if (dim) canvas.saveLayer(pill.rect.inflate(2), Paint()..color = Colors.black.withValues(alpha: 0.35));
      final rrect = RRect.fromRectAndRadius(pill.rect, Radius.circular(pill.rect.height / 2));
      canvas.drawRRect(rrect, Paint()..color = Colors.white);
      canvas.drawRRect(rrect, Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = color);
      pill.name.paint(canvas, Offset(pill.rect.left + 14 * pill.unit, pill.rect.center.dy - pill.name.height / 2));
      final count = pill.count;
      if (count != null) {
        final c = Offset(pill.rect.right - 15 * pill.unit, pill.rect.center.dy);
        canvas.drawCircle(c, 10 * pill.unit, Paint()..color = color);
        count.paint(canvas, c - Offset(count.width / 2, count.height / 2));
      }
      if (dim) canvas.restore();
    }
  }

  /// 4 그리고 4 쉬는 점선 (Canvas 에는 점선 그리기가 없어 직접 나눕니다)
  void _dashedLine(Canvas canvas, Offset from, Offset to, Paint paint) {
    final length = (to - from).distance;
    final step = (to - from) / length;
    for (var d = 0.0; d < length; d += 8) {
      canvas.drawLine(from + step * d, from + step * math.min(d + 4, length), paint);
    }
  }

  /// 압정 하나: 바늘 끝(at)에 옅은 그림자, 회색 바늘, 권역 색 머리 + 작은 반짝임(웹 Pushpin 과 같은 모양).
  void _paintPushpin(Canvas canvas, Offset at, double k, Color color, double alpha) {
    final head = at + pushpinHead * k;
    canvas.drawOval(Rect.fromCenter(center: at + Offset(0, k), width: 8 * k, height: 3 * k), Paint()..color = AppColors.ink.withValues(alpha: 0.18 * alpha));
    canvas.drawLine(
      at,
      head + Offset(-1, 3) * k,
      Paint()
        ..color = AppColors.muted.withValues(alpha: alpha)
        ..strokeWidth = 1.5 * k
        ..strokeCap = StrokeCap.round,
    );
    canvas.drawCircle(head, pushpinHeadR * k, Paint()..color = color.withValues(alpha: alpha));
    canvas.drawCircle(head, pushpinHeadR * k, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = k
      ..color = Colors.white.withValues(alpha: alpha));
    canvas.drawCircle(head + Offset(-1.6, -1.6) * k, 1.5 * k, Paint()..color = Colors.white.withValues(alpha: 0.7 * alpha));
  }

  /// 고른 권역의 도장: 바깥 실선 · 안쪽 점선 고리, 권역 색 잉크, 구역 머리 도장과 같은 움직임(stampThunkAt).
  void _paintStamp(Canvas canvas) {
    final id = selected;
    final at = id == null ? null : map.symbols[id];
    if (id == null || at == null) return;
    final f = stampThunkAt(stampT);
    final ink = Paint()
      ..style = PaintingStyle.stroke
      ..color = zoneColor(id, scheme).withValues(alpha: f.opacity.clamp(0.0, 1.0));
    canvas.save();
    canvas.translate(at.dx, at.dy);
    canvas.rotate(((mapStampTilt[id] ?? -6) + f.extraTilt) * math.pi / 180);
    canvas.scale(f.scale);
    canvas.drawCircle(Offset.zero, mapStampRing.outer, ink..strokeWidth = 2.5);
    // 안쪽 점선: 짧은 호를 돌아가며 그립니다(웹 strokeDasharray 3 3 과 비슷한 간격).
    ink.strokeWidth = 1;
    final rect = Rect.fromCircle(center: Offset.zero, radius: mapStampRing.inner);
    const dashes = 23;
    for (var i = 0; i < dashes; i++) {
      canvas.drawArc(rect, i * 2 * math.pi / dashes, math.pi / dashes, false, ink);
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_ZonePainter old) => true; // 고른 권역 · 핀 · 크기 · 색이 바뀔 때마다 다시 그려도 가벼운 그림입니다.
}
