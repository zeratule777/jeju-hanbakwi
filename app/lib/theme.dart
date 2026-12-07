import 'package:flutter/material.dart';

/// 디자인 토큰(docs/design.md). 이 값 몇 개만 바꾸면 브랜드 색이 통째로 바뀝니다.
class AppColors {
  static const primary = Color(0xFFF26B1D); // 감귤 오렌지: 주요 버튼, 선택된 칩
  static const primaryDark = Color(0xFFD4560F); // 눌림
  static const secondary = Color(0xFF0F766E); // 바다 틸: 태그, 링크
  static const ink = Color(0xFF1F2430); // 본문 글자
  static const muted = Color(0xFF6B7280); // 보조 글자
  static const line = Color(0xFFE7E2DA); // 테두리
  static const sand = Color(0xFFFAF7F2); // 페이지 바탕
  static const surface = Color(0xFFFFFFFF); // 카드 바탕
  // 낮 · 밤 하늘의 해 (web --sky-sun): 언어마다 바뀌는 primary 대신 늘 같은 귤빛
  static const skySun = Color(0xFFF5A524);
  // 홈 여권 (web globals.css 의 .passport-* 와 같은 값)
  static const passportCover = Color(0xFF0B2545); // 표지 밤바다 네이비
  static const passportLine = Color(0xFF9CC3E6); // 표지 옅은 글자
  static const passportWave = Color(0xFF1F5A96); // 보안 물결 무늬
  static const passportGold = Color(0xFFE0B050); // 금빛 글자 · 한라산 문장
  static const passportMrz = Color(0xFF0E3566); // 판독 줄 바탕
  static const passportMrzText = Color(0xFFA9C8E8); // 판독 줄 글자
  static const passportPage = Color(0xFFFBF3E4); // 도장 면 · 우표 점선
}

/// '네 권역 그림'(ZoneMap) 전용 그림 색 (web/src/app/globals.css 의 --map-* 와 같은 값).
/// 언어가 바뀌어도 바다 · 땅 · 상징물 색은 그대로이고, 권역 면 · 이름표 · 핀만 언어별 강조색을 씁니다.
class MapColors {
  static const sea = Color(0xFFE6F1FB); // 바다
  static const land = Color(0xFFFBF8F1); // 땅
  static const coast = Color(0xFF185FA5); // 해안선
  static const coastGlow = Color(0xFF378ADD); // 해안선 바깥 옅은 띠 · 폭포 웅덩이 · 물결
  static const peak = Color(0xFF5F5E5A); // 한라산 꼭대기
  static const stone = Color(0xFFB4B2A9); // 돌하르방 몸
  static const stoneMid = Color(0xFF888780); // 돌하르방 모자 · 코
  static const stoneDark = Color(0xFF444441); // 돌하르방 윤곽
  static const eye = Color(0xFF2C2C2A); // 돌하르방 눈
  static const grass = Color(0xFF639922); // 성산일출봉
  static const grassDark = Color(0xFF27500A); // 성산일출봉 윤곽
  static const forest = Color(0xFF3B6D11); // 산방산 · 폭포 절벽
  static const forestDark = Color(0xFF173404); // 산방산 윤곽
  static const leaf = Color(0xFF97C459); // 산방산 결
  static const sun = Color(0xFFEF9F27); // 해 · 유채꽃
  static const falls = Color(0xFF85B7EB); // 폭포 물
}

/// 밤을 고르면 낮 · 밤 일정 칸이 밤 색으로 (web globals.css 의 --night-* 와 같은 값, 언어와 상관없음).
/// 글자는 어두운 바탕 어디서나 대비 4.5:1 이상(test/foreigner_logic_test.dart).
class NightColors {
  static const panel = Color(0xFF121A28); // 일정 칸 전체 바탕
  static const card = Color(0xFF1B2638); // 일정 칸
  static const line = Color(0xFF2B3A55); // 테두리
  static const ink = Color(0xFFF3F5F9); // 이름 · 팁
  static const muted = Color(0xFFB8C2D6); // 시간 · 뜻 · 안내
  static const chip = Color(0xFF173B44); // 권역 칩 바탕
  static const chipInk = Color(0xFF9FE1D6); // 권역 칩 · 지도 링크 글자
}

/// 여행자 화면 구역 머리의 '입국 도장' 잉크와 기울기 (web globals.css 의 --stamp-* · lib/sectionStamps.ts 와 같은 값).
/// 여권을 넘기며 보는 느낌이 나게 구역마다 다른 잉크를 쓰고, 언어가 바뀌어도 그대로입니다(docs/design.md).
class StampInks {
  static const red = Color(0xFFC0412A); // 인기
  static const blue = Color(0xFF1E5A9E); // 보여 주기 카드
  static const green = Color(0xFF3D6B2A); // 낮 · 밤
  static const violet = Color(0xFF6A3F9A); // 네 권역
  static const brown = Color(0xFF8A4F12); // 향토 음식

  /// 구역 id → (잉크, 기울기 도). 표에 없는 구역은 기본 도장.
  static const sections = <String, (Color, double)>{
    'popular': (red, -9),
    'demo': (blue, 6),
    'time': (green, -4),
    'zones': (violet, 8),
    'foods': (brown, -12),
  };

  static (Color, double) forSection(String id) => sections[id] ?? (blue, -6);
}

/// 언어별 여행자 화면의 색 (web/src/app/globals.css 의 [data-theme] 과 같은 값).
/// 버튼 글자가 흰색이라 primary 는 흰 글자와 대비 4.5:1 이상인 색만 씁니다(docs/design.md).
class LangPalette {
  final Color primary;
  final Color primaryDark;
  final Color secondary;
  final Color line;
  final Color sand;
  final Color muted;

