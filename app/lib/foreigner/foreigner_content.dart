// 외국인 여행자 화면의 문구 · 데이터. assets/foreigner/foreigner.json 을 읽어 씁니다.
// 이 JSON 은 웹의 원본(web/src/lib)에서 만든 것이라 직접 고치지 않습니다(web/src/lib/appData.ts 참고).
// 명소 20곳은 서버(/foreigner-spots)에서 받고, 여기 sampleSpots 는 서버가 꺼졌을 때만 씁니다.
import 'dart:convert';

import 'package:flutter/services.dart';

import '../models/foreigner_spot.dart';
import 'jeju_map.dart';

const String foreignerJsonPath = 'assets/foreigner/foreigner.json';

/// 네 언어(en · zh · ja · zht)로 된 이름 묶음. 한국어 견본(ko) 화면은 넷을 모두 보여 줍니다.
typedef Names = Map<String, String>;

Names _names(Map<String, dynamic> json) => {
      for (final lang in const ['en', 'zh', 'zht', 'ja'])
        if (json[lang] is String) lang: json[lang] as String,
    };

/// 기사님께 보여 줄 목적지 · 상황별 한마디 한 개.
class ShowItem {
  final String ko;
  final String roman;
  final Names names;
  final String? mapQuery; // 한마디에는 지도가 없습니다

  const ShowItem({required this.ko, required this.roman, required this.names, this.mapQuery});

  factory ShowItem.fromJson(Map<String, dynamic> json) => ShowItem(
        ko: json['ko'] as String,
        roman: json['roman'] as String,
        names: _names(json),
        mapQuery: json['mapQuery'] as String?,
      );
}

/// 낮 · 밤 시간대별 즐길 거리.
class TimeActivity {
  final String id;
  final String period; // day · night
  final int order;
  final String ko;
  final Names names;
  final String zone; // 한글 권역 이름
  final String mapQuery;

  const TimeActivity({
    required this.id,
    required this.period,
    required this.order,
    required this.ko,
    required this.names,
    required this.zone,
    required this.mapQuery,
  });

  factory TimeActivity.fromJson(Map<String, dynamic> json) => TimeActivity(
        id: json['id'] as String,
        period: json['period'] as String,
        order: json['order'] as int,
        ko: json['ko'] as String,
        names: _names(json),
        zone: json['zone'] as String,
        mapQuery: json['mapQuery'] as String,
      );
}

class ZoneSpot {
  final String ko;
  final Names names;
  final String kind; // 한글 분류 (바다 · 오름 …)
  final String mapQuery;

  const ZoneSpot({required this.ko, required this.names, required this.kind, required this.mapQuery});

  factory ZoneSpot.fromJson(Map<String, dynamic> json) =>
      ZoneSpot(ko: json['ko'] as String, names: _names(json), kind: json['kind'] as String, mapQuery: json['mapQuery'] as String);
}

/// 제주 네 권역 (jeju · seogwipo · east · west).
class Zone {
  final String id;
  final String name; // 한글 이름
  final Names names; // "Jeju City · North" 처럼 방향이 붙은 이름
  final List<ZoneSpot> spots;

  const Zone({required this.id, required this.name, required this.names, required this.spots});

  factory Zone.fromJson(Map<String, dynamic> json) => Zone(
        id: json['id'] as String,
        name: json['name'] as String,
        names: _names(json),
        spots: [for (final s in json['spots'] as List) ZoneSpot.fromJson(s as Map<String, dynamic>)],
      );
}

/// 첫머리 큰 사진.
class HeroSlide {
  final String src; // 앱 안 사진 경로
  final String ko;
  final Names names;
  final String credit; // 저작자 · 라이선스 (라이선스 조건이라 꼭 보여 줍니다)

  const HeroSlide({required this.src, required this.ko, required this.names, required this.credit});

  factory HeroSlide.fromJson(Map<String, dynamic> json) =>
      HeroSlide(src: json['src'] as String, ko: json['ko'] as String, names: _names(json), credit: json['credit'] as String);
}

