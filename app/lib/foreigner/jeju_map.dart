import 'dart:math' as math;
import 'dart:ui';

/// '네 권역 그림'의 모양(해안선 · 권역 경계 · 상징물 · 이름표 자리)과 위경도 → 그림 좌표 계산.
/// 숫자는 웹 web/src/lib/jejuMap.ts 가 foreigner.json 의 zoneMap 으로 내보낸 것이라, 웹과 앱이 같은 그림을 그립니다.
/// 좌표는 '그림 좌표'(x -40~640, y 0~340)이고, 화면에 그릴 때 위젯 폭에 맞춰 늘리거나 줄입니다.
class JejuMap {
  JejuMap.fromJson(Map<String, dynamic> json)
      : view = _rect(json['view'] as Map<String, dynamic>),
        _projection = (json['projection'] as Map<String, dynamic>).map((k, v) => MapEntry(k, (v as num).toDouble())),
        _coastStart = _point(json['coast']['start']),
        _coastCurves = [
          for (final c in json['coast']['curves'] as List) [for (final n in c as List) (n as num).toDouble()],
        ],
        udo = Rect.fromCenter(
          center: Offset((json['udo']['x'] as num).toDouble(), (json['udo']['y'] as num).toDouble()),
          width: (json['udo']['rx'] as num) * 2.0,
          height: (json['udo']['ry'] as num) * 2.0,
        ),
        hallasan = _point(json['hallasan']),
        boundaryEnds = [for (final p in json['boundaryEnds'] as List) _point(p)],
        symbols = (json['symbols'] as Map<String, dynamic>).map((k, v) => MapEntry(k, _point(v))),
        symbolScale = (json['symbolScale'] as num).toDouble(),
        pills = (json['pills'] as Map<String, dynamic>).map((k, v) => MapEntry(k, _point(v)));

  final Rect view;
  final Map<String, double> _projection;
  final Offset _coastStart;
  final List<List<double>> _coastCurves;
  final Rect udo;
  final Offset hallasan;

  /// 경계선이 향하는 그림 밖 먼 점: 북서 · 북동 · 남동 · 남서 순
  final List<Offset> boundaryEnds;
  final Map<String, Offset> symbols;
  final double symbolScale;
  final Map<String, Offset> pills;

  static Offset _point(dynamic p) => Offset(((p as List)[0] as num).toDouble(), (p[1] as num).toDouble());
  static Rect _rect(Map<String, dynamic> v) =>
      Rect.fromLTWH((v['x'] as num).toDouble(), (v['y'] as num).toDouble(), (v['width'] as num).toDouble(), (v['height'] as num).toDouble());

  /// 위경도 → 그림 좌표 (웹 project 와 같은 계산)
  Offset project(double lat, double lng) {
    final p = _projection;
    return Offset(((lng - p['lng0']!) * p['kx']!).roundToDouble(), ((p['lat0']! - lat) * p['ky']! + p['y0']!).roundToDouble());
  }

  /// 해안선 (그림 좌표)
  Path coastPath() {
    final path = Path()..moveTo(_coastStart.dx, _coastStart.dy);
    for (final c in _coastCurves) {
      path.cubicTo(c[0], c[1], c[2], c[3], c[4], c[5]);
    }
    return path..close();
  }

  /// 권역 조각(해안선으로 잘라 씁니다). 한라산에서 이웃한 두 경계선 사이를 그림 밖까지 넉넉히 덮습니다.
  Map<String, Path> sectors() {
    final [nw, ne, se, sw] = boundaryEnds;
    Path poly(List<Offset> pts) => Path()..addPolygon([hallasan, ...pts], true);
    return {
      'jeju': poly([nw, ne]),
      'east': poly([ne, const Offset(700, -156), const Offset(700, 404), se]),
      'seogwipo': poly([se, const Offset(581, 520), const Offset(21, 520), sw]),
      'west': poly([sw, const Offset(-100, 464), const Offset(-100, -76), nw]),
    };
  }

  double _angle(Offset p) => math.atan2(p.dy - hallasan.dy, p.dx - hallasan.dx);

  /// 그림 좌표의 한 점이 어느 권역인지 (웹 zoneAtPoint 와 같은 규칙). 그림을 누른 곳을 가려낼 때 씁니다.
  String zoneAtPoint(Offset p) {
    final a = _angle(p);
    final [nw, ne, se, sw] = [for (final e in boundaryEnds) _angle(e)];
    if (a >= nw && a < ne) return 'jeju';
    if (a >= ne && a < se) return 'east';
    if (a >= se && a < sw) return 'seogwipo';
    return 'west';
  }

  /// 이름표 가운데를 그림 양 끝에서 8 만큼 안쪽으로 (글자가 길어도 잘리지 않게)
  Offset pillCenter(Offset at, double width) {
    final min = view.left + 8 + width / 2;
    final max = view.right - 8 - width / 2;
    return Offset(at.dx.clamp(min, math.max(min, max)), at.dy);
  }
}
