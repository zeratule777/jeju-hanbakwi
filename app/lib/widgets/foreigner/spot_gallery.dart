import 'package:flutter/material.dart';

import '../../foreigner/foreigner_logic.dart';
import '../../theme.dart';
import 'foreigner_scope.dart';
import 'open_link.dart';

/// 자세히 보기 창 맨 위의 사진 갤러리 (웹 SpotGallery 와 같은 구성).
///   큰 사진(손가락으로 넘김) · 좌우 버튼 · '2 / 6' · 작은 사진 줄 · 지금 사진의 출처
/// 갤러리 사진 중 공공누리 제3유형은 '변경 금지'라 자르지 않고 어두운 바탕에 통째로(BoxFit.contain) 보여 줍니다(작은 사진도).
/// 대표 사진은 앱 안 파일, 갤러리는 서버 사진이라 인터넷이 없으면 그 칸만 회색으로 남습니다.
class SpotGallery extends StatefulWidget {
  const SpotGallery({super.key, required this.items, required this.title});
  final List<GalleryItem> items;
  final String title;

  @override
  State<SpotGallery> createState() => _SpotGalleryState();
}

class _SpotGalleryState extends State<SpotGallery> {
  final _pages = PageController();
  int _index = 0;

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  void _goTo(int index) =>
      _pages.animateToPage(index, duration: const Duration(milliseconds: 250), curve: Curves.easeOut);

  @override
  Widget build(BuildContext context) {
    final t = ForeignerScope.of(context).t;
    final scheme = Theme.of(context).colorScheme;
    final items = widget.items;
    final many = items.length > 1;
    final credit = items.isEmpty ? null : items[_index].credit;
    final source = items.isEmpty ? null : items[_index].source;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(12),
          child: AspectRatio(
            aspectRatio: 16 / 9,
            child: items.isEmpty
                ? const ColoredBox(color: AppColors.line)
                : ColoredBox(
                    color: AppColors.ink,
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        PageView.builder(
                          controller: _pages,
                          itemCount: items.length,
                          onPageChanged: (i) => setState(() => _index = i),
                          itemBuilder: (_, i) => Semantics(
                            image: true,
                            label: many ? '${widget.title} — ${t.t('spots.photo')} ${i + 1} / ${items.length}' : widget.title,
                            child: _photo(items[i], BoxFit.contain),
                          ),
                        ),
                        if (many) ...[
                          if (_index > 0)
                            _Arrow(left: true, label: t.t('hero.prev'), onTap: () => _goTo(_index - 1)),
                          if (_index < items.length - 1)
                            _Arrow(left: false, label: t.t('hero.next'), onTap: () => _goTo(_index + 1)),
                          Positioned(
                            right: 8,
                            bottom: 8,
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                              decoration: BoxDecoration(color: AppColors.ink.withValues(alpha: 0.7), borderRadius: BorderRadius.circular(999)),
                              child: Text('${_index + 1} / ${items.length}',
                                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.white)),
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
          ),
        ),
        if (many)
          // 작은 사진 줄: 누르면 그 사진으로. 지금 사진은 테두리로 표시합니다.
          SizedBox(
            height: 56,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.only(top: 8),
              itemCount: items.length,
              separatorBuilder: (_, _) => const SizedBox(width: 6),
              itemBuilder: (_, i) => Semantics(
                button: true,
                selected: i == _index,
                label: '${t.t('spots.photo')} ${i + 1}',
                child: GestureDetector(
                  onTap: () => _goTo(i),
                  child: Container(
                    width: 64,
                    decoration: BoxDecoration(
                      color: AppColors.ink,
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(color: i == _index ? scheme.primary : Colors.transparent, width: 2),
                    ),
                    clipBehavior: Clip.antiAlias,
                    child: Opacity(opacity: i == _index ? 1 : 0.7, child: _photo(items[i], BoxFit.contain)),
                  ),
                ),
              ),
            ),
          ),
        // 사진 출처: 지금 보이는 사진의 것. 공공누리 · CC BY 는 출처 표시가 의무입니다. 원본 주소가 있으면 눌러서 엽니다.
        if (credit != null)
          InkWell(
            onTap: source == null ? null : () => openLink(context, Uri.parse(source)),
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Text('${t.t('spots.photo')}: $credit',
                  maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontSize: 11, color: scheme.onSurfaceVariant)),
            ),
          ),
      ],
    );
  }

  /// 앱 안 사진이면 Image.asset, 서버 사진이면 Image.network. 실패하면 회색 칸(창이 죽지 않게).
  Widget _photo(GalleryItem item, BoxFit fit) {
    Widget broken(_, _, _) => const ColoredBox(color: AppColors.line);
    return item.asset != null
        ? Image.asset(item.asset!, fit: fit, errorBuilder: broken)
        : Image.network(item.url!, fit: fit, errorBuilder: broken);
  }
}

/// 큰 사진 위 좌우 버튼
class _Arrow extends StatelessWidget {
  const _Arrow({required this.left, required this.label, required this.onTap});
  final bool left;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Align(
        alignment: left ? Alignment.centerLeft : Alignment.centerRight,
        child: Padding(
          padding: const EdgeInsets.all(6),
          child: IconButton(
            onPressed: onTap,
            tooltip: label,
            style: IconButton.styleFrom(backgroundColor: AppColors.ink.withValues(alpha: 0.6), foregroundColor: Colors.white),
            icon: Icon(left ? Icons.chevron_left : Icons.chevron_right),
          ),
        ),
      );
}