/// '이 나라 여행자에게 인기' 추천 한 곳.
class PopularPick {
  final String id;
  final String kind; // place · food · experience
  final String ko; // 기사님께 보여 줄 한글 이름
  final String local; // 그 언어 이름
  final String mapQuery;
  final String reason;
  final String? photo; // 앱 안 사진 경로 (명소면 명소 사진, 체험 · 음식은 따로 붙인 사진)
  final String? credit; // 사진 저작자 · 라이선스 ("Jeong seolah · CC0")

  const PopularPick({
    required this.id,
    required this.kind,
    required this.ko,
    required this.local,
    required this.mapQuery,
    required this.reason,
    this.photo,
    this.credit,
  });

  factory PopularPick.fromJson(Map<String, dynamic> json) => PopularPick(
        id: json['id'] as String,
        kind: json['kind'] as String,
        ko: json['ko'] as String,
        local: json['local'] as String,
        mapQuery: json['mapQuery'] as String,
        reason: json['reason'] as String,
        photo: json['photo'] as String?,
        credit: json['credit'] as String?,
      );
}

class PopularSection {
  final String title;
  final String short;
  final String lead;
  final String source;
  final Map<String, String> kinds;
  final List<PopularPick> picks;

  const PopularSection({
    required this.title,
    required this.short,
    required this.lead,
    required this.source,
    required this.kinds,
    required this.picks,
  });

  factory PopularSection.fromJson(Map<String, dynamic> json) => PopularSection(
        title: json['title'] as String,
        short: json['short'] as String,
        lead: json['lead'] as String,
        source: json['source'] as String,
        kinds: (json['kinds'] as Map).cast<String, String>(),
        picks: [for (final p in json['picks'] as List) PopularPick.fromJson(p as Map<String, dynamic>)],
      );
}

/// 제주 향토 음식의 사진과 출처. CC BY · CC BY-SA 는 저작자 표시가 의무라 카드에 늘 보여 줍니다.
class FoodPhoto {
  final String src; // 앱 안 사진 경로
  final String author;
  final String license;
  final String sourceUrl;

  const FoodPhoto({required this.src, required this.author, required this.license, required this.sourceUrl});

  factory FoodPhoto.fromJson(Map<String, dynamic> json) => FoodPhoto(
        src: json['src'] as String,
        author: json['author'] as String,
        license: json['license'] as String,
        sourceUrl: json['sourceUrl'] as String,
      );

  /// 사진 아래 한 줄. 예: "공석배 · CC BY 4.0"
  String get credit => '$author · $license';
}

/// 제주 향토 음식 한 가지. 이름은 뜻을 옮기지 않고 언어마다 '소리 나는 대로' 적었습니다(몸국 → Momguk, body soup 아님).
/// 무엇으로 만든 음식인지는 사진을 누르면 나오는 주요 재료로 알려 줍니다.
class JejuFood {
  final String id;
  final String ko; // 식당에서 보여 줄 한글 이름
  final String kind; // 한글 갈래 (국 · 국수 · 고기 …) — 화면 언어 이름은 문구 foods.kinds
  final String when; // 언제 먹나: morning · meal · share · snack (화면의 줄)
  final int level; // 도전 단계 1 처음이라면 · 2 익숙해지면 · 3 모험
  final List<String> flags; // 먹기 전에 알아 둘 표시: spicy · raw · pork · seafood · noMeat
  final Names sounds; // en · zh · zht · ja 로 소리 나는 대로
  final Map<String, List<String>> ingredients; // ko · en · zh · zht · ja
  final FoodPhoto photo;
  final List<FoodPhoto> gallery; // 대표 사진 다음으로 넘겨 볼 사진(사진을 더 찾지 못한 음식은 빈 목록)

  const JejuFood({
    required this.id,
    required this.ko,
    required this.kind,
    required this.when,
    required this.level,
    required this.flags,
    required this.sounds,
    required this.ingredients,
    required this.photo,
    this.gallery = const [],
  });

  factory JejuFood.fromJson(Map<String, dynamic> json) => JejuFood(
        id: json['id'] as String,
        ko: json['ko'] as String,
        kind: json['kind'] as String,
        when: json['when'] as String,
        level: json['level'] as int,
        flags: (json['flags'] as List).cast<String>(),
        sounds: _names(json['sounds'] as Map<String, dynamic>),
        ingredients: {
          for (final entry in (json['ingredients'] as Map<String, dynamic>).entries) entry.key: (entry.value as List).cast<String>(),
        },
        photo: FoodPhoto.fromJson(json['photo'] as Map<String, dynamic>),
        gallery: [for (final item in json['gallery'] as List<dynamic>? ?? const []) FoodPhoto.fromJson(item as Map<String, dynamic>)],
      );
}