  const LangPalette({
    required this.primary,
    required this.primaryDark,
    required this.secondary,
    required this.line,
    required this.sand,
    required this.muted,
  });

  /// 홈 · 한국어 견본 · 탐색: 기본 감귤 오렌지
  static const base = LangPalette(
    primary: AppColors.primary,
    primaryDark: AppColors.primaryDark,
    secondary: AppColors.secondary,
    line: AppColors.line,
    sand: AppColors.sand,
    muted: AppColors.muted,
  );

  // 색 있는 바탕 위에서도 보조 글자 대비 4.5:1 이상이 되게 조금 진한 회색
  static const _mutedOnTint = Color(0xFF5F6673);

  /// 영어: 바다 파랑 · 물결
  static const en = LangPalette(
    primary: Color(0xFF1D6FB8),
    primaryDark: Color(0xFF155A96),
    secondary: Color(0xFF0E7490),
    line: Color(0xFFD3E4EF),
    sand: Color(0xFFEEF6FB),
    muted: _mutedOnTint,
  );

  /// 중국어 간체: 붉은색 · 구름
  static const zh = LangPalette(
    primary: Color(0xFFC8331A),
    primaryDark: Color(0xFFA52814),
    secondary: Color(0xFF9A5B0C),
    line: Color(0xFFF0DCCD),
    sand: Color(0xFFFDF3EC),
    muted: _mutedOnTint,
  );

  /// 중국어 번체: 초록 · 격자
  static const zht = LangPalette(
    primary: Color(0xFF0F7A55),
    primaryDark: Color(0xFF0B5E41),
    secondary: Color(0xFF155E75),
    line: Color(0xFFCFE5D8),
    sand: Color(0xFFEEF7F2),
    muted: _mutedOnTint,
  );

  /// 일본어: 남색 · 청해파 (와시 종이 같은 미색 바탕)
  static const ja = LangPalette(
    primary: Color(0xFF1E3A6E),
    primaryDark: Color(0xFF152B52),
    secondary: Color(0xFF8C2F39),
    line: Color(0xFFE4DDCC),
    sand: Color(0xFFF7F4EC),
    muted: _mutedOnTint,
  );

  /// 홈은 귤 무늬 위라 보조 글자만 조금 진하게
  static const home = LangPalette(
    primary: AppColors.primary,
    primaryDark: AppColors.primaryDark,
    secondary: AppColors.secondary,
    line: AppColors.line,
    sand: AppColors.sand,
    muted: _mutedOnTint,
  );

  static LangPalette of(String lang) => switch (lang) {
        'en' => en,
        'zh' => zh,
        'zht' => zht,
        'ja' => ja,
        _ => base,
      };
}

class AppRadius {
  static const double card = 16;
  static const double pill = 999;
}

/// [palette] 를 주면 언어별 화면의 색으로 바꾼 테마를 만듭니다(홈 · 탐색은 기본 색).
ThemeData buildTheme([LangPalette palette = LangPalette.base]) {
  final scheme = ColorScheme.fromSeed(
    seedColor: palette.primary,
    brightness: Brightness.light,
  ).copyWith(
    primary: palette.primary,
    secondary: palette.secondary,
    surface: AppColors.surface,
    onSurface: AppColors.ink,
    outline: palette.line,
  );
  const pill = StadiumBorder();
  return ThemeData(
    useMaterial3: true,
    colorScheme: scheme,
    scaffoldBackgroundColor: palette.sand,
    // 글꼴은 앱에 함께 넣은 Pretendard 를 씁니다. (pubspec.yaml 의 fonts)
    fontFamily: 'Pretendard',
    // textTheme 은 따로 주지 않습니다. (기본 글자색은 위 colorScheme 의 onSurface 에서 옵니다)
    // Typography.xxx 를 넣으면 그 안의 Roboto 글꼴이 fontFamily 를 덮어써 한글 너비가 틀어집니다.
    appBarTheme: AppBarTheme(
      backgroundColor: palette.sand,
      foregroundColor: AppColors.ink,
      elevation: 0,
      scrolledUnderElevation: 0,
    ),
    cardTheme: CardThemeData(
      color: AppColors.surface,
      elevation: 0,
      margin: EdgeInsets.zero,
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppRadius.card),
        side: BorderSide(color: palette.line),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        backgroundColor: WidgetStateProperty.resolveWith(
          (s) => s.contains(WidgetState.pressed) ? palette.primaryDark : palette.primary,
        ),
        foregroundColor: const WidgetStatePropertyAll(Colors.white),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 14)),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: ButtonStyle(
        shape: const WidgetStatePropertyAll(pill),
        side: WidgetStatePropertyAll(BorderSide(color: palette.line)),
        foregroundColor: const WidgetStatePropertyAll(AppColors.ink),
        padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 20, vertical: 14)),
      ),
    ),
    chipTheme: ChipThemeData(
      shape: StadiumBorder(side: BorderSide(color: palette.line)),
      backgroundColor: AppColors.surface,
      selectedColor: palette.primary,
      // 칩 글자 스타일에는 글꼴과 크기를 꼭 함께 적습니다.
      // 색만 적으면 칩이 기본 글꼴로 너비를 재서, 웹 실행에서 한글이 잘려 보입니다.
      labelStyle: const TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: AppColors.ink),
      secondaryLabelStyle: const TextStyle(fontFamily: 'Pretendard', fontSize: 14, color: Colors.white),
      checkmarkColor: Colors.white,
      showCheckmark: false,
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: AppColors.surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: BorderSide(color: palette.line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: BorderSide(color: palette.line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        borderSide: BorderSide(color: palette.primary, width: 2),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: AppColors.surface,
      indicatorColor: palette.primary.withValues(alpha: 0.15),
    ),
  );
}
