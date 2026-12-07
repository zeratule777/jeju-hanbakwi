// 외국인 여행자 화면의 계산. 화면 없이 테스트할 수 있게 순수 함수로 모았습니다(웹 lib/ 의 함수와 같은 일).
import '../models/foreigner_spot.dart';
import 'foreigner_content.dart';

/// 권역 칩: 서버의 한글 권역 이름. '전체'는 거르지 않음.
const List<String> areaFilters = ['전체', '제주시', '서귀포시', '동부', '서부'];

/// 문구의 빈칸 {name} 을 채웁니다. fill('Voice: {name}', {'name': 'Google'}) → 'Voice: Google'
String fill(String template, Map<String, Object> values) {
  var text = template;
  values.forEach((key, value) => text = text.replaceAll('{$key}', '$value'));
  return text;
}

/// 머무는 시간 표시. 언어마다 글이 다르므로 빈칸 글 세 개(minutes · hours · hoursMinutes)를 받습니다.
/// 90 → "About 1 h 30 min", 40 → "About 40 min", 120 → "About 2 h"
String stayText(Map<String, String> templates, int minutes) {
  final hours = minutes ~/ 60;
  final rest = minutes % 60;
  if (hours == 0) return fill(templates['minutes']!, {'m': rest});
  if (rest == 0) return fill(templates['hours']!, {'h': hours});
  return fill(templates['hoursMinutes']!, {'h': hours, 'm': rest});
}

/// 고른 사진이 맨 앞에 오도록 순서를 돌립니다. 그 사진이 없으면 원래 순서.
List<HeroSlide> slidesStartingAt(List<HeroSlide> slides, String firstSrc) {
  final at = slides.indexWhere((slide) => slide.src == firstSrc);
  if (at <= 0) return slides;
  return [...slides.sublist(at), ...slides.sublist(0, at)];
}

/// 다음(+1) · 이전(-1) 번호. 끝에서 넘기면 처음으로, 처음에서 뒤로 가면 끝으로.
int stepIndex(int index, int count, int step) {
  if (count <= 0) return 0;
  return ((index + step) % count + count) % count;
}

/// 갤러리에 보여 줄 사진 한 장: 앱 안 사진(asset) 또는 서버 사진(url) 중 하나와 출처.
/// source 는 출처 줄을 누르면 열 원본 주소(음식 사진처럼 원본 링크가 있을 때만).
typedef GalleryItem = ({String? asset, String? url, String? credit, String? source});

/// 대표 사진(앱 안 파일)을 맨 앞에, 그다음 서버 갤러리 사진을 이어 붙입니다(웹 lib/spotGallery.ts 의 galleryItems 와 같은 순서).
/// 주소가 빈 사진은 뺍니다. 서버가 꺼져 앱 안 데이터를 쓸 때는 갤러리가 비어 대표 사진 한 장만 남습니다.
List<GalleryItem> galleryFor(ForeignerSpot spot) => [
      if (spot.imageAsset != null) (asset: spot.imageAsset, url: null, credit: spot.imageCredit, source: null),
      for (final photo in spot.gallery)
        if (photo.url.isNotEmpty) (asset: null, url: photo.url, credit: photo.credit.isEmpty ? null : photo.credit, source: null),
    ];

/// 음식 창 갤러리: 대표 사진 맨 앞, 그다음 갤러리(모두 앱 안 파일 · 사진마다 출처와 원본 주소). 웹 foodGalleryItems 와 같은 순서.
List<GalleryItem> foodGalleryFor(JejuFood food) => [
      for (final photo in [food.photo, ...food.gallery]) (asset: photo.src, url: null, credit: photo.credit, source: photo.sourceUrl),
    ];

