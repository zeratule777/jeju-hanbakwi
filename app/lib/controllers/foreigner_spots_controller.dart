import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../foreigner/foreigner_logic.dart';
import '../models/foreigner_spot.dart';
import 'safe_notifier.dart';

/// '외국인에게 쉬운 명소 20' 의 상태: 목록 · 고른 권역 · 불러오는 중 · 서버에 못 닿았는지.
/// 서버(/foreigner-spots)에 닿지 못하면 앱에 넣어 둔 같은 내용의 샘플로 대신하고 [offline] 을 켭니다
/// (웹과 같은 동작). 그래서 서버가 꺼져 있어도 화면이 비지 않습니다.
class ForeignerSpotsController extends ChangeNotifier with SafeNotifier {
  ForeignerSpotsController({required this.api, required this.sample});

  final ApiClient api;
  final List<ForeignerSpot> sample;

  List<ForeignerSpot> all = [];
  String area = '전체';
  bool loading = true;
  bool offline = false;

  List<ForeignerSpot> get visible => filterByArea(all, area);
  Map<String, int> get counts => countByArea(all);

  Future<void> load() async {
    loading = true;
    notifyListeners();
    try {
      final spots = await api.getForeignerSpots();
      if (isDisposed) return;
      all = spots;
      offline = false;
    } on ApiException {
      if (isDisposed) return;
      all = sample;
      offline = true;
    }
    loading = false;
    notifyListeners();
  }

  void selectArea(String value) {
    if (area == value) return;
    area = value;
    notifyListeners();
  }
}
