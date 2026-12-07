import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/widgets/passport_intro.dart';

import 'support.dart';

// 앱을 처음 켰을 때만 보이는 여권 표지(PassportIntro).
void main() {
  final content = loadTestContent();
  final intro = find.byKey(const ValueKey('passport-intro'));

  test('introFlipAt: 0 에서 그대로, 끝에서 160도 넘어가 사라짐, 중간엔 아직 보임', () {
    expect(introFlipAt(0).angle, 0);
    expect(introFlipAt(0).opacity, 1);
    expect(introFlipAt(1).angle, closeTo(-160 * math.pi / 180, 1e-9));
    expect(introFlipAt(1).opacity, 0);
    expect(introFlipAt(0.5).opacity, 1);
    expect(introFlipAt(0.5).angle, lessThan(0));
  });

  testWidgets('처음 실행: 표지가 덮였다가 넘어간 뒤 사라지고, 본 것으로 남음', (tester) async {
    final seen = MemoryKeyVault();
    await tester.pumpWidget(JejuApp(api: FakeApi(), content: content, firstRun: seen));
    await tester.pump();
    expect(intro, findsOneWidget);
    expect(find.text(content.hub['passportWord']!), findsWidgets);

    await tester.pump(introReadyCap); // 테스트에선 '첫 화면 그려짐' 소식이 없어 최대 시간까지 기다림
    expect(intro, findsOneWidget);
    await tester.pump(introWait);
    await tester.pump(introFlip);
    await tester.pumpAndSettle();
    expect(intro, findsNothing);
    expect(await seen.read(), '1');
    expect(find.text(content.hub['title']!), findsOneWidget); // 뒤의 홈이 그대로
  });

  testWidgets('표지를 누르면 기다리지 않고 바로 열림', (tester) async {
    final seen = MemoryKeyVault();
    await tester.pumpWidget(JejuApp(api: FakeApi(), content: content, firstRun: seen));
    await tester.pump();
    await tester.tap(intro);
    await tester.pump();
    expect(intro, findsNothing);
    expect(await seen.read(), '1');
    await tester.pump(introReadyCap + introWait); // 남은 타이머가 끝나게(열린 뒤엔 아무 일도 안 함)
    expect(intro, findsNothing);
  });

  testWidgets('처음이 아니면(firstRun 없음) 표지 없이 바로 홈', (tester) async {
    await tester.pumpWidget(JejuApp(api: FakeApi(), content: content));
    await tester.pumpAndSettle();
    expect(intro, findsNothing);
  });

  testWidgets('애니메이션 줄이기면 넘기지 않고 바로 홈', (tester) async {
    final seen = MemoryKeyVault();
    await tester.pumpWidget(MediaQuery(
      data: const MediaQueryData(disableAnimations: true),
      child: JejuApp(api: FakeApi(), content: content, firstRun: seen),
    ));
    await tester.pump();
    await tester.pump();
    expect(intro, findsNothing);
    expect(await seen.read(), '1');
  });
}
