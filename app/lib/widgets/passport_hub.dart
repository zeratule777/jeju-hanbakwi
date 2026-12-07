import 'package:flutter/material.dart';

import '../brand.dart';
import '../foreigner/foreigner_content.dart';
import '../theme.dart';
import 'foreigner/section_stamp.dart';

/// 홈 첫 칸: 여권 표지(제주 말 인사 '혼저옵서예!') — 웹 components/home/PassportHub.tsx 와 같은 모양.
/// 앱은 스크롤이 편해, 아래 도장(우표 사진)은 2×2 가 아니라 위에서 아래로 한 장씩 둡니다.
class PassportCover extends StatelessWidget {
  const PassportCover({super.key, required this.content});
  final ForeignerContent content;

  @override
  Widget build(BuildContext context) {
    final hub = content.hub;
    return ClipRRect(
      borderRadius: const BorderRadius.vertical(top: Radius.circular(AppRadius.card)),
      child: ColoredBox(
        color: AppColors.passportCover,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Stack(
              children: [
                // 꾸밈(보안 물결 무늬 · 금빛 한라산 문장)이라 읽기 도구에서는 건너뜀
                Positioned.fill(child: ExcludeSemantics(child: CustomPaint(painter: _WavePainter()))),
                const Positioned(
                  right: 16,
                  top: 56,
                  child: ExcludeSemantics(child: SizedBox(width: 80, height: 80, child: CustomPaint(painter: _EmblemPainter()))),
                ),
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 22, 20, 22),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(hub['coverLine']!,
                          style: const TextStyle(color: AppColors.passportLine, fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 1.5)),
                      const SizedBox(height: 10),
                      Text('${hub['passportWord']} · ${Brand.name}',
                          style: const TextStyle(color: AppColors.passportGold, fontSize: 13, fontWeight: FontWeight.w800)),
                      const SizedBox(height: 12),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
                        decoration: const BoxDecoration(
                          color: AppColors.primary,
                          borderRadius: BorderRadius.only(
                            topLeft: Radius.circular(18),
                            topRight: Radius.circular(18),
                            bottomRight: Radius.circular(18),
                            bottomLeft: Radius.circular(4),
                          ),
                        ),
                        child: Text(hub['hello']!,
                            style: const TextStyle(color: Colors.white, fontSize: 30, fontWeight: FontWeight.w800)),
                      ),
                      const SizedBox(height: 10),
                      Text(hub['helloMeaning']!, style: const TextStyle(color: AppColors.passportLine, fontSize: 13, height: 1.4)),
                      const SizedBox(height: 16),
                      Text(hub['title']!,
                          style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.w800, height: 1.3)),
                      const SizedBox(height: 8),
                      Text(hub['lead']!, style: const TextStyle(color: Color(0xCCFFFFFF), fontSize: 14, height: 1.5)),
                    ],
                  ),
                ),
              ],
            ),
            ExcludeSemantics(
              child: Container(
                color: AppColors.passportMrz,
                padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                child: Text(
                  content.hubMrz.join('\n'),
                  maxLines: 2,
                  softWrap: false,
                  overflow: TextOverflow.clip,
                  style: const TextStyle(
                      color: AppColors.passportMrzText, fontFamily: 'monospace', fontSize: 11, letterSpacing: 1.6, height: 1.5),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 입국 도장 한 장: 우표처럼 점선 테두리 사진 + 모서리에 그 언어 대표색 도장.
/// 누르면 도장이 '쾅' 찍힌 뒤(웹 StampLink 와 같은 0.52초) 그 언어 화면. "애니메이션 줄이기"면 바로 넘어갑니다.
class VisaStampTile extends StatefulWidget {
  const VisaStampTile({super.key, required this.lang, required this.index, required this.content, required this.onTap});
  final String lang;
  final int index; // 도장마다 기울기 · 모양을 다르게(손으로 찍은 듯)
  final ForeignerContent content;
  final VoidCallback onTap;

  /// 찍히는 움직임(0.38초) + 찍힌 도장을 잠깐 보여 주는 시간 (웹 STAMP_NAV_DELAY_MS 와 같음)
  static const navDelay = Duration(milliseconds: 520);

  @override
  State<VisaStampTile> createState() => _VisaStampTileState();
}

class _VisaStampTileState extends State<VisaStampTile> with SingleTickerProviderStateMixin {
  static const _tilts = [-10.0, 6.0, -4.0, 8.0];
  late final AnimationController _thunk = AnimationController(vsync: this, duration: stampThunkDuration, value: 1);
  bool _stamping = false;

  @override
  void dispose() {
    _thunk.dispose();
    super.dispose();
  }

  Future<void> _tap() async {
    if (_stamping) return; // 찍히는 중에 또 누르면 한 번만 넘어가게
    if (MediaQuery.disableAnimationsOf(context)) {
      widget.onTap();
      return;
    }
    setState(() => _stamping = true);
    _thunk.forward(from: 0);
    await Future<void>.delayed(VisaStampTile.navDelay);
    if (!mounted) return;
    setState(() => _stamping = false);
    widget.onTap();
  }

  @override
  Widget build(BuildContext context) {
    final lang = widget.lang;
    final index = widget.index;
    final content = widget.content;
    final card = content.langCard(lang);
    final color = LangPalette.of(lang).primary;
    final round = index % 4 == 0 || index % 4 == 3;
    return Semantics(
      button: true,
      label: '${content.nativeName(lang)} · ${card.cta}',
      excludeSemantics: true,
      child: InkWell(
        onTap: _tap,
        borderRadius: BorderRadius.circular(8),
        child: AspectRatio(
          aspectRatio: 4 / 3,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(8),
            child: Stack(
              fit: StackFit.expand,
              children: [
                Image.asset(card.photo, fit: BoxFit.cover, errorBuilder: (_, _, _) => ColoredBox(color: color)),
                const CustomPaint(painter: _PerforationPainter()),
                const DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [Color(0x00000000), Color(0x33000000), Color(0xD91F2430)],
                    ),
                  ),
                ),
                Positioned(
                  right: 12,
                  top: 12,
                  child: StampThunk(
                    controller: _thunk,
                    tilt: _tilts[index % 4],
                    child: Container(
                      width: 96,
                      height: 96,
                      decoration: BoxDecoration(
                        color: AppColors.passportPage.withValues(alpha: 0.88),
                        border: Border.all(color: color, width: 2.5),
                        shape: round ? BoxShape.circle : BoxShape.rectangle,
                        borderRadius: round ? null : BorderRadius.circular(12),
                      ),
                      alignment: Alignment.center,
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(content.nativeName(lang), style: TextStyle(color: color, fontSize: 14, fontWeight: FontWeight.w800)),
                          Text(card.stamp, style: TextStyle(color: color, fontSize: 12, fontWeight: FontWeight.w700)),
                          Text('JEJU', style: TextStyle(color: color, fontSize: 10, fontWeight: FontWeight.w700, letterSpacing: 1.5)),
                        ],
                      ),
                    ),
                  ),
                ),
                Positioned(
                  left: 16,
                  right: 16,
                  bottom: 14,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(card.greeting, style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.w800)),
                      const SizedBox(height: 2),
                      Text(card.who, style: const TextStyle(color: Color(0xD9FFFFFF), fontSize: 12)),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// 여권 보안 물결 무늬: 위아래에 가는 물결 몇 줄
class _WavePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppColors.passportWave
      ..style = PaintingStyle.stroke
      ..strokeWidth = 0.8;
    for (final f in [0.13, 0.17, 0.21, 0.25, 0.65, 0.69, 0.73]) {
      final y = size.height * f;
      final path = Path()..moveTo(-20, y);
      for (double x = -20; x < size.width + 100; x += 100) {
        path.quadraticBezierTo(x + 25, y - 18, x + 50, y);
        path.quadraticBezierTo(x + 75, y + 18, x + 100, y);
      }
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// 금빛 한라산 문장 그림(첫 실행 표지 PassportIntro 에서도 씁니다).
class PassportEmblem extends StatelessWidget {
  const PassportEmblem({super.key, this.size = 80});
  final double size;

  @override
  Widget build(BuildContext context) =>
      ExcludeSemantics(child: SizedBox(width: size, height: size, child: const CustomPaint(painter: _EmblemPainter())));
}

/// 금빛 한라산 문장: 둥근 테 두 겹 + 능선 + 백록담 + 땅 선 (웹 SVG 와 같은 비율)
class _EmblemPainter extends CustomPainter {
  const _EmblemPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 100; // 웹 viewBox(-50 ~ 50) 한 칸
    canvas.translate(size.width / 2, size.height / 2);
    final paint = Paint()
      ..color = AppColors.passportGold
      ..style = PaintingStyle.stroke;
    canvas.drawCircle(Offset.zero, 46 * s, paint..strokeWidth = 1.5);
    canvas.drawCircle(Offset.zero, 38 * s, paint..strokeWidth = 1);
    final ridge = Path()
      ..moveTo(-30 * s, 14 * s)
      ..quadraticBezierTo(-14 * s, -18 * s, 0, -22 * s)
      ..quadraticBezierTo(14 * s, -18 * s, 30 * s, 14 * s)
      ..close();
    canvas.drawPath(ridge, paint..strokeWidth = 1.5);
    final crater = Path()
      ..moveTo(-7 * s, -17 * s)
      ..quadraticBezierTo(0, -13 * s, 7 * s, -17 * s);
    canvas.drawPath(crater, paint..strokeWidth = 1.2);
    canvas.drawLine(Offset(-34 * s, 22 * s), Offset(34 * s, 22 * s), paint);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// 우표 가장자리 점선(구멍): 사진 둘레에 도장 면 색 점을 찍음
class _PerforationPainter extends CustomPainter {
  const _PerforationPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..color = AppColors.passportPage;
    const gap = 10.0, r = 2.6;
    for (double x = gap / 2; x < size.width; x += gap) {
      canvas.drawCircle(Offset(x, 0), r, paint);
      canvas.drawCircle(Offset(x, size.height), r, paint);
    }
    for (double y = gap / 2; y < size.height; y += gap) {
      canvas.drawCircle(Offset(0, y), r, paint);
      canvas.drawCircle(Offset(size.width, y), r, paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
