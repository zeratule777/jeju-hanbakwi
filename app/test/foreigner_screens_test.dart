import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/widgets/passport_hub.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/app_scope.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/foreigner/foreigner_content.dart';
import 'package:jeju_hanbakwi/foreigner/foreigner_logic.dart';
import 'package:jeju_hanbakwi/models/foreigner_spot.dart';
import 'package:jeju_hanbakwi/screens/foreigner_screen.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/zone_map.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/zone_spots.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/time_activities.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/food_gallery.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/foreigner_scope.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/spot_gallery.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/open_link.dart';
import 'package:jeju_hanbakwi/theme.dart';


import 'support.dart';

final content = loadTestContent();
final serverSpots = [
  ForeignerSpot.fromJson(foreignerSpotJson(id: 1, ko: '성산일출봉', area: '동부')),
  ForeignerSpot.fromJson(foreignerSpotJson(id: 2, ko: '협재해수욕장', area: '서부')),
];

/// 테스트 글꼴은 글자마다 네모 한 칸이라 실제보다 훨씬 넓습니다. 그래서 태블릿 폭으로 띄웁니다.
void useTabletSize(WidgetTester tester) {
  tester.view.physicalSize = const Size(900, 1400);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
}

/// 외국인 화면 하나만 띄웁니다(자동 넘김 끔).
Future<void> pumpForeigner(WidgetTester tester, String lang, {List<ForeignerSpot>? spots}) async {
  useTabletSize(tester);
  await tester.pumpWidget(
    AppScope(
      api: FakeApi(foreignerSpots: spots),
      shell: ShellController(),
      content: content,
      auth: AuthService.disabled(),
      aiKey: AiKeyStore(MemoryKeyVault()),
      child: MaterialApp(home: ForeignerScreen(lang: lang, autoPlay: false)),
    ),
  );
  await tester.pumpAndSettle();
}

Messages t(String lang) => content.messages(lang);

