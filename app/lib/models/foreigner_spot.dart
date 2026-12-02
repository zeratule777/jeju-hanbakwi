/// 외국인 여행자용 명소 한 곳 (docs/api.md 의 GET /foreigner-spots 모양).
class ForeignerSpot {
  final int id;
  final String slug;
  final String ko; // 기사님께 보여 줄 한글 이름
  final String roman; // 소리 나는 대로
  final String en;
  final String zh; // 중국어 간체
  final String ja;
  final String zht; // 중국어 번체
  final String area; // 제주시 · 서귀포시 · 동부 · 서부
  final String kind; // 바다 · 오름·산 · 폭포 …
  final String address;
  final double? lat; // 권역 그림에 핀을 찍을 위치(모르면 null)
  final double? lng;
  final String mapQuery;
  final String blurbEn;
  final String blurbZh;
  final String blurbJa;
  final String blurbZht;
  final String tipKo;
  final bool free;
  final bool indoor;
  final int stayMinutes;
  final bool englishSign;
  final String? imageUrl;
  final String? imageCredit;

  const ForeignerSpot({
    required this.id,
    required this.slug,
    required this.ko,
    required this.roman,
    required this.en,
    required this.zh,
    required this.ja,
    required this.zht,
    required this.area,
    required this.kind,
    required this.address,
    this.lat,
    this.lng,
    required this.mapQuery,
    required this.blurbEn,
    required this.blurbZh,
    required this.blurbJa,
    required this.blurbZht,
    required this.tipKo,
    required this.free,
    required this.indoor,
    required this.stayMinutes,
    required this.englishSign,
    this.imageUrl,
    this.imageCredit,
  });

  /// 번역이 아직 없는 옛 DB 여도 죽지 않도록 빈 값은 빈 문자열로 받습니다.
  factory ForeignerSpot.fromJson(Map<String, dynamic> json) {
    String s(String key) => (json[key] ?? '') as String;
    return ForeignerSpot(
      id: json['id'] as int,
      slug: s('slug'),
      ko: s('ko'),
      roman: s('roman'),
      en: s('en'),
      zh: s('zh'),
      ja: s('ja'),
      zht: s('zht'),
      area: s('area'),
      kind: s('kind'),
      address: s('address'),
      lat: (json['lat'] as num?)?.toDouble(),
      lng: (json['lng'] as num?)?.toDouble(),
      mapQuery: s('map_query'),
      blurbEn: s('blurb_en'),
      blurbZh: s('blurb_zh'),
      blurbJa: s('blurb_ja'),
      blurbZht: s('blurb_zht'),
      tipKo: s('tip_ko'),
      free: (json['free'] ?? false) as bool,
      indoor: (json['indoor'] ?? false) as bool,
      stayMinutes: (json['stay_minutes'] ?? 0) as int,
      englishSign: (json['english_sign'] ?? false) as bool,
      imageUrl: json['image_url'] as String?,
      imageCredit: json['image_credit'] as String?,
    );
  }

  /// 사진은 앱에 함께 넣어 두었습니다(assets/foreigner/spots). 서버의 경로(/foreigner-spots/udo.jpg)에서
  /// 파일 이름만 꺼내 앱 안의 사진을 찾습니다. 그래서 웹이 꺼져 있어도 사진이 나옵니다.
  String? get imageAsset {
    final url = imageUrl;
    if (url == null || url.isEmpty) return null;
    return 'assets/foreigner/spots/${url.split('/').last}';
  }

  /// 언어 코드(en · zh · zht · ja)에 맞는 이름.
  String nameIn(String lang) => switch (lang) {
        'en' => en,
        'zh' => zh,
        'zht' => zht,
        'ja' => ja,
        _ => ko,
      };
}
