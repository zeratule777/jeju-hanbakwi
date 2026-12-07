import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/theme.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/section_stamp.dart';
import 'package:jeju_hanbakwi/widgets/passport_hub.dart';

import 'support.dart';

String hex(Color c) => '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}';

void main() {
  group('구역 도장 잉크', () {
    test('다섯 구역에 서로 다른 잉크', () {
      expect(StampInks.sections.keys.toSet(), {'popular', 'demo', 'time', 'zones', 'foods'});
      final inks = StampInks.sections.values.map((s) => s.$1).toSet();
      expect(inks.length, 5);
    });

    test('표에 없는 구역은 기본 도장', () {
      expect(StampInks.forSection('없는-구역'), (StampInks.blue, -6.0));
    });

    test('웹 globals.css 의 --stamp-* 와 같은 값', () {
      final css = File('../web/src/app/globals.css').readAsStringSync();
      final web = {for (final m in RegExp(r'--stamp-(\w+):\s*(#[0-9a-f]{6})').allMatches(css)) m.group(1)!: m.group(2)!};
      expect(web, {
        'red': hex(StampInks.red),
        'blue': hex(StampInks.blue),
        'green': hex(StampInks.green),
        'violet': hex(StampInks.violet),
        'brown': hex(StampInks.brown),
      });
    });
  });

  group('찍히는 움직임', () {
    test('크게 · 투명하게 시작해 제자리에서 멈춘다', () {
      final start = stampThunkAt(0);
      expect(start.scale, closeTo(1.9, 0.001));
      expect(start.opacity, 0);
      expect(start.extraTilt, -16);
      final pressed = stampThunkAt(0.55);
      expect(pressed.scale, closeTo(0.9, 0.001));
      final end = stampThunkAt(1);
      expect(end.scale, closeTo(1.0, 0.001));
      expect(end.opacity, 1);
      expect(end.extraTilt, 0);
    });
  });

  group('여권 도장 누르기', () {
    Widget tile(VoidCallback onTap, {bool reduce = false}) => MaterialApp(
          home: MediaQuery(
            data: MediaQueryData(disableAnimations: reduce),
            child: Scaffold(
              body: SizedBox(width: 360, child: VisaStampTile(lang: 'en', index: 0, content: loadTestContent(), onTap: onTap)),
            ),
          ),
        );

    testWidgets('누르면 도장이 찍힌 뒤(0.52초) 넘어간다', (tester) async {
      var taps = 0;
      await tester.pumpWidget(tile(() => taps++));
      await tester.tap(find.byType(VisaStampTile));
      await tester.pump(const Duration(milliseconds: 200));
      expect(taps, 0, reason: '찍히는 중');
      await tester.tap(find.byType(VisaStampTile)); // 찍히는 중에 또 눌러도 한 번만
      await tester.pump(VisaStampTile.navDelay);
      expect(taps, 1);
    });

    testWidgets('애니메이션 줄이기를 켜면 바로 넘어간다', (tester) async {
      var taps = 0;
      await tester.pumpWidget(tile(() => taps++, reduce: true));
      await tester.tap(find.byType(VisaStampTile));
      await tester.pump();
      expect(taps, 1);
    });
  });

  testWidgets('구역 도장은 그 구역 잉크로 아이콘을 그린다', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: Scaffold(body: SectionStamp(sectionId: 'zones', icon: Icons.map_outlined))));
    await tester.pumpAndSettle();
    final icon = tester.widget<Icon>(find.byIcon(Icons.map_outlined));
    expect(icon.color, StampInks.violet);
  });
}
