import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/models/spot.dart';
import 'package:jeju_hanbakwi/screens/explore_screen.dart';

import 'support.dart';

/// 좁은 폰 화면(하단 탭 레이아웃)으로 앱을 띄웁니다.
Future<void> pumpApp(WidgetTester tester, FakeApi api) async {
  tester.view.physicalSize = const Size(400, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(JejuApp(api: api, content: loadTestContent()));
  await tester.pumpAndSettle();
}

List<Spot> sampleSpots(int n) => [
  for (var i = 1; i <= n; i++) Spot.fromJson(spotJson(id: i, title: '관광지 $i', indoor: true)),
];

Finder exploreText(String text) => find.descendant(of: find.byType(ExploreScreen), matching: find.text(text));

void main() {
  testWidgets('탐색: 칩 A → 칩 B 를 누르고 B 응답이 먼저, A 응답이 나중에 와도 B 결과가 남는다', (tester) async {
    final api = GatedApi(total: 1);
    await pumpApp(tester, api);
    await tester.tap(find.text('탐색'));
    await tester.pumpAndSettle();
    api.gated = true;

    await tester.tap(exploreText('바다'));
    await tester.pump();
    await tester.tap(exploreText('오름'));
    await tester.pump();
    final a = api.pending.firstWhere((c) => c.theme == '바다');
    final b = api.pending.firstWhere((c) => c.theme == '오름');

    b.done.complete(pageOf(['B결과'], total: 1));
    await tester.pump();
    a.done.complete(pageOf(['A결과'], total: 1));
    await tester.pump();

    expect(find.text('B결과'), findsOneWidget);
    expect(find.text('A결과'), findsNothing);
  });

  testWidgets('탐색: "더 보기" 요청 중 칩을 바꾸면 옛 조건의 다음 묶음이 섞이지 않는다', (tester) async {
    final api = GatedApi(spots: sampleSpots(2), total: 40);
    await pumpApp(tester, api);
    await tester.tap(find.text('탐색'));
    await tester.pumpAndSettle();
    api.gated = true;

    await tester.tap(find.text('더 보기'));
    await tester.pump();
    final more = api.pending.firstWhere((c) => c.cursor == 2);

    await tester.tap(exploreText('바다'));
    await tester.pump();
    final fresh = api.pending.firstWhere((c) => c.theme == '바다');
    fresh.done.complete(pageOf(['바다첫묶음'], total: 40, nextCursor: 1));
    await tester.pump();
    more.done.complete(pageOf(['옛조건다음묶음'], total: null, nextCursor: 4, startId: 200));
    await tester.pump();

    expect(find.text('바다첫묶음'), findsOneWidget);
    expect(find.text('옛조건다음묶음'), findsNothing);
    // 버려진 "더 보기"가 로딩 상태를 남기지 않아 버튼이 다시 보인다.
    expect(find.text('더 보기'), findsOneWidget);
  });

  testWidgets('탐색: 결과가 20개를 넘으면 더 보기가 보이고 누르면 next_cursor 로 이어 불러온다', (tester) async {
    final api = FakeApi(spots: sampleSpots(20), total: 45);
    await pumpApp(tester, api);

    await tester.tap(find.text('탐색'));
    await tester.pumpAndSettle();
    expect(find.text('총 45곳'), findsOneWidget);

    await tester.scrollUntilVisible(find.text('더 보기'), 400, scrollable: find.byType(Scrollable).last);
    await tester.tap(find.text('더 보기'));
    await tester.pumpAndSettle();
    expect(api.spotCalls.last, containsPair('cursor', 20));
  });

  testWidgets('탐색: 결과가 없으면 안내 문구', (tester) async {
    final api = FakeApi(spots: const []);
    await pumpApp(tester, api);

    await tester.tap(find.text('탐색'));
    await tester.pumpAndSettle();
    expect(find.textContaining('조건에 맞는 곳이 없어요'), findsOneWidget);
  });

  testWidgets('탐색: 서버 오류면 안내 문구와 다시 시도 버튼, 누르면 다시 불러온다', (tester) async {
    final api = FakeApi(spots: sampleSpots(1), failSpots: true);
    await pumpApp(tester, api);

    await tester.tap(find.text('탐색'));
    await tester.pumpAndSettle();
    expect(find.textContaining('서버에 연결할 수 없어요'), findsWidgets);

    api.failSpots = false;
    await tester.tap(find.text('다시 시도').last);
    await tester.pumpAndSettle();
    expect(find.text('관광지 1'), findsOneWidget);
  });

  testWidgets('넓은 화면(웹): 왼쪽 메뉴가 보이고 언어 고르기·탐색이 깨지지 않는다', (tester) async {
    tester.view.physicalSize = const Size(1280, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    final api = FakeApi(spots: sampleSpots(6));
    await tester.pumpWidget(JejuApp(api: api, content: loadTestContent()));
    await tester.pumpAndSettle();

    expect(find.byType(NavigationRail), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing);
    await tester.tap(find.text('탐색'));
    await tester.pumpAndSettle();
    expect(find.text('총 6곳'), findsOneWidget);
  });
}
