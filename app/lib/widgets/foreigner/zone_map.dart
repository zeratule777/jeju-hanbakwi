import 'package:flutter/material.dart';

import '../../foreigner/foreigner_content.dart';
import '../../foreigner/foreigner_logic.dart';
import '../../theme.dart';
import 'foreigner_scope.dart';
import 'open_link.dart';

/// 그림에서 누른 위치가 어느 권역인지. 타원 가운데(한라산)를 기준으로
/// 위 · 아래 쪽이 더 가까우면 제주시(북) · 서귀포시(남), 옆이 더 가까우면 동부 · 서부.
/// 화면 없이 테스트하려고 밖으로 뺐습니다.
String zoneAt(Offset point, Size size) {
  final dx = (point.dx - size.width / 2) / (size.width / 2);
  final dy = (point.dy - size.height / 2) / (size.height / 2);
  if (dy.abs() > dx.abs()) return dy < 0 ? 'jeju' : 'seogwipo';
  return dx > 0 ? 'east' : 'west';
}

/// '낯선 지리, 네 권역으로 한눈에': 한라산을 가운데 둔 타원 그림 + 고른 권역의 추천 명소.
class ZoneMap extends StatefulWidget {
  const ZoneMap({super.key});

  @override
  State<ZoneMap> createState() => _ZoneMapState();
}

class _ZoneMapState extends State<ZoneMap> {
  String? _zone;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final names = t.map('zones.names');
    final zones = scope.content.zones;
    final selected = zones.where((z) => z.id == _zone).firstOrNull;
    final scheme = Theme.of(context).colorScheme;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Wrap(
              spacing: 6,
              children: [
                for (final z in zones)
                  ChoiceChip(
                    label: Text(names[z.id]!),
                    selected: z.id == _zone,
                    onSelected: (_) => setState(() => _zone = z.id),
                  ),
              ],
            ),
            const SizedBox(height: 8),
            Align(
              alignment: Alignment.centerRight,
              child: Text(t.t('zones.north'), style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700)),
            ),
            AspectRatio(
              aspectRatio: 1.7,
              child: LayoutBuilder(
                builder: (context, box) {
                  final size = Size(box.maxWidth, box.maxHeight);
                  return Semantics(
                    label: t.t('zones.svgTitle'),
                    child: GestureDetector(
                      onTapUp: (d) => setState(() => _zone = zoneAt(d.localPosition, size)),
                      child: CustomPaint(
                        size: size,
                        painter: _ZonePainter(selected: _zone, primary: scheme.primary, secondary: scheme.secondary),
                        child: _ZoneLabels(names: names, hallasan: t.t('zones.hallasan')),
                      ),
                    ),
                  );
                },
              ),
            ),
            const SizedBox(height: 4),
            Text(t.t('zones.caption'), textAlign: TextAlign.center, style: TextStyle(fontSize: 12, color: scheme.onSurfaceVariant)),
            const Divider(height: 24),
            if (selected == null)
              Column(
                children: [
                  Icon(Icons.touch_app_outlined, color: scheme.onSurfaceVariant),
                  Text(t.t('zones.emptyTitle'), style: const TextStyle(fontWeight: FontWeight.w700)),
                  Text(t.t('zones.emptyBody'), textAlign: TextAlign.center, style: TextStyle(fontSize: 13, color: scheme.onSurfaceVariant)),
                ],
              )
            else
              _ZoneSpots(zone: selected),
          ],
        ),
      ),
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
      final paint = Paint()..color = base.withValues(alpha: isSel ? 0.35 : 0.12);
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

class _ZoneSpots extends StatelessWidget {
  const _ZoneSpots({required this.zone});
  final Zone zone;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final name = t.map('zones.names')[zone.id]!;
    final kinds = t.map('zones.kinds');
    final tips = t.map('zones.tips');
    final scheme = Theme.of(context).colorScheme;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(fill(t.t('zones.listTitle'), {'zone': name}), style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
        Text(t.map('zones.leads')[zone.id]!, style: TextStyle(fontSize: 13, color: scheme.onSurfaceVariant)),
        const SizedBox(height: 8),
        for (final s in zone.spots)
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text.rich(TextSpan(children: [
              TextSpan(text: s.ko, style: const TextStyle(fontWeight: FontWeight.w700)),
              TextSpan(
                text: '  ${[for (final l in scope.shows) s.names[l] ?? ''].where((x) => x.isNotEmpty).join(' · ')}',
                style: TextStyle(fontSize: 13, color: scheme.onSurfaceVariant),
              ),
            ])),
            subtitle: Text('${kinds[s.kind] ?? s.kind} · ${tips[s.ko] ?? ''}', style: const TextStyle(fontSize: 13)),
            trailing: IconButton(
              tooltip: t.t('zones.openMap'),
              icon: Icon(Icons.map_outlined, color: scheme.secondary),
              onPressed: () => openLink(context, googleMapUri(s.mapQuery)),
            ),
          ),
      ],
    );
  }
}