/// 첫머리 사진을 조금 밝고 선명한 색으로 보이게 하는 색 행렬(ColorFilter.matrix 용 4x5 = 20칸).
/// 웹의 CSS `brightness(1.08) saturate(1.12)` 와 같은 계산입니다. 채도는 회색(밝기)을 기준으로 벌리고,
/// 그 결과에 밝기를 곱합니다. 회색은 회색 그대로 남아야 하므로 각 줄의 앞 세 칸 합은 [brightness] 입니다.
List<double> heroPhotoMatrix({double brightness = 1.08, double saturation = 1.12}) {
  const lr = 0.2126, lg = 0.7152, lb = 0.0722; // 사람 눈이 느끼는 밝기 비율
  final s = saturation, rest = 1 - s;
  final rows = [
    [lr * rest + s, lg * rest, lb * rest],
    [lr * rest, lg * rest + s, lb * rest],
    [lr * rest, lg * rest, lb * rest + s],
  ];
  return [
    for (final row in rows) ...[for (final v in row) v * brightness, 0, 0],
    0, 0, 0, 1, 0, // 투명도는 그대로
  ];
}

/// 낮 또는 밤의 활동만 이른 순서대로. 원본은 바꾸지 않습니다.
List<TimeActivity> activitiesFor(List<TimeActivity> activities, String period) =>
    activities.where((a) => a.period == period).toList()..sort((a, b) => a.order.compareTo(b.order));

/// 칩으로 고른 권역만 남깁니다. '전체'면 모두.
List<ForeignerSpot> filterByArea(List<ForeignerSpot> spots, String area) =>
    area == '전체' ? spots : spots.where((spot) => spot.area == area).toList();

/// 칩 옆 개수
Map<String, int> countByArea(List<ForeignerSpot> spots) {
  final counts = {for (final area in areaFilters) area: 0};
  counts['전체'] = spots.length;
  for (final spot in spots) {
    if (counts.containsKey(spot.area) && spot.area != '전체') counts[spot.area] = counts[spot.area]! + 1;
  }
  return counts;
}

// ---------- 네 권역 그림 + 명소 사진을 합친 칸 (웹 lib/foreignerSpots.ts 와 같은 계산) ----------
// 웹의 '더 보기(처음 6곳)'는 앱에 없습니다. 앱은 사진을 좌우로 넘기는 한 줄이라 20곳도 길어지지 않아서입니다.

/// 그림의 권역 id → 서버가 쓰는 한글 권역 이름
const Map<String, String> zoneArea = {'jeju': '제주시', 'seogwipo': '서귀포시', 'east': '동부', 'west': '서부'};

/// 그림에서 고른 권역(없으면 null) → 칩 이름. 아무것도 안 골랐으면 '전체'.
String zoneToArea(String? zone) => zoneArea[zone] ?? '전체';

/// 칩 이름 → 그림의 권역 id. '전체'면 null(그림에서 아무 구역도 강조하지 않음).
String? areaToZone(String area) {
  for (final entry in zoneArea.entries) {
    if (entry.value == area) return entry.key;
  }
  return null;
}

/// 권역 그림에 찍을 명소 핀 하나 (웹 MapPin 과 같은 모양)
typedef MapPin = ({String zone, double lat, double lng});

/// 그림에 찍을 핀: 위치를 모르거나(lat · lng 가 null) 권역을 모르는 명소는 뺍니다.
List<MapPin> mapPins(List<ForeignerSpot> spots) => [
      for (final spot in spots)
        if (areaToZone(spot.area) case final zone? when spot.lat != null && spot.lng != null) (zone: zone, lat: spot.lat!, lng: spot.lng!),
    ];

/// 칩 이름별 개수 → 권역 id 별 개수(그림 이름표의 곳 수)
Map<String, int> countsByZone(Map<String, int> counts) => {for (final id in zoneArea.keys) id: counts[zoneToArea(id)] ?? 0};

/// 카드의 소개 글. 한국어 견본은 한국어 한마디, 외국어 화면은 그 언어 소개.
/// 그 언어 소개가 비어 있으면 영어 소개 → 한국어 한마디 순으로 대신합니다.
String spotBlurb(ForeignerSpot spot, String lang) {
  if (lang == 'ko') return spot.tipKo;
  final byLang = switch (lang) { 'zh' => spot.blurbZh, 'ja' => spot.blurbJa, 'zht' => spot.blurbZht, _ => spot.blurbEn };
  if (byLang.isNotEmpty) return byLang;
  return spot.blurbEn.isNotEmpty ? spot.blurbEn : spot.tipKo;
}

