import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../../controllers/foreigner_spots_controller.dart';
import '../../foreigner/foreigner_logic.dart';
import '../../models/foreigner_spot.dart';
import '../../theme.dart';
import '../state_views.dart';
import 'foreigner_scope.dart';
import 'open_link.dart';
import 'spot_gallery.dart';
import 'zone_map.dart';

/// '네 권역으로 보는 명소 20' (웹 ZoneSpots 와 같은 구조).
/// 예전에는 '네 권역(권역마다 따로 고른 추천 16곳)'과 '명소 20 사진 카드'가 따로 있어 같은 권역을 두 번 고르고,
/// 두 목록의 명소가 달라 헷갈렸습니다. 이제 그림 · 칩 · 사진 타일이 컨트롤러의 '고른 권역' 하나를 함께 씁니다.
///   위: 권역 그림 + 칩(전체 · 네 권역, 개수) + 고른 권역의 한 줄 소개
///   아래: 그 권역의 명소 사진을 좌우로 넘기는 한 줄. 누르면 아래에서 자세히 보기 창
/// 사진을 2열로 쌓으면 폰에서 그림과 사진이 한 화면에 담기지 않아, 앱은 한 줄로 두고 옆으로 넘겨 봅니다
/// (웹의 넓은 화면은 한 화면에 들어가서 타일 그대로).
class ZoneSpots extends StatelessWidget {
  const ZoneSpots({super.key, required this.controller});
  final ForeignerSpotsController controller;

