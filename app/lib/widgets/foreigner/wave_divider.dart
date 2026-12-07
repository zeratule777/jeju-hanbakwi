import 'package:flutter/material.dart';

/// 여행자 화면 섹션 사이의 물결 경계선(웹 WaveDivider 와 같은 모양 · 빠르기).
/// 앞 줄(진하게) · 뒤 줄(옅게)이 서로 다른 빠르기로 왼쪽으로 흘러 잔물결처럼 보입니다. 꾸밈이라 화면 읽기에서 뺍니다.

/// 물결 한 폭(웹 viewBox 단위)과 한 마디 길이. 폭이 마디로 나누어떨어져야 되풀이할 때 이음매가 안 보입니다.
const waveWidth = 480.0;
const waveLength = 60.0;

/// 선 높이
const waveHeight = 16.0;

/// 한 폭을 흘러가는 데 걸리는 시간(초): 앞 줄 · 뒤 줄 (웹 WAVE_DURATIONS 와 같은 값)
const waveSeconds = (front: 14, back: 22);

/// 두 줄이 함께 처음 모양으로 돌아오는 시간(14 와 22 의 최소공배수). 컨트롤러 한 바퀴가 이 길이라 끊김 없이 되풀이됩니다.
const waveCycle = Duration(seconds: 154);

/// 한 바퀴 진행(0 → 1)에서 각 줄이 한 폭 중 얼마나 흘렀는지(0 ~ 1).
({double front, double back}) waveOffsets(double t) {
  final seconds = t * waveCycle.inSeconds;
  return (front: (seconds / waveSeconds.front) % 1, back: (seconds / waveSeconds.back) % 1);
}

class WaveDivider extends StatefulWidget {
  const WaveDivider({super.key, required this.color, this.animate = true});
  final Color color; // 그 언어 화면의 강조색
  final bool animate; // 시험에서는 끔(계속 움직이면 화면이 '멈춘 때'를 기다리는 시험이 끝나지 않음)

  @override
  State<WaveDivider> createState() => _WaveDividerState();
}

class _WaveDividerState extends State<WaveDivider> with SingleTickerProviderStateMixin {
  late final AnimationController _flow = AnimationController(vsync: this, duration: waveCycle);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // 동작 줄이기를 켠 사람에게는 멈춘 선으로 보입니다.
    final run = widget.animate && !MediaQuery.disableAnimationsOf(context);
    if (run && !_flow.isAnimating) {
      _flow.repeat();
    } else if (!run) {
      _flow.stop();
    }
  }

  @override
  void dispose() {
    _flow.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ExcludeSemantics(
      child: SizedBox(
        key: const ValueKey('wave-divider'),
        height: waveHeight,
        width: double.infinity,
        child: CustomPaint(painter: _WavePainter(flow: _flow, color: widget.color)),
      ),
    );
  }
}

class _WavePainter extends CustomPainter {
  _WavePainter({required this.flow, required this.color}) : super(repaint: flow);
  final Animation<double> flow;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final o = waveOffsets(flow.value);
    // 웹처럼 화면 폭에 맞춰 가로로 늘립니다(넓은 화면은 물결이 길고 완만해짐).
    final sx = size.width / waveWidth;
    canvas.save();
    canvas.clipRect(Offset.zero & size);
    _line(canvas, size, sx, o.back, 3, 0.25);
    _line(canvas, size, sx, o.front, 5, 0.55);
    canvas.restore();
  }

  void _line(Canvas canvas, Size size, double sx, double offset, double amplitude, double opacity) {
    final mid = size.height / 2;
    final half = waveLength / 2;
    final path = Path()..moveTo(0, mid);
    for (var x = 0.0; x < waveWidth * 2; x += waveLength) {
      path.quadraticBezierTo((x + half / 2) * sx, mid - amplitude, (x + half) * sx, mid);
      path.quadraticBezierTo((x + half * 1.5) * sx, mid + amplitude, (x + waveLength) * sx, mid);
    }
    canvas.save();
    canvas.translate(-offset * waveWidth * sx, 0);
    canvas.drawPath(
      path,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = color.withValues(alpha: opacity),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_WavePainter old) => old.color != color;
}