/// 홈의 불편 · 아이디어 (한국어).
class Pain {
  final String category; // language · geography
  final String title;
  final String situation;

  const Pain({required this.category, required this.title, required this.situation});

  factory Pain.fromJson(Map<String, dynamic> json) =>
      Pain(category: json['category'] as String, title: json['title'] as String, situation: json['situation'] as String);
}

class Idea {
  final String id;
  final String category;
  final String icon;
  final String title;
  final String problem;
  final String solution;
  final List<String> how;

  const Idea({
    required this.id,
    required this.category,
    required this.icon,
    required this.title,
    required this.problem,
    required this.solution,
    required this.how,
  });

  factory Idea.fromJson(Map<String, dynamic> json) => Idea(
        id: json['id'] as String,
        category: json['category'] as String,
        icon: json['icon'] as String,
        title: json['title'] as String,
        problem: json['problem'] as String,
        solution: json['solution'] as String,
        how: (json['how'] as List).cast<String>(),
      );
}

/// 화면 문구 묶음. 'page.title' 처럼 점으로 이어 찾습니다.
class Messages {
  const Messages(this._json);
  final Map<String, dynamic> _json;

  dynamic _at(String path) {
    dynamic node = _json;
    for (final key in path.split('.')) {
      node = (node as Map)[key];
    }
    return node;
  }

  /// 글 하나. 없는 경로면 테스트에서 바로 드러나도록 오류를 냅니다.
  String t(String path) => _at(path) as String;

  /// 글 목록(예: 'chat.examples' → 보기 질문 셋)
  List<String> list(String path) => (_at(path) as List).cast<String>();

  /// 글 묶음(예: 'spots.areas' → {'전체': 'All', …})
  Map<String, String> map(String path) => (_at(path) as Map).cast<String, String>();

  /// 시간대 활동 한 개의 글(slot · hours · tip)
  Map<String, String> activity(String id) => map('time.items.$id');

  /// 개인정보 처리방침의 절(제목 · 항목들) — 원본은 웹 i18n 의 privacy.sections
  List<({String title, List<String> items})> privacySections() => [
        for (final item in _at('privacy.sections') as List)
          (title: (item as Map)['title'] as String, items: (item['items'] as List).cast<String>()),
      ];

  /// 동의 창의 표(항목 · 목적 · 보유 기간 · 맡기는 곳 · 거부할 권리)
  List<({String label, String value})> consentRows() => [
        for (final item in _at('privacy.consent.rows') as List)
          (label: (item as Map)['label'] as String, value: item['value'] as String),
      ];

  /// 구글 번역 링크 목록 [{label, to}]
  List<({String label, String to})> translateLinks() => [
        for (final item in _at('speak.translate') as List)
          (label: (item as Map)['label'] as String, to: item['to'] as String),
      ];
}

/// 홈 카드 한 장(언어 고르기).
class LangCard {
  final String greeting;
  final String who;
  final String cta;
  final String photo;
  final String stamp; // 입국 도장 안 인사(Welcome! · 欢迎！ …)

  const LangCard({required this.greeting, required this.who, required this.cta, required this.photo, required this.stamp});

  factory LangCard.fromJson(Map<String, dynamic> json) => LangCard(
        greeting: json['greeting'] as String,
        who: json['who'] as String,
        cta: json['cta'] as String,
        photo: json['photo'] as String,
        stamp: json['stamp'] as String,
      );
}

class ForeignerContent {
  ForeignerContent(this._json);
  final Map<String, dynamic> _json;

  /// 앱에 넣어 둔 JSON 을 읽습니다. [bundle] 은 테스트에서 바꿔 넣을 때 씁니다.
  static Future<ForeignerContent> load([AssetBundle? bundle]) async {
    final text = await (bundle ?? rootBundle).loadString(foreignerJsonPath);
    return ForeignerContent(jsonDecode(text) as Map<String, dynamic>);
  }

  List<Map<String, dynamic>> _list(String key) => (_json[key] as List).cast<Map<String, dynamic>>();
  Map<String, dynamic> get _home => _json['home'] as Map<String, dynamic>;

