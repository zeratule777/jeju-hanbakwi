import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../theme.dart';

/// 웹 '쾅' 움직임(0.38초, globals.css 의 stamp-thunk)과 같은 모양:
/// 크게(1.9배) 더 기울어진 채 떨어져 → 0.9배로 눌렸다가 → 1.06 → 제자리.
const stampThunkDuration = Duration(milliseconds: 380);

/// 움직임 진행(0~1)에서 크기 · 더 기울어짐(도) · 불투명도. 화면 없이 테스트하려고 순수 함수로 둡니다.
({double scale, double extraTilt, double opacity}) stampThunkAt(double t) {
  double lerp(double a, double b, double x) => a + (b - a) * x;
  if (t <= 0.55) {
    final x = Curves.easeIn.transform(t / 0.55);
    return (scale: lerp(1.9, 0.9, x), extraTilt: lerp(-16, 0, x), opacity: x);
  }
  if (t <= 0.75) {
    final x = (t - 0.55) / 0.2;
    return (scale: lerp(0.9, 1.06, x), extraTilt: 0, opacity: 1);
  }
  final x = (t - 0.75) / 0.25;
  return (scale: lerp(1.06, 1.0, x), extraTilt: 0, opacity: 1);
}

/// '쾅' 찍히는 움직임을 [child] 에 입힙니다. [controller] 가 0 → 1 로 움직일 때 찍히고, 끝나면 [tilt] 도로 기울어진 채 멈춥니다.
class StampThunk extends AnimatedWidget {
  const StampThunk({super.key, required Animation<double> controller, required this.tilt, required this.child}) : super(listenable: controller);
  final double tilt;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final f = stampThunkAt((listenable as Animation<double>).value);
    return Opacity(
      opacity: f.opacity.clamp(0, 1),
      child: Transform.rotate(
        angle: (tilt + f.extraTilt) * math.pi / 180,
        child: Transform.scale(scale: f.scale, child: child),
      ),
    );
  }
}

/// 여행자 화면 구역 머리의 '입국 도장' 아이콘(웹 SectionStamp 와 같은 모양): 두 겹 테두리(바깥 실선 · 안쪽 점선) 둥근 도장.
/// 구역이 처음 그려질 때(목록이 그 근처까지 내려왔을 때) 한 번 찍힙니다. "애니메이션 줄이기"를 켜면 움직이지 않습니다.
class SectionStamp extends StatefulWidget {
  const SectionStamp({super.key, required this.sectionId, required this.icon});
  final String sectionId;
  final IconData icon;

  @override
  State<SectionStamp> createState() => _SectionStampState();
}

class _SectionStampState extends State<SectionStamp> with SingleTickerProviderStateMixin {
  late final AnimationController _thunk = AnimationController(vsync: this, duration: stampThunkDuration, value: 1);
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    if (!MediaQuery.disableAnimationsOf(context)) _thunk.forward(from: 0);
  }

  @override
  void dispose() {
    _thunk.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final (ink, tilt) = StampInks.forSection(widget.sectionId);
    return StampThunk(
      controller: _thunk,
      tilt: tilt,
      child: Container(
        width: 48,
        height: 48,
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.6),
          shape: BoxShape.circle,
          border: Border.all(color: ink, width: 2.5),
        ),
        child: CustomPaint(
          painter: _DashedRingPainter(ink),
          child: Center(child: Icon(widget.icon, color: ink, size: 22)),
        ),
      ),
    );
  }
}

/// 도장 안쪽 점선 테 (웹 outline: 1px dashed, outline-offset -8px)
class _DashedRingPainter extends CustomPainter {
  const _DashedRingPainter(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;
    final r = size.shortestSide / 2 - 5.5; // 바깥 테 안쪽으로 조금 들어가서
    const dashes = 22;
    const sweep = 2 * math.pi / dashes;
    final rect = Rect.fromCircle(center: size.center(Offset.zero), radius: r);
    for (var i = 0; i < dashes; i++) {
      canvas.drawArc(rect, i * sweep, sweep * 0.55, false, paint);
    }
  }

  @override
  bool shouldRepaint(_DashedRingPainter old) => old.color != color;
}
