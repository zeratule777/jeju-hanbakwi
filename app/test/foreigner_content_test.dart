import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'support.dart';

/// 앱 화면이 꺼내 쓰는 문구 경로. 웹에서 JSON 을 다시 만들 때 키가 빠지면 여기서 바로 드러납니다.
const usedKeys = [
  'header.brand', 'header.home',
  'page.kicker', 'page.title', 'page.lead', 'page.jumpLabel', 'page.langSwitchLabel',
  'page.demoTitle', 'page.demoLead', 'page.timeTitle', 'page.timeShort', 'page.timeLead',
  'page.zonesTitle', 'page.zonesShort', 'page.zonesLead',
  'page.backLabel', 'page.backHref',
  'show.place', 'show.phrase', 'show.bigView', 'show.close', 'show.noMap',
  'map.open',
  'time.empty', 'time.note',
  'zones.svgTitle', 'zones.hallasan', 'zones.north', 'zones.caption', 'zones.emptyTitle', 'zones.emptyBody',
  'zones.listTitle', 'zones.openMap',
  'hero.prev', 'hero.next', 'hero.pause', 'hero.play', 'hero.photo', 'hero.alt',
  'spots.photo', 'spots.loading', 'spots.empty', 'spots.offline', 'spots.free', 'spots.paid', 'spots.rainOk', 'spots.englishSign',
  'spots.more', 'spots.less', 'spots.close', 'spots.details', 'spots.swipeHint',
  'foods.title', 'foods.short', 'foods.lead', 'foods.tapHint', 'foods.ingredients', 'foods.backToPhoto', 'foods.photo',
  'foods.skipLabel', 'foods.skipped', 'foods.rowEmpty', 'foods.flagNote', 'foods.levelLabel',
];

void main() {
  final content = loadTestContent();
  final langs = ['ko', ...content.foreignLangs];

  test('언어 고르기에는 넷(en · zh · zht · ja), 한국어 견본은 따로', () {
    expect(content.foreignLangs, ['en', 'zh', 'zht', 'ja']);
  });

  for (final lang in langs) {
    test('$lang: 화면이 쓰는 문구가 모두 있다', () {
      final t = content.messages(lang);
      for (final key in usedKeys) {
        expect(() => t.t(key), returnsNormally, reason: '$lang 에 $key 가 없어요');
      }
      expect(t.map('time.periods').keys, containsAll(['day', 'night']));
      expect(t.map('spots.stay').keys, containsAll(['minutes', 'hours', 'hoursMinutes']));
      expect(t.translateLinks(), isNotEmpty);
      for (final zone in content.zones) {
        expect(t.map('zones.names')[zone.id], isNotNull);
        expect(t.map('zones.leads')[zone.id], isNotNull);
      }
      for (final a in content.timeActivities) {
        expect(t.activity(a.id).keys, containsAll(['slot', 'hours', 'tip']), reason: '$lang 에 ${a.id} 문구가 없어요');
      }
      for (final food in content.foods) {
        expect(t.map('foods.kinds')[food.kind], isNotNull, reason: '$lang 에 음식 갈래 ${food.kind} 가 없어요');
        expect(t.t('foods.whens.${food.when}.title'), isNotEmpty, reason: '$lang 줄 ${food.when}');
        expect(t.map('foods.levels')['${food.level}'], isNotNull, reason: '$lang 단계 ${food.level}');
        for (final flag in food.flags) {
          expect(t.map('foods.flags')[flag], isNotNull, reason: '$lang 표시 $flag');
        }
      }
    });
  }

  test('외국어 화면에만 인기 추천 4곳이 있고, 한국어 견본에는 없다', () {
    expect(content.popular('ko'), isNull);
    for (final lang in content.foreignLangs) {
      expect(content.popular(lang)!.picks, hasLength(4));
    }
  });

  test('홈 문구와 언어 카드', () {
    expect(content.hub['title'], isNotEmpty);
    expect(content.pains.map((p) => p.category).toSet(), {'language', 'geography'});
    for (final lang in content.foreignLangs) {
      expect(content.langCard(lang).photo, startsWith('assets/foreigner/'));
    }
  });

  test('향토 음식 14가지: 사진 파일이 앱에 있고, 모든 언어의 소리 · 재료가 있다', () {
    expect(content.foods, hasLength(14));
    for (final food in content.foods) {
      expect(File(food.photo.src).existsSync(), isTrue, reason: '${food.ko} 사진 ${food.photo.src}');
      expect(food.photo.credit, contains(food.photo.license));
      // 갤러리 사진도 앱에 들어 있고, 대표 사진과 합쳐 5장 이하
      for (final photo in food.gallery) {
        expect(File(photo.src).existsSync(), isTrue, reason: '${food.ko} 갤러리 ${photo.src}');
      }
      expect(1 + food.gallery.length, lessThanOrEqualTo(5));
      for (final lang in content.foreignLangs) {
        expect(food.sounds[lang], isNotEmpty, reason: '${food.ko} $lang 소리');
        expect(food.ingredients[lang], hasLength(food.ingredients['ko']!.length), reason: '${food.ko} $lang 재료');
      }
    }
    expect(content.foods.first.sounds['en'], 'Momguk'); // 뜻(body soup)이 아니라 소리
  });

  test('인기 추천은 모두 사진(앱 안 파일)과 저작자 표시가 있다', () {
    for (final lang in content.foreignLangs) {
      for (final pick in content.popular(lang)!.picks) {
        expect(pick.photo, isNotNull, reason: '$lang ${pick.id} 사진 없음');
        expect(File(pick.photo!).existsSync(), isTrue, reason: '$lang ${pick.photo}');
        expect(pick.credit, isNotEmpty, reason: '$lang ${pick.id} 저작자');
      }
    }
  });

  test('서버가 꺼졌을 때 쓰는 샘플 명소 20곳', () {
    expect(content.sampleSpots, hasLength(20));
  });
}
