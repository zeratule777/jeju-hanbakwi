import 'dart:async';

import 'package:flutter/material.dart';

import '../../foreigner/foreigner_logic.dart';
import 'foreigner_scope.dart';

/// 첫머리: 화면 가득 큰 사진이 몇 초마다 넘어가고, 그 위에 [child](제목 · 언어 바꾸기 …)를 얹습니다.
/// 사진은 CC 라이선스라 저작자 표시(credit)를 늘 보여 줍니다.
class HeroCarousel extends StatefulWidget {
  const HeroCarousel({super.key, required this.child, this.autoPlay = true});
  final Widget child;

  /// 테스트에서는 끕니다(타이머가 남아 있으면 테스트가 끝나지 않음).
  final bool autoPlay;

  @override
  State<HeroCarousel> createState() => _HeroCarouselState();
}

class _HeroCarouselState extends State<HeroCarousel> {
  int _index = 0;
  bool _playing = true;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _playing = widget.autoPlay;
    _restartTimer();
  }

  void _restartTimer() {
    _timer?.cancel();
    if (!_playing) return;
    _timer = Timer.periodic(const Duration(seconds: 6), (_) => _step(1));
  }

  void _step(int step) {
    final count = ForeignerScope.of(context).content.heroSlides.length;
    setState(() => _index = stepIndex(_index, count, step));
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final slides = slidesStartingAt(scope.content.heroSlides, scope.content.heroFirst(scope.lang));
    final slide = slides[_index % slides.length];
    // 사진 위 한 줄은 웹 사진 주소(/hero/S001.jpg)로 찾습니다.
    final line = t.map('hero.lines')['/hero/${slide.src.split('/').last}'] ?? '';
    final names = [slide.ko, for (final l in scope.shows) slide.names[l] ?? ''].where((n) => n.isNotEmpty).toSet().join('   ');

    return SizedBox(
      height: 560,
      child: Stack(
        fit: StackFit.expand,
        children: [
          AnimatedSwitcher(
            duration: const Duration(milliseconds: 600),
            // 기본 틀은 사진을 원래 비율로 가운데 두어 위아래가 비어 보입니다(에뮬레이터에서 발견).
            // 사진이 첫머리 칸을 꽉 채우도록 틀을 늘립니다.
            layoutBuilder: (current, previous) => Stack(
              fit: StackFit.expand,
              children: [...previous, if (current != null) current],
            ),
            child: Image.asset(
              slide.src,
              key: ValueKey(slide.src),
              fit: BoxFit.cover,
              semanticLabel: fill(t.t('hero.alt'), {'name': slide.names['en'] ?? slide.ko}),
            ),
          ),
          // 글자가 사진 위에서도 읽히도록 위아래를 어둡게 덮습니다.
          const DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.topCenter,
                end: Alignment.bottomCenter,
                // 시장처럼 복잡한 사진 위에서도 설명 글이 읽히도록 글이 놓이는 위쪽 절반을 충분히 어둡게.
                colors: [Color(0x99000000), Color(0x77000000), Color(0x33000000), Color(0xCC000000)],
                stops: [0, 0.5, 0.7, 1],
              ),
            ),
          ),
          // 저작자 표시가 긴 사진(기관 이름 + 라이선스)도 화면 밖으로 나가지 않게 왼쪽 끝을 막고 말줄임합니다.
          Positioned(
            top: 8,
            left: 8,
            right: 8,
            child: Align(
              alignment: Alignment.centerRight,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(color: Colors.black54, borderRadius: BorderRadius.circular(999)),
                child: Text(
                  '${t.t('hero.photo')}: ${slide.credit}',
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(color: Colors.white, fontSize: 11),
                ),
              ),
            ),
          ),
          Positioned(left: 16, right: 16, top: 48, child: widget.child),
          Positioned(
            left: 16,
            right: 16,
            bottom: 12,
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(line, style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 15)),
                      Text(names, style: const TextStyle(color: Colors.white70, fontSize: 12)),
                    ],
                  ),
                ),
                _RoundButton(icon: Icons.chevron_left, label: t.t('hero.prev'), onTap: () => _step(-1)),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 6),
                  child: Text('${_index % slides.length + 1} / ${slides.length}', style: const TextStyle(color: Colors.white)),
                ),
                _RoundButton(
                  icon: _playing ? Icons.pause : Icons.play_arrow,
                  label: t.t(_playing ? 'hero.pause' : 'hero.play'),
                  onTap: () {
                    setState(() => _playing = !_playing);
                    _restartTimer();
                  },
                ),
                const SizedBox(width: 6),
                _RoundButton(icon: Icons.chevron_right, label: t.t('hero.next'), onTap: () => _step(1)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _RoundButton extends StatelessWidget {
  const _RoundButton({required this.icon, required this.label, required this.onTap});
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: label,
      child: InkResponse(
        onTap: onTap,
        radius: 24,
        child: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(shape: BoxShape.circle, border: Border.all(color: Colors.white54)),
          child: Icon(icon, color: Colors.white, size: 20),
        ),
      ),
    );
  }
}
