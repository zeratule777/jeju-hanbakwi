import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../theme.dart';

/// 구글 지도 · 구글 번역을 바깥 앱(또는 브라우저)으로 엽니다.
/// 웹은 지도를 화면 안에 끼워 넣지만, 휴대폰에서는 구글 지도 앱으로 여는 편이 길찾기까지 이어져 더 쓸모 있습니다.
Future<void> openLink(BuildContext context, Uri uri) async {
  final messenger = ScaffoldMessenger.maybeOf(context);
  var opened = false;
  try {
    opened = await launchUrl(uri, mode: LaunchMode.externalApplication);
  } catch (_) {
    opened = false;
  }
  if (!opened) {
    // 열 앱이 없는 기기(일부 에뮬레이터)에서도 앱이 죽지 않고 주소만 알려 줍니다.
    messenger?.showSnackBar(SnackBar(content: Text('열 수 없어요: $uri')));
  }
}

/// 작은 글자 링크 버튼 (아이콘 + 글).
class LinkButton extends StatelessWidget {
  const LinkButton({super.key, required this.label, required this.uri, this.icon = Icons.open_in_new});
  final String label;
  final Uri uri;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    final color = Theme.of(context).colorScheme.secondary;
    return TextButton.icon(
      onPressed: () => openLink(context, uri),
      icon: Icon(icon, size: 16, color: color),
      label: Text(label, style: TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: color, fontWeight: FontWeight.w600)),
      style: TextButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 8), minimumSize: const Size(0, 40)),
    );
  }
}

/// 구역 제목 + 한 줄 설명 (모든 구역이 같은 모양).
class SectionTitle extends StatelessWidget {
  const SectionTitle({super.key, required this.title, required this.lead});
  final String title;
  final String lead;

  @override
  Widget build(BuildContext context) {
    final muted = Theme.of(context).colorScheme.onSurfaceVariant;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: AppColors.ink)),
        const SizedBox(height: 4),
        Text(lead, style: TextStyle(fontSize: 14, color: muted, height: 1.45)),
      ],
    );
  }
}
