import 'package:flutter/material.dart';

import '../api/api_client.dart';
import '../app_scope.dart';
import '../models/spot.dart';
import '../theme.dart';
import '../widgets/spot_image.dart';
import '../widgets/spot_map.dart';
import '../widgets/state_views.dart';

/// 관광지 상세 화면. 다른 화면에서는 [SpotDetailScreen.open] 으로 엽니다.
/// 상세: 큰 사진 → 분류·지역 → 제목 → 한 줄 소개 → 태그 → 실내/실외 → 소개 → 주소 → 지도.
class SpotDetailScreen extends StatefulWidget {
  /// [initial] 이 있으면 먼저 보여 주고(목록에서 넘어온 경우), 없으면 서버에서 불러옵니다.
  const SpotDetailScreen({super.key, required this.spotId, this.initial});
  final int spotId;
  final Spot? initial;

  /// 상세 화면을 엽니다. 어느 화면에서든 이 한 줄로 부르게 해, 화면 이동 코드가 여기 한 곳에만 있게 합니다.
  /// 이미 가진 [initial] 을 넘기면 서버를 기다리지 않고 바로 보여 줍니다.
  static Future<void> open(BuildContext context, {required int spotId, Spot? initial}) {
    return Navigator.of(context).push(
      MaterialPageRoute<void>(builder: (_) => SpotDetailScreen(spotId: spotId, initial: initial)),
    );
  }

  @override
  State<SpotDetailScreen> createState() => _SpotDetailScreenState();
}

class _SpotDetailScreenState extends State<SpotDetailScreen> {
  Spot? _spot;
  String? _error;
  bool _loading = false;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_started) {
      _started = true;
      _spot = widget.initial;
      // 목록에서 넘어왔으면 그 내용을 바로 보여 주고, 아니면(일정·딥링크 등) 서버에서 불러옵니다.
      if (_spot == null) _load();
    }
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final spot = await AppScope.of(context).api.getSpot(widget.spotId);
      if (!mounted) return;
      setState(() {
        _spot = spot;
        _loading = false;
      });
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.message;
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final spot = _spot;
    return Scaffold(
      appBar: AppBar(),
      body: _loading
          ? const LoadingView()
          : spot == null
              ? ErrorView(message: _error ?? '관광지를 찾을 수 없어요.', onRetry: _load)
              : _content(spot),
    );
  }

  Widget _content(Spot spot) {
    final titleStyle = Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800);
    return CenteredBody(
      maxWidth: 760,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(AppRadius.card),
            child: SpotImage(spot: spot, height: 240, iconSize: 64),
          ),
          // 공개 라이선스 사진은 출처를 밝혀야 쓸 수 있어요. 사진이 없으면(대체 그림) 밝힐 출처도 없습니다.
          if (spot.imageUrl != null && (spot.imageCredit?.trim().isNotEmpty ?? false))
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Text('사진: ${spot.imageCredit!.trim()}', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
            ),
          const SizedBox(height: 16),
          Text('${spot.category} · ${spot.area}', style: const TextStyle(color: AppColors.secondary, fontWeight: FontWeight.w700)),
          const SizedBox(height: 4),
          Text(spot.title, style: titleStyle),
          const SizedBox(height: 8),
          Text(spot.oneLiner, style: const TextStyle(fontSize: 16, color: AppColors.muted)),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final tag in spot.themeTags)
                Chip(
                  label: Text('#$tag'),
                  labelStyle: const TextStyle(color: AppColors.secondary, fontSize: 13),
                  visualDensity: VisualDensity.compact,
                ),
              Chip(
                avatar: Icon(spot.indoor ? Icons.roofing : Icons.wb_sunny_outlined, size: 18, color: AppColors.secondary),
                label: Text(spot.indoor ? '실내' : '실외'),
                labelStyle: const TextStyle(color: AppColors.secondary, fontSize: 13),
                visualDensity: VisualDensity.compact,
              ),
            ],
          ),
          const SizedBox(height: 16),
          if (spot.overview.isNotEmpty) Text(spot.overview, style: const TextStyle(height: 1.6)),
          const SizedBox(height: 16),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.place_outlined, size: 20, color: AppColors.muted),
              const SizedBox(width: 6),
              Expanded(child: Text(spot.address, style: const TextStyle(color: AppColors.muted))),
            ],
          ),
          // 위치가 없는 곳(관리자가 위치 없이 추가)은 지도를 그리지 않습니다.
          if (spot.hasLocation) ...[
            const SizedBox(height: 12),
            SizedBox(
              height: 200,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(AppRadius.card),
                // 작은 지도는 보기만 합니다(스크롤을 방해하지 않도록 조작 끔).
                child: SpotMap(spots: [spot], interactive: false, zoom: 13),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