/// 엽서 뒷면 소인 글씨: 로마자 이름의 첫 낱말을 대문자로, 10자까지(웹 lib/postcard.ts 와 같은 규칙).
String postmarkText(String roman) {
  final words = roman.trim().split(RegExp(r'\s+'));
  final first = words.isEmpty ? '' : words.first.toUpperCase();
  return first.length > 10 ? first.substring(0, 10) : first;
}

/// 소인 기울기(-12 ~ 12도). 엽서마다 다르되 늘 같은 각도가 나오도록 slug 로 정합니다(웹과 같은 계산).
int postmarkTilt(String slug) {
  var sum = 0;
  for (final code in slug.codeUnits) {
    sum = (sum * 31 + code) % 997;
  }
  return sum % 25 - 12;
}

/// 아이디어 분류 거르기. 'all' 이면 모두.
List<Idea> filterIdeas(List<Idea> ideas, String filter) =>
    filter == 'all' ? ideas : ideas.where((idea) => idea.category == filter).toList();

/// 구글 지도 앱(또는 웹)에서 여는 주소. 키가 필요 없는 공개 주소 형식(api=1)입니다.
/// 화면 언어의 주요 재료. 그 언어가 비어 있으면 영어 → 한국어 순으로 대신합니다(웹 foodIngredients 와 같음).
List<String> foodIngredients(JejuFood food, String lang) {
  for (final key in [lang, 'en', 'ko']) {
    final items = food.ingredients[key];
    if (items != null && items.isNotEmpty) return items;
  }
  return const [];
}

/// 향토 음식 줄 순서: 아침 · 속 편하게 / 한 끼 / 함께 나눠 · 저녁 / 간식 · 선물 (웹 FOOD_WHENS 와 같음)
const foodWhens = ['morning', 'meal', 'share', 'snack'];

/// '빼고 보기'에 두는 표시 (고기 · 해산물 없음은 빼는 조건이 아니라 안내라서 뺌)
const skippableFlags = ['spicy', 'raw', 'pork', 'seafood'];

/// '언제 먹나' 줄로 나누고, 줄 안은 쉬운 단계부터(같은 단계는 원래 순서). 음식이 없는 줄은 뺍니다(웹 foodRows 와 같음).
List<({String when, List<JejuFood> foods})> foodRows(List<JejuFood> foods) => [
      for (final when in foodWhens)
        // 단계(1 · 2 · 3)마다 차례로 모읍니다. List.sort 는 같은 단계의 원래 순서를 지킨다고 약속하지 않아서입니다.
        if ([for (final level in [1, 2, 3]) ...foods.where((f) => f.when == when && f.level == level)] case final row when row.isNotEmpty)
          (when: when, foods: row),
    ];

/// '빼고 보기'로 고른 표시가 하나라도 있으면 흐리게 보일 음식
bool isSkipped(JejuFood food, Set<String> skipped) => food.flags.any(skipped.contains);

/// 한글 이름 옆에 둘 '소리 나는 대로' 이름들. 한국어 견본은 네 언어 모두, 외국어 화면은 그 언어 하나.
List<String> foodSounds(JejuFood food, List<String> shows) =>
    [for (final lang in shows) food.sounds[lang] ?? ''].where((s) => s.isNotEmpty).toList();

Uri googleMapUri(String query) => Uri.https('www.google.com', '/maps/search/', {'api': '1', 'query': query});

/// 구글 번역에서 한국어 문장을 여는 주소. 그 화면의 스피커 버튼으로 소리를 들을 수 있습니다.
Uri googleTranslateUri(String text, {String to = 'en'}) =>
    Uri.https('translate.google.com', '/', {'sl': 'ko', 'tl': to, 'text': text, 'op': 'translate'});

/// 목적지를 기사님께 들려줄 때 읽는 문장.
String placeRequestLine(String placeName) => '기사님, $placeName 가 주세요.';
