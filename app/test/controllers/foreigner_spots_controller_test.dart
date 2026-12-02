import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/foreigner_spots_controller.dart';
import 'package:jeju_hanbakwi/models/foreigner_spot.dart';

import '../support.dart';

final serverSpots = [
  ForeignerSpot.fromJson(foreignerSpotJson(id: 1, ko: '성산일출봉', area: '동부')),
  ForeignerSpot.fromJson(foreignerSpotJson(id: 2, ko: '협재해수욕장', area: '서부')),
];
final sample = [ForeignerSpot.fromJson(foreignerSpotJson(id: 9, ko: '샘플', area: '제주시'))];

void main() {
  test('load: 서버 목록을 받고 offline 은 꺼진다', () async {
    final c = ForeignerSpotsController(api: FakeApi(foreignerSpots: serverSpots), sample: sample);
    expect(c.loading, true);
    await c.load();
    expect(c.loading, false);
    expect(c.offline, false);
    expect(c.all.map((s) => s.ko), ['성산일출봉', '협재해수욕장']);
  });

  test('load: 서버에 닿지 못하면 샘플로 대신하고 offline 을 켠다', () async {
    final c = ForeignerSpotsController(api: FakeApi(), sample: sample);
    await c.load();
    expect(c.offline, true);
    expect(c.all.single.ko, '샘플');
  });

  test('selectArea: 고른 권역만 보이고, 칩 개수는 전체 기준', () async {
    final c = ForeignerSpotsController(api: FakeApi(foreignerSpots: serverSpots), sample: sample);
    await c.load();
    var notified = 0;
    c.addListener(() => notified++);
    c.selectArea('서부');
    expect(c.visible.single.ko, '협재해수욕장');
    expect(c.counts['전체'], 2);
    expect(notified, 1);
    c.selectArea('서부'); // 같은 칩을 다시 눌러도 다시 그리지 않음
    expect(notified, 1);
  });

  test('화면이 닫힌 뒤 응답이 와도 죽지 않는다', () async {
    final c = ForeignerSpotsController(api: FakeApi(foreignerSpots: serverSpots), sample: sample);
    final pending = c.load();
    c.dispose();
    await pending;
  });

  test('selectZone: 그림에서 고르면 칩도 그 권역, 같은 구역을 다시 누르면 전체', () async {
    final c = ForeignerSpotsController(api: FakeApi(foreignerSpots: serverSpots), sample: sample);
    await c.load();
    c.selectZone('east');
    expect(c.area, '동부');
    expect(c.zone, 'east');
    expect(c.visible.single.ko, '성산일출봉');
    c.selectZone('east');
    expect(c.area, '전체');
    expect(c.zone, isNull);
  });
}
