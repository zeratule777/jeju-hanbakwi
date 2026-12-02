import 'package:flutter/material.dart';

import '../../foreigner/foreigner_content.dart';
import '../../theme.dart';

/// 언어별 여행자 화면 안의 부품들이 언어 · 문구 · 색을 꺼내 쓰는 통로.
/// (부품마다 lang · messages · palette 를 일일이 넘기지 않으려고 둡니다.)
class ForeignerScope extends InheritedWidget {
  const ForeignerScope({
    super.key,
    required this.lang,
    required this.content,
    required this.palette,
    required super.child,
  });

  /// ko(한국어 견본) · en · zh · zht · ja
  final String lang;
  final ForeignerContent content;
  final LangPalette palette;

  Messages get t => content.messages(lang);

  /// 한글 옆에 함께 보여 줄 뜻(번역) 언어들
  List<String> get shows => content.shows(lang);

  static ForeignerScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<ForeignerScope>();
    assert(scope != null, 'ForeignerScope 가 위젯 트리에 없어요.');
    return scope!;
  }

  @override
  bool updateShouldNotify(ForeignerScope oldWidget) => lang != oldWidget.lang;
}
