import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../brand.dart';
import '../theme.dart';
import 'passport_hub.dart';

/// 앱을 처음 켰을 때 한 번만: 화면 전체를 덮은 여권 표지가 잠시 뒤 왼쪽으로 넘어가고, 그 뒤 홈(표지 + 도장)이 보입니다.
/// 웹은 홈 도장 면 위에서 넘어가지만, 앱은 폰에서 도장이 아래로 길게 이어져 첫 실행 소개 화면으로 둡니다(docs/design.md).
/// 누르면 바로 열리고, "애니메이션 줄이기"를 켜면 넘기지 않고 바로 홈입니다.

/// 표지가 넘어가기 시작할 때까지 · 넘어가는 시간. 넘기는 시간은 웹(lib/passportIntro.ts)과 같고,
/// 기다리는 시간은 웹(0.4초)보다 깁니다 — 안드로이드 시작 화면이 첫 화면 뒤에도 잠깐 남아 닫힌 표지가 거의 안 보였습니다.
const introWait = Duration(milliseconds: 800);
const introFlip = Duration(milliseconds: 1100);

/// 첫 화면이 그려졌다는 소식을 기다리는 최대 시간. 소식이 안 오는 곳(테스트 등)에서도 이만큼 뒤엔 시작합니다.
const introReadyCap = Duration(seconds: 3);

/// 넘어가는 진행(0~1)에서 기울기(라디안) · 불투명도. 화면 없이 테스트하려고 순수 함수로 둡니다.
/// 웹 .passport-intro 처럼 160도까지 넘기고, 끝 무렵(0.7 이후)에 사라집니다.
({double angle, double opacity}) introFlipAt(double t) {
  final eased = const Cubic(0.6, 0.05, 0.25, 1).transform(t.clamp(0.0, 1.0));
  final fade = t <= 0.7 ? 1.0 : 1 - (t - 0.7) / 0.3;
  return (angle: -160 * math.pi / 180 * eased, opacity: fade.clamp(0.0, 1.0));
}

class PassportIntro extends StatefulWidget {
  const PassportIntro({super.key, required this.word, required this.onDone});

  /// 표지 글씨 '여권 PASSPORT' (foreigner.json 의 hub.passportWord)
  final String word;

  /// 다 넘어갔거나 눌러서 건너뛰면 한 번 부릅니다(본 것으로 남기고 표지를 치움).
  final VoidCallback onDone;

  @override
  State<PassportIntro> createState() => _PassportIntroState();
}

class _PassportIntroState extends State<PassportIntro> with SingleTickerProviderStateMixin {
  late final AnimationController _flip = AnimationController(vsync: this, duration: introFlip);
  bool _done = false;

  void _finish() {
    if (_done) return;
    _done = true;
    widget.onDone();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_flip.isAnimating || _flip.value > 0) return;
    if (MediaQuery.disableAnimationsOf(context)) {
      WidgetsBinding.instance.addPostFrameCallback((_) => _finish());
      return;
    }
    // 첫 화면이 실제로 그려진 뒤부터 잽니다. 시작 화면(스플래시)이 아직 덮고 있는 동안 넘어가 버리면
    // 표지를 보지도 못한 채 '본 것'으로 남기 때문입니다(에뮬레이터 디버그 빌드에서 확인).
    Future.any([WidgetsBinding.instance.waitUntilFirstFrameRasterized, Future<void>.delayed(introReadyCap)])
        .then((_) => Future<void>.delayed(introWait))
        .then((_) {
      if (mounted && !_done) _flip.forward().whenComplete(_finish);
    });
  }

  @override
  void dispose() {
    _flip.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      key: const ValueKey('passport-intro'),
      behavior: HitTestBehavior.opaque,
      onTap: _finish,
      child: AnimatedBuilder(
        animation: _flip,
        builder: (context, child) {
          final f = introFlipAt(_flip.value);
          return Opacity(
            opacity: f.opacity,
            child: Transform(
              alignment: Alignment.centerLeft,
              // 원근(setEntry 3,2)을 주어야 책장처럼 앞으로 넘어오는 모양이 됩니다.
              transform: Matrix4.identity()
                ..setEntry(3, 2, 0.0012)
                ..rotateY(f.angle),
              child: child,
            ),
          );
        },
        // Material: 글자에 기본 글자 모양을 주어(없으면 노란 밑줄) 표지 바탕도 함께 칠합니다.
        child: Material(
          color: AppColors.passportCover,
          child: SafeArea(
            child: Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const PassportEmblem(size: 140),
                  const SizedBox(height: 20),
                  Text(widget.word,
                      style: const TextStyle(color: AppColors.passportGold, fontSize: 14, fontWeight: FontWeight.w700, letterSpacing: 3)),
                  const SizedBox(height: 8),
                  const Text(Brand.name, style: TextStyle(color: AppColors.passportGold, fontSize: 28, fontWeight: FontWeight.w800)),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
