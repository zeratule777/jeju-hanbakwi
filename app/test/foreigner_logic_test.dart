import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/foreigner/foreigner_content.dart';
import 'package:jeju_hanbakwi/foreigner/foreigner_logic.dart';
import 'package:jeju_hanbakwi/models/foreigner_spot.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/section_stamp.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/zone_map.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/wave_divider.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/zone_spots.dart';
import 'package:jeju_hanbakwi/widgets/foreigner/time_activities.dart';
import 'package:jeju_hanbakwi/theme.dart';

import 'support.dart';

ForeignerSpot spotIn(String area, {int id = 1}) => ForeignerSpot.fromJson(foreignerSpotJson(id: id, area: area));

void main() {
  test('fill: 빈칸을 채운다', () {
    expect(fill('Top spots in {zone}', {'zone': 'East'}), 'Top spots in East');
    expect(fill('{h} h {m} min', {'h': 1, 'm': 30}), '1 h 30 min');
  });

  group('stayText (머무는 시간)', () {
    const t = {'minutes': 'About {m} min', 'hours': 'About {h} h', 'hoursMinutes': 'About {h} h {m} min'};
    test('한 시간 안쪽은 분만', () => expect(stayText(t, 40), 'About 40 min'));
    test('딱 떨어지면 시간만', () => expect(stayText(t, 120), 'About 2 h'));
    test('그 밖에는 시간 + 분', () => expect(stayText(t, 90), 'About 1 h 30 min'));
  });

  test('stepIndex: 끝에서 다음은 처음, 처음에서 이전은 끝', () {
    expect(stepIndex(3, 4, 1), 0);
    expect(stepIndex(0, 4, -1), 3);
    expect(stepIndex(1, 4, 1), 2);
    expect(stepIndex(0, 0, 1), 0); // 사진이 없어도 죽지 않음
  });

  test('slidesStartingAt: 고른 사진이 맨 앞, 없으면 그대로', () {
    HeroSlide slide(String src) => HeroSlide(src: src, ko: src, names: const {}, credit: '');
    final slides = [slide('a'), slide('b'), slide('c')];
    expect(slidesStartingAt(slides, 'b').map((s) => s.src), ['b', 'c', 'a']);
    expect(slidesStartingAt(slides, 'x').map((s) => s.src), ['a', 'b', 'c']);
  });

  test('activitiesFor: 낮 · 밤 하나만, 이른 순서로', () {
    TimeActivity a(String id, String period, int order) =>
        TimeActivity(id: id, period: period, order: order, ko: id, names: const {}, zone: '동부', mapQuery: id);
    final list = [a('n2', 'night', 2), a('d2', 'day', 2), a('d1', 'day', 1), a('n1', 'night', 1)];
    expect(activitiesFor(list, 'day').map((x) => x.id), ['d1', 'd2']);
    expect(activitiesFor(list, 'night').map((x) => x.id), ['n1', 'n2']);
    expect(list.first.id, 'n2'); // 원본은 그대로
  });

  group('권역 거르기', () {
    final spots = [spotIn('동부', id: 1), spotIn('서부', id: 2), spotIn('동부', id: 3)];
    test('filterByArea: 전체면 모두, 아니면 그 권역만', () {
      expect(filterByArea(spots, '전체'), hasLength(3));
      expect(filterByArea(spots, '동부').map((s) => s.id), [1, 3]);
      expect(filterByArea(spots, '제주시'), isEmpty);
    });
    test('countByArea: 칩 옆 개수', () {
      expect(countByArea(spots), {'전체': 3, '제주시': 0, '서귀포시': 0, '동부': 2, '서부': 1});
    });
  });

  test('spotBlurb: 한국어는 한마디, 외국어는 그 언어 → 영어 → 한국어 순으로 대신', () {
    final spot = spotIn('동부');
    expect(spotBlurb(spot, 'ko'), '해 뜨기 한 시간 전에 출발하세요.');
    expect(spotBlurb(spot, 'ja'), '海からそびえる火山の噴火口。');
    expect(spotBlurb(spot, 'zh'), 'A volcanic crater rising from the sea.'); // 중국어 소개가 비어 영어로
  });

  group('엽서 소인 (웹 postcard.test.ts 와 같은 규칙)', () {
    test('로마자 첫 낱말을 대문자로, 10자까지', () {
      expect(postmarkText('Seongsan Ilchulbong'), 'SEONGSAN');
      expect(postmarkText('  Udo '), 'UDO');
      expect(postmarkText('Cheonjiyeonpokpo Falls'), hasLength(10));
      expect(postmarkText(''), '');
    });
    test('기울기는 -12 ~ 12도, 같은 명소는 늘 같은 각도', () {
      for (final slug in ['seongsan', 'udo', 'hallasan', 'a', '']) {
        expect(postmarkTilt(slug), inInclusiveRange(-12, 12));
        expect(postmarkTilt(slug), postmarkTilt(slug));
      }
      expect(postmarkTilt('seongsan'), isNot(postmarkTilt('udo')));
    });
  });

  test('엽서 뒤집기: 0.7초, 절반을 넘으면 뒷면', () {
    expect(postcardFlip, const Duration(milliseconds: 700));
    expect(postcardAt(0).back, isFalse);
    expect(postcardAt(0.49).back, isFalse);
    expect(postcardAt(0.5).back, isTrue);
    expect(postcardAt(1).angle, closeTo(3.14159, 0.001));
  });

  group('물결 경계선 (웹 waveDivider.test.ts 와 같은 값)', () {
    test('한 폭이 마디로 나누어떨어지고, 뒤 줄이 더 느리다', () {
      expect(waveWidth % waveLength, 0);
      expect(waveSeconds.front, greaterThanOrEqualTo(10));
      expect(waveSeconds.back, greaterThan(waveSeconds.front));
    });
    test('한 바퀴(154초)가 두 줄 모두의 배수라 처음 모양으로 돌아온다', () {
      expect(waveCycle.inSeconds % waveSeconds.front, 0);
      expect(waveCycle.inSeconds % waveSeconds.back, 0);
      expect(waveOffsets(0).front, 0);
      expect(waveOffsets(0).back, 0);
      expect(waveOffsets(1).front, closeTo(0, 1e-9));
      expect(waveOffsets(1).back, closeTo(0, 1e-9));
    });
    test('앞 줄 14초면 반 폭, 뒤 줄은 그보다 덜 흐른다', () {
      final half = 7 / waveCycle.inSeconds;
      expect(waveOffsets(half).front, closeTo(0.5, 1e-9));
      expect(waveOffsets(half).back, closeTo(7 / 22, 1e-9));
    });
  });

  group('galleryFor', () {
    ForeignerSpot spotWith({String? image, List<GalleryPhoto> gallery = const []}) => ForeignerSpot.fromJson({
          ...foreignerSpotJson(),
          'image_url': image,
          'gallery': [for (final p in gallery) {'image_url': p.url, 'image_credit': p.credit}],
        });
    const photos = [
      GalleryPhoto(url: 'https://api.example.com/gallery/seongsan-1.jpg', credit: '한국관광공사 · 공공누리 제3유형 · TourAPI'),
      GalleryPhoto(url: '', credit: ''), // 주소가 빈 사진은 빠짐
      GalleryPhoto(url: 'https://api.example.com/gallery/seongsan-2.jpg', credit: ''),
    ];

    test('앱 안 대표 사진이 맨 앞, 그다음 서버 갤러리 사진(빈 주소는 빼고, 빈 출처는 null)', () {
      final items = galleryFor(spotWith(image: '/foreigner-spots/seongsan.jpg', gallery: photos));
      expect(items.map((i) => i.asset ?? i.url), [
        'assets/foreigner/spots/seongsan.jpg',
        'https://api.example.com/gallery/seongsan-1.jpg',
        'https://api.example.com/gallery/seongsan-2.jpg',
      ]);
      expect(items[0].credit, 'Bernard Gagnon · CC0');
      expect(items[1].credit, '한국관광공사 · 공공누리 제3유형 · TourAPI');
      expect(items[2].credit, isNull);
    });

    test('갤러리가 없으면(서버 꺼짐) 대표 사진 한 장, 둘 다 없으면 빈 목록', () {
      expect(galleryFor(spotWith(image: '/foreigner-spots/seongsan.jpg')), hasLength(1));
      expect(galleryFor(spotWith()), isEmpty);
    });
  });

  test('filterIdeas: all 이면 모두', () {
    Idea idea(String id, String c) => Idea(id: id, category: c, icon: '', title: id, problem: '', solution: '', how: const []);
    final ideas = [idea('a', 'language'), idea('b', 'geography')];
    expect(filterIdeas(ideas, 'all'), hasLength(2));
    expect(filterIdeas(ideas, 'geography').single.id, 'b');
  });

  test('googleMapUri · googleTranslateUri: 한글이 주소 안에 안전하게 담긴다', () {
    final map = googleMapUri('성산일출봉');
    expect(map.host, 'www.google.com');
    expect(map.queryParameters, {'api': '1', 'query': '성산일출봉'});
    final tr = googleTranslateUri(placeRequestLine('성산일출봉'), to: 'ja');
    expect(tr.queryParameters['tl'], 'ja');
    expect(tr.queryParameters['text'], '기사님, 성산일출봉 가 주세요.');
  });

  group('네 권역 그림 (웹 jejuMap.ts 가 내보낸 모양)', () {
    final content = loadTestContent();
    final map = content.zoneMap;

    test('위경도 → 그림 좌표가 웹과 같다 (성산일출봉 · 용두암)', () {
      expect(map.project(33.4581, 126.9426), const Offset(561, 118));
      expect(map.project(33.5162, 126.512), const Offset(267, 71));
    });

    test('누른 곳의 권역: 위 제주시 · 아래 서귀포 · 오른쪽 동부 · 왼쪽 서부', () {
      expect(map.zoneAtPoint(const Offset(270, 80)), 'jeju');
      expect(map.zoneAtPoint(const Offset(290, 290)), 'seogwipo');
      expect(map.zoneAtPoint(const Offset(520, 150)), 'east');
      expect(map.zoneAtPoint(const Offset(60, 230)), 'west');
    });

    test('견본 명소 20곳의 핀이 모두 자기 권역 안에 찍힌다 (한라산은 경계가 모이는 꼭대기라 뺌)', () {
      final pins = mapPins(content.sampleSpots);
      expect(pins, hasLength(20));
      for (final spot in content.sampleSpots.where((s) => s.slug != 'hallasan')) {
        expect(map.zoneAtPoint(map.project(spot.lat!, spot.lng!)), areaToZone(spot.area), reason: spot.ko);
      }
    });

    test('곳 수: 칩 이름별 개수 → 권역 id 별 (제주시 5 · 서귀포 5 · 동부 7 · 서부 3)', () {
      expect(countsByZone(countByArea(content.sampleSpots)), {'jeju': 5, 'seogwipo': 5, 'east': 7, 'west': 3});
    });

    test('이름표는 길어도 그림 안으로 들어온다', () {
      final c = map.pillCenter(map.pills['west']!, 120);
      expect(c.dx - 60, greaterThanOrEqualTo(map.view.left));
    });

    test('권역 색: 이웃한 권역끼리 다르다 (제주시 · 서귀포 primary, 동부 · 서부 secondary)', () {
      final scheme = ColorScheme.fromSeed(seedColor: AppColors.primary).copyWith(primary: AppColors.primary, secondary: AppColors.secondary);
      expect(zoneColor('jeju', scheme), zoneColor('seogwipo', scheme));
      expect(zoneColor('east', scheme), zoneColor('west', scheme));
      expect(zoneColor('jeju', scheme), isNot(zoneColor('east', scheme)));
    });

    test('위치를 모르는 명소는 핀에서 뺀다', () {
      final s = content.sampleSpots.first;
      final noPlace = ForeignerSpot.fromJson({'id': 1, 'area': s.area, 'lat': null, 'lng': null});
      expect(mapPins([noPlace]), isEmpty);
    });
  });

  group('향토 음식', () {
    final content = loadTestContent();
    final momguk = content.foods.first;

    test('foodIngredients: 화면 언어 → 영어 → 한국어 순으로 고른다', () {
      expect(foodIngredients(momguk, 'ja'), momguk.ingredients['ja']);
      final noJa = JejuFood(
        id: 'x', ko: '몸국', kind: '국', when: 'meal', level: 3, flags: const ['pork'], sounds: momguk.sounds, photo: momguk.photo,
        ingredients: {'ko': ['모자반'], 'en': ['Seaweed'], 'ja': []},
      );
      expect(foodIngredients(noJa, 'ja'), ['Seaweed']);
      expect(foodIngredients(JejuFood(id: 'y', ko: '몸국', kind: '국', when: 'meal', level: 3, flags: const [], sounds: const {}, photo: momguk.photo, ingredients: {'ko': ['모자반']}), 'zh'), ['모자반']);
    });

    test('foodGalleryFor: 대표 사진 맨 앞 · 앱 안 파일 · 사진마다 출처와 원본 주소, 갤러리 없으면 한 장', () {
      final items = foodGalleryFor(momguk);
      expect(items, hasLength(1 + momguk.gallery.length));
      expect(items.length, greaterThan(1)); // 몸국은 포토코리아 사진이 있습니다
      expect(items.first.asset, momguk.photo.src);
      expect(items.first.source, momguk.photo.sourceUrl);
      expect(items[1].asset, 'assets/foreigner/foods/momguk-1.jpg');
      expect(items[1].credit, '한국관광공사 김지호 · 공공누리 제1유형');
      expect(items.every((i) => i.url == null), isTrue);
      final bing = content.foods.firstWhere((f) => f.id == 'bing-tteok');
      expect(foodGalleryFor(bing), hasLength(1));
    });

    test('foodSounds: 외국어 화면은 그 언어 하나, 한국어 견본은 넷', () {
      expect(foodSounds(momguk, content.shows('ja')), ['モムグク']);
      expect(foodSounds(momguk, content.shows('ko')), hasLength(4));
    });

    test('foodRows: 네 줄(아침 · 한 끼 · 함께 나눠 · 간식), 줄 안은 쉬운 단계부터 (웹과 같은 순서)', () {
      final rows = foodRows(content.foods);
      expect([for (final r in rows) r.when], foodWhens);
      expect([for (final r in rows) [for (final f in r.foods) f.id]], [
        ['gogi-guksu', 'jeonbok-juk', 'seonge-miyeokguk'],
        ['haemul-ttukbaegi', 'bomal-kalguksu', 'momguk', 'jari-mulhoe', 'hanchi-mulhoe'],
        ['okdom-gui', 'dombe-gogi', 'galchi-jorim', 'godeungeo-hoe'],
        ['omegi-tteok', 'bing-tteok'],
      ]);
    });

    test('isSkipped: 고른 표시가 하나라도 있으면 흐리게', () {
      final galchi = content.foods.firstWhere((f) => f.id == 'galchi-jorim');
      expect(isSkipped(galchi, {}), isFalse);
      expect(isSkipped(galchi, {'spicy'}), isTrue);
      expect(isSkipped(galchi, {'pork', 'raw'}), isFalse);
      expect(skippableFlags, isNot(contains('noMeat')));
    });
  });

  group('네 권역 그림 + 명소 타일 (웹 foreignerSpots 와 같은 계산)', () {
    test('그림의 권역 id 와 칩 이름이 서로 오간다(고르지 않음 = 전체)', () {
      expect(zoneToArea(null), '전체');
      expect(zoneToArea('east'), '동부');
      expect(areaToZone('서귀포시'), 'seogwipo');
      expect(areaToZone('전체'), isNull);
      for (final id in zoneArea.keys) {
        expect(areaToZone(zoneToArea(id)), id);
      }
    });
  });

  test('periodBand: 낮은 강조색 옅게 → 모래색 · 진한 글자, 밤은 차콜 → 바다 틸 · 흰 글자 (웹 PERIOD_BAND 와 같음)', () {
    final palette = LangPalette.of('ja');
    final day = periodBand('day', palette);
    expect(day.colors, [palette.primary.withValues(alpha: 0.2), palette.sand]);
    expect(day.text, AppColors.ink);
    final night = periodBand('night', palette);
    expect(night.colors, [AppColors.ink, palette.secondary]);
    expect(night.text, Colors.white);
  });

  test('밤 일정 칸: 글자가 어두운 바탕(패널 · 칸)과 4.5:1, 칩 4.5:1, 전구 아이콘 3:1 (웹 --night-* 와 같은 값)', () {
    double contrast(Color a, Color b) {
      final l = [a.computeLuminance(), b.computeLuminance()]..sort();
      return (l[1] + 0.05) / (l[0] + 0.05);
    }

    for (final ground in [NightColors.panel, NightColors.card]) {
      expect(contrast(NightColors.ink, ground), greaterThanOrEqualTo(4.5));
      expect(contrast(NightColors.muted, ground), greaterThanOrEqualTo(4.5));
      expect(contrast(NightColors.chipInk, ground), greaterThanOrEqualTo(4.5)); // 지도 링크 글자
      expect(contrast(AppColors.skySun, ground), greaterThanOrEqualTo(3));
    }
    expect(contrast(NightColors.chipInk, NightColors.chip), greaterThanOrEqualTo(4.5));
  });

  test('지도 위 도장: 네 권역마다 다른 기울기 · 두 겹 고리 · 고리가 상징물보다 크고 그림 안 (웹 mapStamp 와 같음)', () {
    final map = loadTestContent().zoneMap;
    expect(mapStampTilt.keys.toSet(), map.symbols.keys.toSet());
    expect(mapStampTilt.values.toSet().length, 4);
    expect(mapStampRing.inner, lessThan(mapStampRing.outer));
    for (final at in map.symbols.values) {
      final r = mapStampRing.outer;
      expect(map.view.contains(at - Offset(r, r)) && map.view.contains(at + Offset(r, r)), isTrue);
      for (final pill in map.pills.values) {
        expect((pill - at).distance, greaterThan(r + 14));
      }
    }
  });

  test('지도 핀 떨어지기: 도장 뒤 0.09초 간격 · 1.1초 넘지 않음 · 위에서 내려와 자리에 (웹 mapStamp 와 같음)', () {
    expect(pinDropDelayMs(0), stampThunkDuration.inMilliseconds);
    for (var i = 0; i < 5; i++) {
      expect(pinDropDelayMs(i + 1), greaterThan(pinDropDelayMs(i)));
    }
    expect(pinDropDelayMs(100), 1100);
    expect(mapStampTimeline(0), stampThunkDuration); // 핀이 없으면 도장만
    expect(mapStampTimeline(7).inMilliseconds, pinDropDelayMs(6) + pinDropLength.inMilliseconds);
    expect(pinDropAt(0), (dy: -28.0, opacity: 0.0)); // 처음엔 위에서 안 보임
    expect(pinDropAt(-1).opacity, 0); // 차례가 오기 전
    expect(pinDropAt(1).dy, closeTo(0, 1e-9));
    expect(pinDropAt(1).opacity, 1);
    expect(pinDropAt(0.5).opacity, 1); // 반쯤 내려오면 다 보임
  });

  test('압정 핀: 머리는 예전 동그라미만 하고 바늘 끝 가까이 위에 (웹 PUSHPIN 과 같음)', () {
    expect(pushpinHeadR, inInclusiveRange(4.5, 6));
    expect(pushpinHead.distance, lessThan(20));
    expect(pushpinHead.dy, lessThan(0));
    expect(pushpinHead, const Offset(5, -13));
  });

  test('낮 · 밤 하늘: 낮엔 해, 밤엔 별 · 달 / 별은 띠 안 · 해 자리 밖 / 1.2초 (웹 daySky 와 같음)', () {
    expect(skyOpacity('day'), (day: 1.0, night: 0.0));
    expect(skyOpacity('night'), (day: 0.0, night: 1.0));
    expect(skyStars.length, greaterThan(4));
    for (final (x, y, _) in skyStars) {
      expect(x, inInclusiveRange(0, 0.839));
      expect(y, inInclusiveRange(0, 1));
      // 글자 위에 찍혀 점처럼 읽히지 않게 위 · 아래 여백에만
      expect(y <= 0.10 || y >= 0.88, isTrue);
    }
    expect(skyFade, const Duration(milliseconds: 1200));
  });

  test('섹션 제목 색(primaryDark)은 언어마다 바탕(sand)과 대비 3:1 이상 (큰 글자 기준, 웹 theme.test 와 같음)', () {
    double contrast(Color a, Color b) {
      final l = [a.computeLuminance(), b.computeLuminance()]..sort();
      return (l[1] + 0.05) / (l[0] + 0.05);
    }

    for (final lang in ['ko', 'en', 'zh', 'zht', 'ja']) {
      final p = LangPalette.of(lang);
      expect(contrast(p.primaryDark, p.sand), greaterThanOrEqualTo(3), reason: lang);
    }
  });

  group('첫머리 사진 색 행렬', () {
    test('밝기 · 채도 1 이면 사진을 바꾸지 않는다', () {
      expect(heroPhotoMatrix(brightness: 1, saturation: 1),
          [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0].map((v) => closeTo(v, 1e-9)).toList());
    });

    test('회색은 회색으로 남고 밝기만큼만 밝아진다(각 줄 합 = 밝기), 투명도는 그대로', () {
      final m = heroPhotoMatrix();
      for (var row = 0; row < 3; row++) {
        expect(m[row * 5] + m[row * 5 + 1] + m[row * 5 + 2], closeTo(1.08, 1e-9));
      }
      expect(m.sublist(15), [0, 0, 0, 1, 0]);
    });

    test('채도를 올리면 자기 색은 더 강해지고 다른 색은 빠진다', () {
      final m = heroPhotoMatrix();
      expect(m[0], greaterThan(1.08)); // 빨강 → 빨강
      expect(m[1], lessThan(0)); // 초록이 빨강에서 빠짐
    });
  });
}