  /// 언어 고르기에 보이는 넷: en · zh · zht · ja
  List<String> get foreignLangs => (_json['foreignLangs'] as List).cast<String>();

  /// 그 언어로 쓴 언어 이름 (English · 简体中文 …)
  String nativeName(String lang) => ((_json['langs'] as Map)[lang] as Map)['native'] as String;

  /// 한글 옆에 함께 보여 줄 뜻(번역) 언어들. 한국어 견본은 넷 다, 외국어 화면은 자기 언어 하나.
  List<String> shows(String lang) => (((_json['langs'] as Map)[lang] as Map)['shows'] as List).cast<String>();

  /// 첫 사진 (화면마다 첫인상을 다르게)
  String heroFirst(String lang) => ((_json['langs'] as Map)[lang] as Map)['heroFirst'] as String;

  /// 개인정보 동의서 버전(웹 lib/consent.ts · 서버 services/consent.py 와 같은 값). POST /me/consent 로 보냅니다.
  String get consentVersion => _json['consentVersion'] as String;

  Messages messages(String lang) => Messages((_json['messages'] as Map)[lang] as Map<String, dynamic>);

  List<ShowItem> get showPlaces => [for (final j in _list('showPlaces')) ShowItem.fromJson(j)];
  List<ShowItem> get showPhrases => [for (final j in _list('showPhrases')) ShowItem.fromJson(j)];
  ShowItem get driverLine => ShowItem.fromJson(_json['driverLine'] as Map<String, dynamic>);
  List<TimeActivity> get timeActivities => [for (final j in _list('timeActivities')) TimeActivity.fromJson(j)];
  List<Zone> get zones => [for (final j in _list('zones')) Zone.fromJson(j)];
  List<HeroSlide> get heroSlides => [for (final j in _list('heroSlides')) HeroSlide.fromJson(j)];
  List<JejuFood> get foods => [for (final j in _list('foods')) JejuFood.fromJson(j)];
  /// 네 권역 그림의 모양 (웹 jejuMap.ts 가 내보낸 숫자). 그릴 때마다 읽지 않도록 한 번만 만듭니다.
  late final JejuMap zoneMap = JejuMap.fromJson(_json['zoneMap'] as Map<String, dynamic>);
  List<ForeignerSpot> get sampleSpots => [for (final j in _list('sampleSpots')) ForeignerSpot.fromJson(j)];

  /// 외국어 화면에만 있습니다. 한국어 견본이면 null.
  PopularSection? popular(String lang) {
    final json = (_json['popular'] as Map)[lang];
    return json == null ? null : PopularSection.fromJson(json as Map<String, dynamic>);
  }

  // ---- 홈 (한국어) ----

  /// 홈 위쪽 문구: kicker · title · lead · statNote · koreanSample · painsLead
  /// (여권 판독 줄 mrz 는 글 두 줄 목록이라 hubMrz 로 따로 읽습니다)
  Map<String, String> get hub => {
        for (final e in (_home['hub'] as Map).entries)
          if (e.value is String) e.key as String: e.value as String,
      };

  /// 여권 표지 맨 아래 기계 판독 줄 두 줄(꾸밈)
  List<String> get hubMrz => ((_home['hub'] as Map)['mrz'] as List).cast<String>();

  /// 아이디어 화면 문구: painsTitle · ideasTitle · ideasLead · ideasEmpty · nextTitle …
  Map<String, String> get foreignerText => (_home['foreigner'] as Map).cast<String, String>();

  Map<String, String> get categoryLabel => (_home['categoryLabel'] as Map).cast<String, String>();
  LangCard langCard(String lang) => LangCard.fromJson((_home['langCards'] as Map)[lang] as Map<String, dynamic>);
  List<Pain> get pains => [for (final j in (_home['pains'] as List)) Pain.fromJson(j as Map<String, dynamic>)];
  List<Idea> get ideas => [for (final j in (_home['ideas'] as List)) Idea.fromJson(j as Map<String, dynamic>)];
  List<({String step, String title, String body})> get nextSteps => [
        for (final j in (_home['nextSteps'] as List))
          (step: (j as Map)['step'] as String, title: j['title'] as String, body: j['body'] as String),
      ];
}