Future<void> scrollTo(WidgetTester tester, Finder finder) async {
  await tester.scrollUntilVisible(finder, 300, scrollable: find.byType(Scrollable).first);
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('홈(언어 고르기): 언어 카드 넷 · 한국어 견본 · 불편 · 아이디어가 보인다', (tester) async {
    useTabletSize(tester);
    await tester.pumpWidget(JejuApp(api: FakeApi(), content: content));
    await tester.pumpAndSettle();

    expect(find.text(content.hub['title']!), findsOneWidget);
    for (final lang in content.foreignLangs) {
      expect(find.text(content.nativeName(lang)), findsOneWidget);
    }
    expect(find.text(content.hub['koreanSample']!), findsOneWidget);
    await scrollTo(tester, find.text(content.foreignerText['ideasTitle']!));
    expect(find.text(content.ideas.first.title), findsOneWidget);
  });

  testWidgets('홈 여권: 휴대폰 폭에도 표지에 서비스 이름, 넓은 폭은 왼쪽 메뉴에도', (tester) async {
    tester.view.physicalSize = const Size(400, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(JejuApp(api: FakeApi(), content: content));
    await tester.pumpAndSettle();
    expect(find.text('${content.hub['passportWord']} · ${Brand.name}'), findsOneWidget); // 표지 금빛 줄
    expect(find.text(content.hub['hello']!), findsOneWidget);

    useTabletSize(tester);
    await tester.pumpAndSettle();
    expect(find.text(Brand.name), findsOneWidget); // 왼쪽 메뉴
  });

  testWidgets('홈 여권: 도장 4장이 위에서 아래로, 日本語 도장을 누르면 일본어 화면', (tester) async {
    useTabletSize(tester);
    await tester.pumpWidget(JejuApp(api: FakeApi(foreignerSpots: serverSpots), content: content));
    await tester.pumpAndSettle();
    for (final lang in content.foreignLangs) {
      expect(find.text(content.langCard(lang).stamp), findsOneWidget);
    }
    // 위에서 아래로 한 줄: 도장마다 세로 위치가 커진다
    final tops = [for (final lang in content.foreignLangs) tester.getTopLeft(find.text(content.langCard(lang).stamp)).dy];
    for (var i = 1; i < tops.length; i++) {
      expect(tops[i], greaterThan(tops[i - 1]));
    }

    final ja = find.text(content.langCard('ja').stamp);
    await scrollTo(tester, ja);
    await tester.tap(ja);
    await tester.pump();
    await tester.pump(VisaStampTile.navDelay); // 도장이 찍힌 뒤 넘어감
    await tester.pump(const Duration(seconds: 1));
    expect(find.text(t('ja').t('page.title')), findsOneWidget);
  });

  testWidgets('홈: English 카드를 누르면 영어 화면, 홈 단추로 돌아온다', (tester) async {
    useTabletSize(tester);
    await tester.pumpWidget(JejuApp(api: FakeApi(foreignerSpots: serverSpots), content: content));
    await tester.pumpAndSettle();

    await tester.tap(find.text('English'));
    await tester.pump();
    await tester.pump(VisaStampTile.navDelay); // 도장이 찍힌 뒤 넘어감
    await tester.pump(const Duration(seconds: 1));
    expect(find.text(t('en').t('page.title')), findsOneWidget);

    await tester.tap(find.byTooltip(t('en').t('header.home')));
    await tester.pumpAndSettle();
    expect(find.text(content.hub['title']!), findsOneWidget);
  });

  testWidgets('영어 화면: 인기 추천 · 서버의 명소 · 권역 칩', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);

    expect(find.text(content.popular('en')!.title), findsOneWidget);
    await scrollTo(tester, find.text('협재해수욕장'));
    expect(find.text('성산일출봉'), findsWidgets);
    expect(find.text(t('en').t('spots.offline')), findsNothing);

    // 아래에 음식 칸이 생겨 화면이 더 내려갈 수 있으므로, 칩이 보이게 한 뒤 누릅니다.
    final eastChip = find.text('${t('en').map('spots.areas')['동부']} 1');
    await tester.ensureVisible(eastChip);
    await tester.pumpAndSettle();
    await tester.tap(eastChip);
    await tester.pumpAndSettle();
    expect(find.text('협재해수욕장'), findsNothing);
  });

  testWidgets('서버가 꺼져 있으면 안내 한 줄과 샘플 20곳 (화면이 죽지 않음)', (tester) async {
    await pumpForeigner(tester, 'ko'); // spots 를 안 주면 FakeApi 가 실패
    final offline = find.text(t('ko').t('spots.offline'));
    await scrollTo(tester, offline);
    expect(offline, findsOneWidget);
    expect(find.text('${t('ko').map('spots.areas')['전체']} 20'), findsOneWidget);
  });

  testWidgets('한국어 견본: 인기 추천이 없고, 돌아가기는 탐색 탭으로', (tester) async {
    useTabletSize(tester);
    // 앱 전체로 띄우면 섹션 사이 물결이 계속 흘러 '화면이 멈출 때'가 오지 않으므로, 이 시험은 동작 줄이기로 봅니다.
    tester.platformDispatcher.accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
    await tester.pumpWidget(JejuApp(api: FakeApi(foreignerSpots: serverSpots), content: content));
    await tester.pumpAndSettle();
    await scrollTo(tester, find.text(content.hub['koreanSample']!)); // 여권 아래에 있어 내려가서 누름
    await tester.tap(find.text(content.hub['koreanSample']!));
    await tester.pump();
    await tester.pump(const Duration(seconds: 1));

    expect(find.text(t('ko').t('page.title')), findsOneWidget);
    expect(find.text(t('en').t('page.title')), findsNothing);

    final back = find.text(t('ko').t('page.backLabel'));
    await scrollTo(tester, back);
    await tester.tap(back);
    await tester.pumpAndSettle();
    expect(find.textContaining('조건에 맞는 곳이 없어요'), findsOneWidget); // 탐색 탭(가짜 서버라 결과 없음)
  });

  testWidgets('섹션 머리말: 아이콘 배지 · 제목은 그 언어 강조색(진한 쪽)', (tester) async {
    await pumpForeigner(tester, 'zh', spots: serverSpots);
    final title = find.text(t('zh').t('page.demoTitle')).last; // 바로 가기 칩에도 같은 글이 있어 아래쪽(섹션 제목)
    await scrollTo(tester, title);
    expect(tester.widget<Text>(title).style?.color, LangPalette.of('zh').primaryDark);
    final header = find.ancestor(of: title, matching: find.byType(SectionTitle));
    expect(find.descendant(of: header, matching: find.byIcon(Icons.pan_tool_outlined)), findsOneWidget);
  });

  testWidgets('언어 바꾸기: 日本語 를 누르면 일본어 화면으로 바뀐다', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);
    await tester.tap(find.text('日本語'));
    await tester.pumpAndSettle();
    expect(find.text(t('ja').t('page.title')), findsOneWidget);
    expect(find.text(t('en').t('page.title')), findsNothing);
  });

  testWidgets('보여 주기 카드: 크게 보기를 누르면 화면 가득 한글, 닫기로 돌아온다', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);
    final big = find.text(t('en').t('show.bigView'));
    await scrollTo(tester, big);
    await tester.tap(big);
    await tester.pumpAndSettle();

    expect(find.byType(Dialog), findsOneWidget);
    expect(find.text(content.showPlaces.first.ko), findsWidgets);
    await tester.tap(find.text(t('en').t('show.close')));
    await tester.pumpAndSettle();
    expect(find.byType(Dialog), findsNothing);
  });

  testWidgets('권역별 명소: 칩을 누르면 그 권역 제목 · 명소만, 타일을 누르면 자세히 보기 창', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);
    final en = t('en');
    final eastName = en.map('zones.names')['east']!;
    final eastChip = find.widgetWithText(ChoiceChip, '${en.map('spots.areas')['동부']} 1');
    await scrollTo(tester, eastChip);
    await tester.ensureVisible(eastChip);
    await tester.pumpAndSettle();
    await tester.tap(eastChip);
    await tester.pumpAndSettle();
    expect(find.text(en.t('zones.listTitle').replaceAll('{zone}', eastName)), findsOneWidget);
    expect(find.text('협재해수욕장'), findsNothing);

    final tile = find.widgetWithText(InkWell, '성산일출봉');
    await tester.ensureVisible(tile);
    await tester.pumpAndSettle();
    await tester.tap(tile); // 엽서 뒷면으로 뒤집힘 → 뒷면의 '자세히 보기'로 창
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const ValueKey('postcard-details')));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsOneWidget);
    // 같은 '구글 지도' 글이 화면 다른 곳에도 있어 창 안에서만 찾습니다.
    final sheet = find.byType(BottomSheet);
    expect(find.descendant(of: sheet, matching: find.text(en.t('zones.openMap'))), findsOneWidget);
    expect(find.descendant(of: sheet, matching: find.text('성산일출봉')), findsOneWidget);

    await tester.tap(find.descendant(of: sheet, matching: find.text(en.t('spots.close'))));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('권역 그림: 동쪽 땅을 누르면 동부, 다시 누르면 전체 · 서귀포 이름표를 누르면 서귀포', (tester) async {
    await pumpForeigner(tester, 'ko'); // 서버 실패 → 샘플 20곳
    final mapFinder = find.byType(ZoneMap);
    await scrollTo(tester, mapFinder);
    await tester.ensureVisible(mapFinder);
    await tester.pumpAndSettle();
    final shape = loadTestContent().zoneMap;
    final paint = find.descendant(of: mapFinder, matching: find.byType(CustomPaint)).first;
    final box = tester.getRect(paint);
    final scale = box.width / shape.view.width;
    Offset at(Offset p) => box.topLeft + (p - shape.view.topLeft) * scale;
    bool chipOn(String label) => tester.widget<ChoiceChip>(find.widgetWithText(ChoiceChip, label)).selected;

    expect(find.byKey(const ValueKey('map-stamp-none')), findsOneWidget); // 처음엔 도장 없음
    await tester.tapAt(at(const Offset(520, 150))); // 동쪽 땅
    await tester.pumpAndSettle();
    expect(chipOn('동부 7'), isTrue);
    expect(find.byKey(const ValueKey('map-stamp-east')), findsOneWidget); // 동부에 도장
    await tester.tapAt(at(const Offset(520, 150))); // 같은 권역 다시 → 전체
    await tester.pumpAndSettle();
    expect(chipOn('전체 20'), isTrue);
    expect(find.byKey(const ValueKey('map-stamp-none')), findsOneWidget); // 전체면 도장 없음
    await tester.tapAt(at(shape.pills['seogwipo']!)); // 바다 쪽 이름표
    await tester.pumpAndSettle();
    expect(chipOn('서귀포시 5'), isTrue);
  });

  testWidgets('권역별 명소: 사진은 좌우로 넘기는 한 줄, 안내에 곳 수, 권역을 바꾸면 줄이 처음으로', (tester) async {
    await pumpForeigner(tester, 'ko'); // 서버 실패 → 샘플 20곳
    final ko = t('ko');
    final hint = find.text(fill(ko.t('spots.swipeHint'), {'count': 20}));
    await scrollTo(tester, hint);
    expect(hint, findsOneWidget);

    // 한 줄(가로 목록)이라 세로로 쌓이지 않는다: 모든 타일의 윗변 높이가 같다.
    final row = find.byWidgetPredicate((w) => w is ListView && w.scrollDirection == Axis.horizontal);
    expect(row, findsOneWidget);
    final tops = tester.widgetList<SpotTile>(find.byType(SpotTile)).map((w) => tester.getTopLeft(find.byWidget(w)).dy).toSet();
    expect(tops, hasLength(1));

    // 옆으로 넘기면 뒤의 명소가 나온다
    await tester.drag(row, const Offset(-600, 0));
    await tester.pumpAndSettle();
    final scrolled = tester.state<ScrollableState>(find.descendant(of: row, matching: find.byType(Scrollable))).position.pixels;
    expect(scrolled, greaterThan(0));

    // 권역을 바꾸면 줄이 처음(왼쪽 끝)으로
    final east = find.widgetWithText(ChoiceChip, '${ko.map('spots.areas')['동부']} 7');
    await tester.ensureVisible(east);
    await tester.pumpAndSettle();
    await tester.tap(east);
    await tester.pumpAndSettle();
    expect(find.text(fill(ko.t('spots.swipeHint'), {'count': 7})), findsOneWidget);
    expect(tester.state<ScrollableState>(find.descendant(of: row, matching: find.byType(Scrollable))).position.pixels, 0);
  });

  testWidgets('물결 경계선: 섹션 사이마다 하나(인기 섹션이 없는 한국어 견본은 하나 적음), 시험에서는 멈춰 있다', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);
    expect(find.byKey(const ValueKey('wave-divider'), skipOffstage: false), findsNWidgets(4));
    await pumpForeigner(tester, 'ko');
    expect(find.byKey(const ValueKey('wave-divider'), skipOffstage: false), findsNWidgets(3));
  });

  testWidgets('명소 타일: 누르면 엽서 뒷면(소개 · 자세히 보기), 뒷면을 누르면 사진으로', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);
    final en = t('en');
    final first = find.byType(SpotTile).first;
    await scrollTo(tester, first);
    expect(find.descendant(of: first, matching: find.byKey(const ValueKey('postcard-front'))), findsOneWidget);

    await tester.tap(first);
    await tester.pump(const Duration(milliseconds: 200)); // 돌아가는 중: 아직 앞면
    expect(find.descendant(of: first, matching: find.byKey(const ValueKey('postcard-front'))), findsOneWidget);
    await tester.pumpAndSettle();
    final back = find.descendant(of: first, matching: find.byKey(const ValueKey('postcard-back')));
    expect(back, findsOneWidget);
    expect(find.descendant(of: back, matching: find.text(en.t('foods.backToPhoto'))), findsOneWidget);

    // 자세히 보기 → 아래에서 창
    await tester.tap(find.descendant(of: first, matching: find.byKey(const ValueKey('postcard-details'))));
    await tester.pumpAndSettle();
    expect(find.byType(SpotDetailSheet), findsOneWidget);
    Navigator.of(tester.element(find.byType(SpotDetailSheet))).pop();
    await tester.pumpAndSettle();

    // 뒷면(단추 밖)을 누르면 다시 사진
    await tester.tapAt(tester.getTopLeft(back) + const Offset(20, 30));
    await tester.pumpAndSettle();
    expect(find.descendant(of: first, matching: find.byKey(const ValueKey('postcard-front'))), findsOneWidget);
  });

  testWidgets('낮 · 밤: 밤을 고르면 밤 활동만, 머리 띠가 밤 색(차콜 → 틸)으로 바뀐다', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);
    List<Color> bandColors() {
      final box = tester.widget<AnimatedContainer>(find.byKey(const ValueKey('time-band')));
      return ((box.decoration as BoxDecoration).gradient as LinearGradient).colors;
    }

    final palette = LangPalette.of('en');
    expect(bandColors(), periodBand('day', palette).colors);
    double opacityOf(String key) => tester.widget<AnimatedOpacity>(find.byKey(ValueKey(key))).opacity;
    // 낮: 해만 보이고 별 · 달은 숨김
    expect(opacityOf('sky-sun'), 1);
    expect(opacityOf('sky-moon'), 0);
    expect(opacityOf('sky-stars'), 0);

    final night = find.text(t('en').map('time.periods')['night']!);
    await scrollTo(tester, night);
    await tester.tap(night);
    await tester.pump();
    // 하늘은 1.2초에 걸쳐 바뀜(누른 직후엔 아직 섞이는 중)
    expect(tester.widget<AnimatedContainer>(find.byKey(const ValueKey('time-band'))).duration, skyFade);
    await tester.pumpAndSettle();
    expect(opacityOf('sky-sun'), 0);
    expect(opacityOf('sky-moon'), 1);
    expect(opacityOf('sky-stars'), closeTo(0.85, 0.001));
    // 아래 일정 칸도 밤 색: 칸 바탕 · 이름 글자
    final nightPanel = find.byKey(const ValueKey('time-night'));
    final firstCard = tester.widget<Card>(find.descendant(of: nightPanel, matching: find.byType(Card)).first);
    expect(firstCard.color, NightColors.card);
    final name = tester.widget<Text>(find.descendant(of: nightPanel, matching: find.text(
        content.timeActivities.where((a) => a.period == 'night').reduce((a, b) => a.order < b.order ? a : b).ko)).first);
    expect(name.style?.color, NightColors.ink);
    final nightFirst = content.timeActivities.where((a) => a.period == 'night').reduce((a, b) => a.order < b.order ? a : b);
    final dayFirst = content.timeActivities.where((a) => a.period == 'day').reduce((a, b) => a.order < b.order ? a : b);
    expect(find.text(nightFirst.ko), findsWidgets);
    expect(find.text(dayFirst.ko), findsNothing);
    expect(bandColors(), [AppColors.ink, palette.secondary]);
  });

  // 웹은 화면 안 지도 · 사진을 눌러 재료지만 앱은 Google 지도 버튼 · 카드를 눌러 아래 창이라, 안내 문장도 앱용이어야 합니다.
  testWidgets('섹션 안내: 앱 동작에 맞는 문장(지도는 Google 지도로 열기, 음식은 카드를 누르기)', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);
    final en = t('en');
    expect(en.t('page.timeLead'), isNot(contains('move the map')));
    expect(en.t('foods.lead'), contains('Tap a card'));
    for (final lead in [en.t('page.demoLead'), en.t('page.timeLead'), en.t('foods.lead')]) {
      final text = find.text(lead);
      await scrollTo(tester, text);
      expect(text, findsOneWidget);
    }
  });

  testWidgets('향토 음식: 작은 카드에 한글 이름 · 소리, 누르면 아래 창에 큰 사진 · 재료 → 바깥을 누르면 닫힘', (tester) async {
    await pumpForeigner(tester, 'ja', spots: serverSpots);
    final momguk = content.foods.first;
    final name = find.text(momguk.ko);
    await scrollTo(tester, name);
    expect(find.text('モムグク'), findsOneWidget);
    final firstIngredient = '· ${momguk.ingredients['ja']!.first}';
    expect(find.text(firstIngredient), findsNothing);
    expect(find.byType(FoodDetailSheet), findsNothing);

    // 줄이 '언제 먹나' 순서라 몸국은 첫 카드가 아님 → 몸국 카드를 찾아 누릅니다.
    final card = find.ancestor(of: name, matching: find.byType(FoodCard));
    await tester.ensureVisible(card);
    await tester.pumpAndSettle();
    await tester.tap(card);
    await tester.pumpAndSettle();
    final sheet = find.byType(FoodDetailSheet);
    expect(sheet, findsOneWidget);
    expect(find.descendant(of: sheet, matching: find.text(momguk.ko)), findsOneWidget);
    expect(find.text(t('ja').t('foods.ingredients')), findsOneWidget);
    expect(find.text(firstIngredient), findsOneWidget);

    await tester.tapAt(const Offset(10, 10)); // 창 바깥(어두운 막)을 누르면 닫힘
    await tester.pumpAndSettle();
    expect(find.byType(FoodDetailSheet), findsNothing);
  });

  testWidgets('향토 음식: 언제 먹나 네 줄 · 단계 배지, 빼고 보기로 흐리게 · 줄이 다 흐려지면 안내', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);
    final en = t('en');
    for (final when in foodWhens) {
      expect(find.text(en.t('foods.whens.$when.title')), findsOneWidget);
    }
    expect(find.text(en.map('foods.levels')['3']!), findsNWidgets(4)); // 모험: 몸국 · 자리물회 · 한치물회 · 고등어회

    bool skippedCard(String ko) =>
        tester.widget<FoodCard>(find.ancestor(of: find.text(ko), matching: find.byType(FoodCard))).skipped;
    expect(skippedCard('갈치조림'), isFalse);

    final spicy = find.widgetWithText(FilterChip, en.map('foods.flags')['spicy']!);
    await scrollTo(tester, spicy);
    await tester.ensureVisible(spicy);
    await tester.pumpAndSettle();
    await tester.tap(spicy);
    await tester.pumpAndSettle();
    expect(skippedCard('갈치조림'), isTrue);
    expect(skippedCard('옥돔구이'), isFalse);
    expect(find.text(en.t('foods.rowEmpty')), findsNothing);

    // 날것 · 돼지고기 · 해산물까지 빼면 한 끼 줄(해물뚝배기 · 보말칼국수 · 몸국 · 물회 둘)이 모두 흐려져 안내가 나옵니다.
    for (final flag in ['raw', 'pork', 'seafood']) {
      await tester.tap(find.widgetWithText(FilterChip, en.map('foods.flags')[flag]!));
      await tester.pumpAndSettle();
    }
    expect(find.text(en.t('foods.rowEmpty')), findsWidgets);
    await tester.tap(spicy); // 다시 누르면 풀림(갈치조림은 해산물이라 해산물도 풀어 봄)
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(FilterChip, en.map('foods.flags')['seafood']!));
    await tester.pumpAndSettle();
    expect(skippedCard('갈치조림'), isFalse);
  });

  testWidgets('바로 가기: 칩을 누르면 그 구역으로 내려간다', (tester) async {
    await pumpForeigner(tester, 'en', spots: serverSpots);
    final scrollable = find.byType(Scrollable).first;
    final before = tester.state<ScrollableState>(scrollable).position.pixels;
    await tester.tap(find.widgetWithText(OutlinedButton, t('en').t('page.zonesShort')));
    await tester.pumpAndSettle();
    expect(tester.state<ScrollableState>(scrollable).position.pixels, greaterThan(before + 500));
  });

  testWidgets('명소 사진 갤러리: 1 / 3 → 다음 → 2 / 3 · 출처가 바뀌고, 끝에서는 다음 버튼이 없다', (tester) async {
    useTabletSize(tester);
    final en = t('en');
    const items = <GalleryItem>[
      (asset: null, url: 'https://example.test/a.jpg', credit: 'A 출처', source: null),
      (asset: null, url: 'https://example.test/b.jpg', credit: 'B 출처', source: null),
      (asset: null, url: 'https://example.test/c.jpg', credit: null, source: null),
    ];
    await tester.pumpWidget(MaterialApp(
      home: ForeignerScope(
        lang: 'en',
        content: content,
        palette: LangPalette.en,
        child: const Scaffold(body: SpotGallery(items: items, title: '성산일출봉')),
      ),
    ));
    await tester.pumpAndSettle();
    expect(find.text('1 / 3'), findsOneWidget);
    expect(find.text('${en.t('spots.photo')}: A 출처'), findsOneWidget);
    // 첫 사진에서는 이전 버튼이 없습니다(돌아 넘기지 않음).
    expect(find.byTooltip(en.t('hero.prev')), findsNothing);

    await tester.tap(find.byTooltip(en.t('hero.next')));
    await tester.pumpAndSettle();
    expect(find.text('2 / 3'), findsOneWidget);
    expect(find.text('${en.t('spots.photo')}: B 출처'), findsOneWidget);

    // 작은 사진 3번을 누르면 끝 사진: 다음 버튼이 사라지고, 출처 없는 사진은 출처 줄도 없습니다.
    await tester.tap(find.bySemanticsLabel('${en.t('spots.photo')} 3'));
    await tester.pumpAndSettle();
    expect(find.text('3 / 3'), findsOneWidget);
    expect(find.byTooltip(en.t('hero.next')), findsNothing);
    expect(find.textContaining('${en.t('spots.photo')}: '), findsNothing);
  });

  testWidgets('명소 사진 갤러리: 사진이 한 장이면 버튼 · 숫자 · 작은 사진 줄이 없다', (tester) async {
    final en = t('en');
    await tester.pumpWidget(MaterialApp(
      home: ForeignerScope(
        lang: 'en',
        content: content,
        palette: LangPalette.en,
        child: const Scaffold(
          body: SpotGallery(items: [(asset: null, url: 'https://example.test/a.jpg', credit: 'A 출처', source: null)], title: '우도'),
        ),
      ),
    ));
    await tester.pumpAndSettle();
    expect(find.text('1 / 1'), findsNothing);
    expect(find.byTooltip(en.t('hero.next')), findsNothing);
    expect(find.byType(ListView), findsNothing);
    expect(find.text('${en.t('spots.photo')}: A 출처'), findsOneWidget);
  });
}