  @override
  Widget build(BuildContext context) {
    final t = ForeignerScope.of(context).t;
    final areas = t.map('spots.areas');
    final scheme = Theme.of(context).colorScheme;

    return ListenableBuilder(
      listenable: controller,
      builder: (context, _) {
        final c = controller;
        final counts = c.counts;
        final spots = c.visible;
        final zone = c.zone;
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    ZoneMap(selected: zone, onChoose: c.selectZone, pins: c.pins, counts: c.loading ? null : countsByZone(counts)),
                    const SizedBox(height: 6),
                    // 그림을 누르기 어려운 사람을 위해 같은 일을 하는 칩도 둡니다.
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: [
                        for (final area in areaFilters)
                          ChoiceChip(
                            label: Text(c.loading ? (areas[area] ?? area) : '${areas[area] ?? area} ${counts[area] ?? 0}'),
                            selected: c.area == area,
                            visualDensity: VisualDensity.compact,
                            onSelected: (_) => c.selectArea(area),
                          ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    if (zone == null) ...[
                      Text(t.t('zones.emptyTitle'), style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                      Text(t.t('zones.emptyBody'), style: TextStyle(fontSize: 13, color: scheme.onSurfaceVariant)),
                    ] else ...[
                      Text(
                        fill(t.t('zones.listTitle'), {'zone': t.map('zones.names')[zone]!}),
                        style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: zoneColor(zone, scheme)),
                      ),
                      Text(t.map('zones.leads')[zone]!, style: TextStyle(fontSize: 13, color: scheme.onSurfaceVariant)),
                    ],
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            if (c.loading)
              SizedBox(height: 160, child: LoadingView(message: t.t('spots.loading')))
            else ...[
              // 서버에 닿지 못해 앱에 넣어 둔 샘플을 보여 주는 중임을 알립니다(오류 상태).
              if (c.offline)
                Container(
                  margin: const EdgeInsets.only(bottom: 10),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(color: const Color(0xFFFFF4E5), borderRadius: BorderRadius.circular(12)),
                  child: Text(t.t('spots.offline'), style: const TextStyle(fontSize: 13)),
                ),
              if (spots.isEmpty)
                SizedBox(height: 120, child: EmptyView(message: t.t('spots.empty')))
              else ...[
                // 몇 곳인지 + 옆으로 넘기면 더 있다는 안내 (한 줄이라 전부 한눈에 보이지 않으므로)
                Row(
                  children: [
                    Icon(Icons.swipe, size: 16, color: scheme.onSurfaceVariant),
                    const SizedBox(width: 4),
                    Text(
                      fill(t.t('spots.swipeHint'), {'count': spots.length}),
                      style: TextStyle(fontSize: 12, color: scheme.onSurfaceVariant),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                LayoutBuilder(
                  builder: (context, box) {
                    // 다음 카드가 반쯤 보이게(옆으로 넘길 수 있다는 걸 바로 알도록) 한 화면에 두 장 반.
                    final width = (box.maxWidth * 0.42).clamp(140.0, 220.0);
                    // 카드 높이 = 사진(4:3) + 글 석 줄. 글자 크기 설정을 키워도 잘리지 않게 글 부분은 배율을 곱합니다.
                    final height = width * 3 / 4 + 4 + MediaQuery.textScalerOf(context).scale(84);
                    return SizedBox(
                      height: height,
                      child: ListView.separated(
                        // 권역을 바꾸면 줄을 처음(왼쪽 끝)으로 되돌리려고 권역마다 다른 열쇠를 줍니다.
                        key: ValueKey(c.area),
                        scrollDirection: Axis.horizontal,
                        itemCount: spots.length,
                        separatorBuilder: (_, _) => const SizedBox(width: 10),
                        itemBuilder: (context, i) => SizedBox(
                          width: width,
                          child: SpotTile(spot: spots[i], color: zoneColor(areaToZone(spots[i].area), scheme)),
                        ),
                      ),
                    );
                  },
                ),
              ],
            ],
          ],
        );
      },
    );
  }
}

/// 엽서 뒤집기 시간(웹 .postcard-card 와 같은 0.7초)
const postcardFlip = Duration(milliseconds: 700);

/// 뒤집기 진행(0 → 1)에 따른 Y축 회전 각도와 보이는 면. 절반을 넘으면 뒷면입니다.
({double angle, bool back}) postcardAt(double t) => (angle: t * math.pi, back: t >= 0.5);

/// 작은 사진 타일: 사진 · 분류, 기사님께 보여 줄 한글 이름, 그 언어 이름, 머무는 시간만.
/// 누르면 엽서처럼 뒤집혀(웹과 같은 모양) 뒷면에 한 줄 소개 · 우표(권역 색) · 소인이 보이고,
/// 나머지(요금 · 지도)는 뒷면의 '자세히 보기'로 여는 창에 있습니다. 뒷면 아무 데나 누르면 앞면으로.
class SpotTile extends StatefulWidget {
  const SpotTile({super.key, required this.spot, required this.color});
  final ForeignerSpot spot;
  final Color color; // 권역 색(그림과 같은 색으로 윗선)

  @override
  State<SpotTile> createState() => _SpotTileState();
}

class _SpotTileState extends State<SpotTile> {
  bool _flipped = false;

  @override
  Widget build(BuildContext context) {
    // 동작 줄이기를 켠 사람에게는 돌지 않고 바로 바뀝니다.
    final duration = MediaQuery.disableAnimationsOf(context) ? Duration.zero : postcardFlip;
    return TweenAnimationBuilder<double>(
      key: ValueKey('postcard-${widget.spot.slug}'),
      tween: Tween(end: _flipped ? 1 : 0),
      duration: duration,
      curve: Curves.easeOutCubic,
      builder: (context, t, _) {
        final f = postcardAt(t);
        // 뒷면은 한 번 더 180도 돌려 두어 글자가 거울처럼 뒤집히지 않게 합니다.
        return Transform(
          alignment: Alignment.center,
          transform: Matrix4.identity()
            ..setEntry(3, 2, 0.0012)
            ..rotateY(f.back ? f.angle - math.pi : f.angle),
          child: f.back
              ? _PostcardBack(spot: widget.spot, color: widget.color, onFlipBack: () => setState(() => _flipped = false))
              : _PhotoFront(spot: widget.spot, color: widget.color, onTap: () => setState(() => _flipped = true)),
        );
      },
    );
  }
}

class _PhotoFront extends StatelessWidget {
  const _PhotoFront({required this.spot, required this.color, required this.onTap});
  final ForeignerSpot spot;
  final Color color;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final scheme = Theme.of(context).colorScheme;
    final image = spot.imageAsset;

    return Card(
      key: const ValueKey('postcard-front'),
      clipBehavior: Clip.antiAlias,
      margin: EdgeInsets.zero,
      child: InkWell(
        onTap: onTap,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(height: 4, color: color),
            AspectRatio(
              aspectRatio: 4 / 3,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  if (image != null)
                    Image.asset(image, fit: BoxFit.cover, errorBuilder: (_, _, _) => const ColoredBox(color: AppColors.line))
                  else
                    const ColoredBox(color: AppColors.line),
                  Positioned(
                    left: 6,
                    top: 6,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                      decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.9), borderRadius: BorderRadius.circular(999)),
                      child: Text(
                        t.map('spots.kinds')[spot.kind] ?? spot.kind,
                        style: TextStyle(fontSize: 10, fontWeight: FontWeight.w700, color: scheme.secondary),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(spot.ko, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.ink)),
                  Text(
                    _localName(spot, scope.lang),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(fontSize: 12, color: scheme.secondary, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Icon(Icons.schedule, size: 12, color: scheme.onSurfaceVariant),
                      const SizedBox(width: 3),
                      Flexible(
                        child: Text(
                          stayText(t.map('spots.stay'), spot.stayMinutes),
                          style: TextStyle(fontSize: 11, color: scheme.onSurfaceVariant),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 엽서 뒷면: 한글 이름 · 우표(권역 색 테두리 + 분류) · 한 줄 소개 · 소인 · '사진 다시 보기' · [자세히 보기]
class _PostcardBack extends StatelessWidget {
  const _PostcardBack({required this.spot, required this.color, required this.onFlipBack});
  final ForeignerSpot spot;
  final Color color;
  final VoidCallback onFlipBack;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final scheme = Theme.of(context).colorScheme;
    final kind = t.map('spots.kinds')[spot.kind] ?? spot.kind;

    return Card(
      key: const ValueKey('postcard-back'),
      clipBehavior: Clip.antiAlias,
      margin: EdgeInsets.zero,
      child: InkWell(
        onTap: onFlipBack,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(height: 4, color: color),
            Expanded(
              child: Stack(
                children: [
                  // 소인: 꾸밈이라 화면 읽기 프로그램에는 숨깁니다(이름은 위에 이미 있음).
                  Positioned(
                    right: 8,
                    bottom: 2,
                    child: ExcludeSemantics(
                      child: Opacity(
                        opacity: 0.6,
                        child: Transform.rotate(
                          angle: postmarkTilt(spot.slug) * math.pi / 180,
                          child: CustomPaint(size: const Size(52, 52), painter: _PostmarkPainter(text: postmarkText(spot.roman), color: color)),
                        ),
                      ),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(10, 8, 10, 0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(
                              child: Text(spot.ko, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w800, color: AppColors.ink)),
                            ),
                            const SizedBox(width: 6),
                            // 우표: 권역 색 테두리
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 3),
                              decoration: BoxDecoration(border: Border.all(color: color, width: 1.5), borderRadius: BorderRadius.circular(3)),
                              child: Text(kind, style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: color, height: 1)),
                            ),
                          ],
                        ),
                        const SizedBox(height: 6),
                        Text(
                          spotBlurb(spot, scope.lang),
                          maxLines: 4,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 12, height: 1.4, color: AppColors.ink),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(10, 4, 8, 8),
              child: Row(
                children: [
                  Icon(Icons.replay, size: 12, color: scheme.onSurfaceVariant),
                  const SizedBox(width: 3),
                  Expanded(
                    child: Text(t.t('foods.backToPhoto'), maxLines: 2, style: TextStyle(fontSize: 11, height: 1.2, color: scheme.onSurfaceVariant)),
                  ),
                  FilledButton(
                    key: const ValueKey('postcard-details'),
                    onPressed: () => showSpotDetail(context, spot),
                    style: FilledButton.styleFrom(
                      visualDensity: VisualDensity.compact,
                      padding: const EdgeInsets.symmetric(horizontal: 12),
                      textStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                    ),
                    child: Text(t.t('spots.details')),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// 소인: 두 겹 동그라미 + 가운데 로마자 이름. 긴 이름은 안쪽 원에 들어가게 글자 폭을 줄입니다.
class _PostmarkPainter extends CustomPainter {
  _PostmarkPainter({required this.text, required this.color});
  final String text;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final center = size.center(Offset.zero);
    final r = size.shortestSide / 2 - 1;
    final line = Paint()
      ..style = PaintingStyle.stroke
      ..color = color;
    canvas.drawCircle(center, r, line..strokeWidth = 1.3);
    canvas.drawCircle(center, r * 0.78, line..strokeWidth = 0.9);
    final painter = TextPainter(
      text: TextSpan(text: text, style: TextStyle(fontSize: 8, fontWeight: FontWeight.w800, color: color)),
      textDirection: TextDirection.ltr,
    )..layout();
    final maxWidth = r * 1.4;
    final scale = painter.width > maxWidth ? maxWidth / painter.width : 1.0;
    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.scale(scale, 1);
    painter.paint(canvas, Offset(-painter.width / 2, -painter.height / 2));
    canvas.restore();
  }

  @override
  bool shouldRepaint(_PostmarkPainter old) => old.text != text || old.color != color;
}

/// 한국어 견본은 여러 언어 이름을 함께, 외국어 화면은 그 언어 이름 하나.
String _localName(ForeignerSpot spot, String lang) => lang == 'ko'
    ? [spot.en, spot.zh, spot.zht, spot.ja].where((s) => s.isNotEmpty).toSet().join(' · ')
    : spot.nameIn(lang);

/// 아래에서 올라오는 자세히 보기 창. 새 창(route)은 ForeignerScope · 언어 색 바깥이라 둘을 다시 감싸 줍니다.
Future<void> showSpotDetail(BuildContext context, ForeignerSpot spot) {
  final scope = ForeignerScope.of(context);
  final theme = Theme.of(context);
  return showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    showDragHandle: true,
    builder: (_) => Theme(
      data: theme,
      child: ForeignerScope(lang: scope.lang, content: scope.content, palette: scope.palette, child: SpotDetailSheet(spot: spot)),
    ),
  );
}

class SpotDetailSheet extends StatelessWidget {
  const SpotDetailSheet({super.key, required this.spot});
  final ForeignerSpot spot;

  @override
  Widget build(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final scheme = Theme.of(context).colorScheme;
    final info = [
      stayText(t.map('spots.stay'), spot.stayMinutes),
      t.t(spot.free ? 'spots.free' : 'spots.paid'),
      if (spot.indoor) t.t('spots.rainOk'),
      if (spot.englishSign) t.t('spots.englishSign'),
    ];

    return Semantics(
      label: '${spot.ko} · ${t.t('spots.details')}',
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            // 대표 사진 + 서버 갤러리 사진을 넘겨 봅니다. 사진 출처도 갤러리가 지금 사진의 것으로 보여 줍니다.
            SpotGallery(items: galleryFor(spot), title: '${spot.ko} (${spot.en})'),
            const SizedBox(height: 8),
            Text(
              '${t.map('spots.kinds')[spot.kind] ?? spot.kind} · ${t.map('spots.areas')[spot.area] ?? spot.area}',
              style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: scheme.onSurfaceVariant),
            ),
            // 한글 이름을 크게: 기사님께 그대로 보여 줄 수 있게
            Text(spot.ko, style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: AppColors.ink)),
            Text(_localName(spot, scope.lang), style: TextStyle(color: scheme.secondary, fontWeight: FontWeight.w600)),
            Text(spot.roman, style: TextStyle(fontSize: 12, color: scheme.onSurfaceVariant)),
            const SizedBox(height: 10),
            Text(spotBlurb(spot, scope.lang), style: const TextStyle(fontSize: 15, height: 1.45)),
            const SizedBox(height: 10),
            Wrap(
              spacing: 6,
              runSpacing: 6,
              children: [
                for (final label in info)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(color: scheme.primary.withValues(alpha: 0.08), borderRadius: BorderRadius.circular(999)),
                    child: Text(label, style: TextStyle(fontSize: 12, color: scheme.primary, fontWeight: FontWeight.w600)),
                  ),
              ],
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: FilledButton.icon(
                onPressed: () => openLink(context, googleMapUri(spot.mapQuery)),
                icon: const Icon(Icons.map_outlined),
                label: Text(t.t('zones.openMap')),
              ),
            ),
            const SizedBox(height: 4),
            SizedBox(
              width: double.infinity,
              child: TextButton(onPressed: () => Navigator.of(context).pop(), child: Text(t.t('spots.close'))),
            ),
          ],
        ),
      ),
    );
  }
}
