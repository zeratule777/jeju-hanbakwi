import 'package:flutter/material.dart';

import '../../theme.dart';
import 'foreigner_scope.dart';

/// 그림에서 누른 위치가 어느 권역인지. 타원 가운데(한라산)를 기준으로
/// 위 · 아래 쪽이 더 가까우면 제주시(북) · 서귀포시(남), 옆이 더 가까우면 동부 · 서부.
/// 화면 없이 테스트하려고 밖으로 뺐습니다.
String zoneAt(Offset point, Size size) {
  final dx = (point.dx - size.width / 2) / (size.width / 2);
  final dy = (point.dy - size.height / 2) / (size.height / 2);
  if (dy.abs() > dx.abs()) return dy < 0 ? 'jeju' : 'seogwipo';
  return dx > 0 ? 'east' : 'west';
}

/// 권역 색: 그림 조각 · 명소 타일 윗선에 같은 색을 써서 어느 권역인지 맞춰 보게 합니다.
Color zoneColor(String? id, ColorScheme scheme) => switch (id) {
      'jeju' || 'east' => scheme.primary,
      'seogwipo' || 'west' => scheme.secondary,
      _ => AppColors.line,
    };

/// 한라산을 가운데 둔 네 권역 그림. 무엇을 골랐는지는 부르는 쪽(ZoneSpots)이 갖고 있어,
/// 옆의 칩 · 아래 명소 타일과 같은 선택을 함께 씁니다(웹 ZoneMap 과 같은 구조).
class ZoneMap extends StatelessWidget {
  const ZoneMap({super.key, required this.selected, required this.onChoose});

  /// 강조할 권역 id ('전체'면 null)
  final String? selected;
  final ValueChanged<String> onChoose;

  @override
  Widget build(BuildContext context) {
    final t = ForeignerScope.of(context).t;
    final names = t.map('zones.names');
    final scheme = Theme.of(context).colorScheme;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // 폰 한 화면에 그림 · 칩 · 사진 한 줄이 함께 담기도록 그림을 조금 납작하게(2:1), 북쪽 표시는 그림 안 오른쪽 위에.
        AspectRatio(
          aspectRatio: 2.0,
          child: LayoutBuilder(
            builder: (context, box) {
              final size = Size(box.maxWidth, box.maxHeight);
              return Semantics(
                label: t.t('zones.svgTitle'),
                child: GestureDetector(
                  onTapUp: (d) => onChoose(zoneAt(d.localPosition, size)),
                  child: CustomPaint(
                    size: size,
                    painter: _ZonePainter(selected: selected, primary: scheme.primary, secondary: scheme.secondary),
                    child: Stack(
                      children: [
                        _ZoneLabels(names: names, hallasan: t.t('zones.hallasan')),
                        Align(
                          alignment: Alignment.topRight,
                          child: Text(t.t('zones.north'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
                        ),
                      ],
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

class _ZoneLabels extends StatelessWidget {
  const _ZoneLabels({required this.names, required this.hallasan});
  final Map<String, String> names;
  final String hallasan;

  @override
  Widget build(BuildContext context) {
    const style = TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.ink);
    return Stack(
      children: [
        Align(alignment: const Alignment(0, -0.62), child: Text(names['jeju']!, style: style)),
        Align(alignment: const Alignment(0, 0.66), child: Text(names['seogwipo']!, style: style)),
        Align(alignment: const Alignment(0.7, 0), child: Text(names['east']!, style: style)),
        Align(alignment: const Alignment(-0.7, 0), child: Text(names['west']!, style: style)),
        Align(
          alignment: const Alignment(0, 0.36), // 가운데 세모(한라산) 바로 아래
          child: Text(hallasan, style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: AppColors.ink)),
        ),
      ],
    );
  }
}

class _ZonePainter extends CustomPainter {
  _ZonePainter({required this.selected, required this.primary, required this.secondary});
  final String? selected;
  final Color primary;
  final Color secondary;

  @override
  void paint(Canvas canvas, Size size) {
    final oval = Rect.fromLTWH(4, 4, size.width - 8, size.height - 8);
    final c = oval.center;
    // 네 조각: 가운데에서 타원의 네 모서리 방향으로 자른 부채꼴
    final corners = {
      'jeju': [oval.topLeft, oval.topRight],
      'east': [oval.topRight, oval.bottomRight],
      'seogwipo': [oval.bottomRight, oval.bottomLeft],
      'west': [oval.bottomLeft, oval.topLeft],
    };
    canvas.save();
    canvas.clipPath(Path()..addOval(oval));
    corners.forEach((id, pts) {
      final isSel = id == selected;
      final base = (id == 'jeju' || id == 'east') ? primary : secondary;
      final dimmed = selected != null && !isSel;
      final paint = Paint()..color = base.withValues(alpha: isSel ? 0.35 : dimmed ? 0.04 : 0.12);
      canvas.drawPath(
        Path()
          ..moveTo(c.dx, c.dy)
          ..lineTo(pts[0].dx, pts[0].dy)
          ..lineTo(pts[1].dx, pts[1].dy)
          ..close(),
        paint,
      );
    });
    final line = Paint()
      ..color = Colors.white
      ..strokeWidth = 3;
    canvas.drawLine(oval.topLeft, oval.bottomRight, line);
    canvas.drawLine(oval.topRight, oval.bottomLeft, line);
    canvas.restore();
    canvas.drawOval(oval, Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..color = AppColors.line);
    // 한라산: 가운데 세모
    final h = size.height * 0.16;
    canvas.drawPath(
      Path()
        ..moveTo(c.dx, c.dy - h)
        ..lineTo(c.dx - h * 0.8, c.dy + h * 0.35)
        ..lineTo(c.dx + h * 0.8, c.dy + h * 0.35)
        ..close(),
      Paint()..color = AppColors.ink.withValues(alpha: 0.85),
    );
  }

  @override
  bool shouldRepaint(_ZonePainter old) => old.selected != selected || old.primary != primary;
}
