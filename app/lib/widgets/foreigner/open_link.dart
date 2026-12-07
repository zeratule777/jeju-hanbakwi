import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../theme.dart';
import 'section_stamp.dart';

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
  const LinkButton({super.key, required this.label, required this.uri, this.icon = Icons.open_in_new, this.color});
  final String label;
  final Uri uri;
  final IconData icon;

  /// 글자 · 아이콘 색. 비우면 바다 틸(secondary). 밤 일정 칸처럼 어두운 바탕에서만 바꿉니다.
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final color = this.color ?? Theme.of(context).colorScheme.secondary;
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
  const SectionTitle({super.key, required this.title, required this.lead, this.icon, this.palette, this.sectionId});
  final String title;
  final String lead;

  /// 여행자 화면 섹션 머리말(웹 PageSection 과 같은 모양): 아이콘 배지 · 강조색 큰 제목 · 짧은 강조 막대.
  /// 둘 다 없으면(홈 화면) 예전처럼 검은 제목 + 회색 설명만.
  final IconData? icon;
  final LangPalette? palette;

  /// 구역 id(popular · demo · time · zones · foods). 있으면 아이콘을 그 구역 잉크의 입국 도장(SectionStamp)으로 그립니다.
  final String? sectionId;

  @override
  Widget build(BuildContext context) {
    final muted = Theme.of(context).colorScheme.onSurfaceVariant;
    final leadText = Text(lead, style: TextStyle(fontSize: 14, color: muted, height: 1.45));
    final icon = this.icon;
    final palette = this.palette;
    if (icon == null || palette == null) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: AppColors.ink)),
          const SizedBox(height: 4),
          leadText,
        ],
      );
    }
    // 제목과 회색 설명만 있으면 본문 카드 사이에 묻혀서, 아이콘 배지로 섹션을 알아보게 하고
    // 제목은 검정 대신 그 언어 바탕에 맞는 강조색의 진한 쪽(primaryDark)으로 칠합니다(웹 text-primary-dark 와 같음).
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (sectionId != null)
          SectionStamp(sectionId: sectionId!, icon: icon)
        else
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(color: palette.primary, borderRadius: BorderRadius.circular(12)),
            child: Icon(icon, color: Colors.white, size: 22),
          ),
        const SizedBox(width: 14),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: palette.primaryDark, height: 1.25)),
              const SizedBox(height: 8),
              Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(color: palette.primary, borderRadius: BorderRadius.circular(999)),
              ),
              const SizedBox(height: 8),
              leadText,
            ],
          ),
        ),
      ],
    );
  }
}
