import 'dart:math' as math;

import 'package:flutter/material.dart';

/// 화면 바탕에 옅게 깔리는 무늬. 웹(globals.css)의 언어별 무늬를 앱에서 직접 그립니다.
/// 홈: 감귤 · en: 물결 · zh: 구름 · zht: 격자 · ja: 청해파(겹친 반원)
enum BackdropPattern { tangerine, waves, clouds, lattice, seigaiha }

BackdropPattern? patternFor(String lang) => switch (lang) {
      'home' => BackdropPattern.tangerine,
      'en' => BackdropPattern.waves,
      'zh' => BackdropPattern.clouds,
      'zht' => BackdropPattern.lattice,
      'ja' => BackdropPattern.seigaiha,
      _ => null, // 한국어 견본 · 탐색은 무늬 없음
    };

/// [child] 뒤에 무늬를 깝니다. 무늬는 글자 대비를 해치지 않게 아주 옅게(알파 0.08~0.16) 그립니다.
class PatternBackdrop extends StatelessWidget {
  const PatternBackdrop({super.key, required this.pattern, required this.color, required this.child});
  final BackdropPattern? pattern;
  final Color color;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final p = pattern;
    if (p == null) return child;
    return Stack(
      children: [
        Positioned.fill(
          child: IgnorePointer(child: CustomPaint(painter: _PatternPainter(p, color))),
        ),
        child,
      ],
    );
  }
}

class _PatternPainter extends CustomPainter {
  _PatternPainter(this.pattern, this.color);
  final BackdropPattern pattern;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    switch (pattern) {
      case BackdropPattern.tangerine:
        _tangerines(canvas, size);
      case BackdropPattern.waves:
        _waves(canvas, size);
      case BackdropPattern.clouds:
        _clouds(canvas, size);
      case BackdropPattern.lattice:
        _lattice(canvas, size);
      case BackdropPattern.seigaiha:
        _seigaiha(canvas, size);
    }
  }

  // 귤: 동그라미 + 작은 잎. 줄마다 반 칸씩 엇갈려 놓습니다.
  void _tangerines(Canvas canvas, Size size) {
    final fruit = Paint()..color = const Color(0xFFF59E5B).withValues(alpha: 0.18);
    final leaf = Paint()..color = const Color(0xFF6BA368).withValues(alpha: 0.22);
    const gap = 72.0;
    for (var row = 0; row * gap < size.height + gap; row++) {
      final shift = row.isOdd ? gap / 2 : 0.0;
      for (var x = -gap; x < size.width + gap; x += gap) {
        final c = Offset(x + shift + 20, row * gap + 24);
        canvas.drawCircle(c, 9, fruit);
        canvas.save();
        canvas.translate(c.dx + 3, c.dy - 10);
        canvas.rotate(-0.6);
        canvas.drawOval(const Rect.fromLTWH(0, -2.5, 9, 5), leaf);
        canvas.restore();
      }
    }
  }

  void _waves(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color.withValues(alpha: 0.14)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4;
    for (var y = 12.0; y < size.height; y += 28) {
      final path = Path()..moveTo(0, y);
      for (var x = 0.0; x <= size.width; x += 4) {
        path.lineTo(x, y + math.sin(x / 18) * 4);
      }
      canvas.drawPath(path, paint);
    }
  }

  // 구름: 작은 반원 세 개를 이은 덩어리
  void _clouds(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color.withValues(alpha: 0.14)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4;
    const gap = 90.0;
    for (var row = 0; row * 64 < size.height + 64; row++) {
      final shift = row.isOdd ? gap / 2 : 0.0;
      for (var x = -gap; x < size.width + gap; x += gap) {
        final base = Offset(x + shift, row * 64.0 + 30);
        for (var i = 0; i < 3; i++) {
          final r = i == 1 ? 10.0 : 7.0;
          canvas.drawArc(Rect.fromCircle(center: base + Offset(i * 13.0, i == 1 ? -3 : 0), radius: r), math.pi, math.pi, false, paint);
        }
      }
    }
  }

  void _lattice(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color.withValues(alpha: 0.10)
      ..strokeWidth = 1;
    const gap = 26.0;
    for (var x = 0.0; x < size.width; x += gap) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), paint);
    }
    for (var y = 0.0; y < size.height; y += gap) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), paint);
    }
  }

  // 청해파: 겹겹의 반원이 비늘처럼 이어지는 일본 전통 무늬
  void _seigaiha(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color.withValues(alpha: 0.12)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2;
    const r = 22.0;
    for (var row = 0; row * r < size.height + r * 2; row++) {
      final shift = row.isOdd ? r : 0.0;
      for (var x = -r * 2; x < size.width + r * 2; x += r * 2) {
        final c = Offset(x + shift, row * r);
        for (final k in const [1.0, 0.7, 0.4]) {
          canvas.drawArc(Rect.fromCircle(center: c, radius: r * k), math.pi, math.pi, false, paint);
        }
      }
    }
  }

  @override
  bool shouldRepaint(_PatternPainter oldDelegate) => oldDelegate.pattern != pattern || oldDelegate.color != color;
}
