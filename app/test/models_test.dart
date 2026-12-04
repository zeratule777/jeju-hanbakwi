import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/spot.dart';
import 'package:jeju_hanbakwi/models/foreigner_spot.dart';

import 'support.dart';

void main() {
  group('Meta (선택지)', () {
    test('편의 시설 분류를 읽고, 분류 메뉴에는 여행지 분류 뒤에 잇는다', () {
      final meta = Meta.fromJson({
        'themes': ['바다'],
        'areas': ['제주시'],
        'categories': ['관광지'],
        'place_categories': ['숙소', '약국'],
      });
      expect(meta.placeCategories, ['숙소', '약국']);
      expect(meta.allCategories, ['관광지', '숙소', '약국']);
    });
    test('추천 식당 분류를 읽고, 분류 메뉴의 맨 뒤에 잇는다', () {
      final meta = Meta.fromJson({
        'themes': <String>[],
        'areas': <String>[],
        'categories': ['관광지'],
        'place_categories': ['약국'],
        'food_categories': ['한식', '카페'],
      });
      expect(meta.foodCategories, ['한식', '카페']);
      expect(meta.allCategories, ['관광지', '약국', '한식', '카페']);
    });
    test('가까운 곳은 관광지 모양에 거리가 붙는다', () {
      final near = NearbySpot.fromJson({...spotJson(id: 7, title: '올래국수'), 'distance_km': 1});
      expect(near.spot.id, 7);
      expect(near.spot.title, '올래국수');
      expect(near.distanceKm, 1.0); // 서버가 정수로 줘도 double 로
    });
    test('편의 시설 분류가 없는 옛 서버여도 읽힌다', () {
      final meta = Meta.fromJson({'themes': <String>[], 'areas': <String>[], 'categories': ['관광지']});
      expect(meta.placeCategories, isEmpty);
      expect(meta.allCategories, ['관광지']);
    });
  });

  group('Spot.fromJson', () {
    test('모든 필드를 읽는다', () {
      final spot = Spot.fromJson(spotJson(imageUrl: 'https://example.com/a.jpg'));
      expect(spot.id, 1);
      expect(spot.title, '성산일출봉');
      expect(spot.area, '동부');
      expect(spot.lat, 33.4581);
      expect(spot.imageUrl, 'https://example.com/a.jpg');
      expect(spot.themeTags, ['오름', '바다']);
      expect(spot.indoor, false);
    });

    test('image_url 이 null 이면 imageUrl 도 null', () {
      expect(Spot.fromJson(spotJson()).imageUrl, isNull);
    });

    test('image_credit, image_source_url 이 있으면 읽는다', () {
      final json = spotJson(imageUrl: 'https://example.com/a.jpg');
      json['image_credit'] = 'Jane Doe · CC BY-SA 4.0';
      json['image_source_url'] = 'https://example.com/photo';
      final spot = Spot.fromJson(json);
      expect(spot.imageCredit, 'Jane Doe · CC BY-SA 4.0');
      expect(spot.imageSourceUrl, 'https://example.com/photo');
    });

    test('image_credit, image_source_url 이 없거나 null 이면 null', () {
      final spot = Spot.fromJson(spotJson()); // 두 칸이 아예 없는 응답
      expect(spot.imageCredit, isNull);
      expect(spot.imageSourceUrl, isNull);
      final json = spotJson()..addAll({'image_credit': null, 'image_source_url': null});
      expect(Spot.fromJson(json).imageCredit, isNull);
    });

    test('위치(lat · lng)가 없는 곳도 읽는다 — 관리자가 위치 없이 추가한 여행지', () {
      final json = spotJson()..addAll({'lat': null, 'lng': null});
      final spot = Spot.fromJson(json);
      expect(spot.lat, isNull);
      expect(spot.hasLocation, isFalse);
      expect(Spot.fromJson(spotJson()).hasLocation, isTrue);
    });

    test('lat/lng 가 정수로 와도 double 로 바뀐다', () {
      final json = spotJson();
      json['lat'] = 33;
      json['lng'] = 126;
      final spot = Spot.fromJson(json);
      expect(spot.lat, 33.0);
      expect(spot.lng, 126.0);
    });
  });

  test('SpotPage.fromJson: 첫 묶음은 total 이 숫자', () {
    final page = SpotPage.fromJson({
      'items': [spotJson(id: 1), spotJson(id: 2, title: '한라산')],
      'next_cursor': 2,
      'total': 42,
      'size': 20,
    });
    expect(page.items.map((s) => s.title), ['성산일출봉', '한라산']);
    expect(page.total, 42);
    expect(page.nextCursor, 2);
  });

  test('SpotPage.fromJson: 마지막 묶음은 total·next_cursor 가 null', () {
    final page = SpotPage.fromJson({'items': [spotJson(id: 9)], 'next_cursor': null, 'total': null, 'size': 20});
    expect(page.total, isNull);
    expect(page.nextCursor, isNull);
  });

  group('ForeignerSpot.fromJson', () {
    test('모든 필드를 읽고, 사진은 앱에 넣어 둔 같은 이름의 파일을 가리킨다', () {
      final spot = ForeignerSpot.fromJson(foreignerSpotJson());
      expect(spot.ko, '성산일출봉');
      expect(spot.en, 'Seongsan Ilchulbong');
      expect(spot.mapQuery, 'Seongsan Ilchulbong Jeju');
      expect(spot.stayMinutes, 90);
      expect(spot.englishSign, true);
      expect(spot.imageAsset, 'assets/foreigner/spots/seongsan.jpg');
      expect(spot.nameIn('zh'), '城山日出峰');
    });
    test('번역 · 사진이 비어 있는 옛 DB 여도 죽지 않는다', () {
      final spot = ForeignerSpot.fromJson({'id': 9, 'ko': '어딘가'});
      expect(spot.en, '');
      expect(spot.free, false);
      expect(spot.imageAsset, isNull);
      expect(spot.gallery, isEmpty); // 갤러리 칸이 없던 서버 · 앱 안 데이터
    });
    test('갤러리 사진을 순서대로 주소 · 출처와 함께 읽는다', () {
      final spot = ForeignerSpot.fromJson({
        ...foreignerSpotJson(),
        'gallery': [
          {'image_url': 'https://api.example.com/gallery/seongsan-1.jpg', 'image_credit': '한국관광공사 · 공공누리 제3유형 · TourAPI', 'image_source_url': 'https://tong.visitkorea.or.kr/1.jpg'},
          {'image_url': 'https://api.example.com/gallery/seongsan-2.jpg', 'image_credit': '한국관광공사 · 공공누리 제1유형 · TourAPI', 'image_source_url': null},
        ],
      });
      expect(spot.gallery.map((p) => p.url), ['https://api.example.com/gallery/seongsan-1.jpg', 'https://api.example.com/gallery/seongsan-2.jpg']);
      expect(spot.gallery.first.credit, '한국관광공사 · 공공누리 제3유형 · TourAPI');
    });
  });
}
