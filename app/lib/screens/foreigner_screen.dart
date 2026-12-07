import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/chat_controller.dart';
import '../controllers/foreigner_spots_controller.dart';
import 'privacy_screen.dart';
import '../theme.dart';
import '../widgets/foreigner/backdrop.dart';
import '../widgets/foreigner/chat_helper.dart';
import '../widgets/foreigner/food_gallery.dart';
import '../widgets/foreigner/foreigner_scope.dart';
import '../widgets/foreigner/hero_carousel.dart';
import '../widgets/foreigner/open_link.dart';
import '../widgets/foreigner/popular_picks.dart';
import '../widgets/foreigner/show_card_demo.dart';
import '../widgets/foreigner/time_activities.dart';
import '../widgets/foreigner/zone_spots.dart';
import '../widgets/foreigner/wave_divider.dart';

/// 언어별 여행자 화면 (웹 /foreigner · /en · /zh · /zht · /ja 와 같은 순서).
/// 첫 사진 → (외국어면) 인기 추천 → 직접 체험 → 낮 · 밤 → 권역별 명소(네 권역 그림 + 명소 20) → 향토 음식 → 돌아가기.
/// 오른쪽 아래에는 한국어 도우미 챗봇 버튼(웹과 같음).
/// 언어마다 색 · 무늬 · 첫 사진이 다르고, 문구는 그 언어 하나로 나옵니다.
class ForeignerScreen extends StatefulWidget {
  const ForeignerScreen({super.key, required this.lang, this.autoPlay = true});

  /// ko(한국어 견본) · en · zh · zht · ja
  final String lang;

  /// 첫 사진 자동 넘김. 테스트에서 끕니다.
  final bool autoPlay;

  /// 다른 화면에서 이 한 줄로 엽니다.
  static Future<void> open(BuildContext context, String lang) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => ForeignerScreen(lang: lang)));

  @override
  State<ForeignerScreen> createState() => _ForeignerScreenState();
}

class _ForeignerScreenState extends State<ForeignerScreen> {
  ForeignerSpotsController? _spots;
  ChatController? _chat; // 한국어 도우미 챗봇. 화면이 들고 있어 대화 창을 닫았다 열어도 나눈 말이 남습니다

  // 바로 가기 칩이 그 구역으로 스크롤하려고 구역마다 열쇠를 둡니다.
  final _keys = {for (final id in const ['popular', 'demo', 'time', 'zones', 'foods']) id: GlobalKey()};

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // AppScope 는 initState 에서 못 꺼내므로 처음 한 번만 여기서 만듭니다.
    if (_spots != null) return;
    final scope = AppScope.of(context);
    _spots = ForeignerSpotsController(api: scope.api, sample: scope.content.sampleSpots)..load();
    _chat = ChatController(
      api: scope.api,
      lang: widget.lang,
      auth: scope.auth,
      aiKey: scope.aiKey,
      consentVersion: scope.content.consentVersion,
    );
  }

  @override
  void dispose() {
    _spots?.dispose();
    _chat?.dispose();
    super.dispose();
  }

  void _jump(String id) {
    final target = _keys[id]?.currentContext;
    if (target != null) {
      Scrollable.ensureVisible(target, duration: const Duration(milliseconds: 400), curve: Curves.easeOut);
    }
  }

  /// 다른 언어로 바꾸기: 쌓지 않고 바꿔 끼워, 뒤로 가면 바로 홈으로 갑니다.
  void _switchLang(String lang) {
    if (lang == widget.lang) return;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute<void>(builder: (_) => ForeignerScreen(lang: lang, autoPlay: widget.autoPlay)),
    );
  }

  /// 웹의 backHref 와 같은 동작: 외국어 화면은 홈(언어 고르기), 한국어 견본은 탐색 탭.
  void _goBack(String href) {
    final shell = AppScope.of(context).shell;
    Navigator.of(context).popUntil((route) => route.isFirst);
    shell.goTab(href == '/explore' ? 1 : 0);
  }

  @override
  Widget build(BuildContext context) {
    final content = AppScope.of(context).content;
    final palette = LangPalette.of(widget.lang);
    return Theme(
      data: buildTheme(palette),
      child: ForeignerScope(
        lang: widget.lang,
        content: content,
        palette: palette,
        child: Builder(builder: _page),
      ),
    );
  }

  Widget _page(BuildContext context) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final popular = scope.content.popular(scope.lang);

    // 섹션마다 입국 도장 아이콘(웹 PageSection 과 같은 아이콘 뜻 · 구역마다 다른 잉크). 섹션 사이는 넉넉히 띄워 구분합니다.
    // 앞에 섹션이 있으면(wave) 그 사이에 물결 경계선을 두고, 위아래를 24 씩 띄웁니다(웹과 같은 간격).
    Widget section(String id, IconData icon, String title, String lead, Widget body, {bool wave = true}) => Padding(
          key: _keys[id],
          padding: EdgeInsets.fromLTRB(16, wave ? 24 : 40, 16, 0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (wave) ...[
                WaveDivider(color: scope.palette.primary, animate: widget.autoPlay),
                const SizedBox(height: 24),
              ],
              SectionTitle(title: title, lead: lead, icon: icon, palette: scope.palette, sectionId: id),
              const SizedBox(height: 16),
              body,
            ],
          ),
        );

    return Scaffold(
      appBar: AppBar(
        title: Text(t.t('header.brand'), style: const TextStyle(fontWeight: FontWeight.w800)),
        actions: [
          IconButton(
            tooltip: t.t('header.home'),
            icon: const Icon(Icons.home_outlined),
            onPressed: () => _goBack('/'),
          ),
        ],
      ),
      floatingActionButton: ChatButton(controller: _chat!),
      body: PatternBackdrop(
        pattern: patternFor(scope.lang),
        color: scope.palette.primary,
        child: SingleChildScrollView(
          padding: const EdgeInsets.only(bottom: 96), // 오른쪽 아래 챗봇 버튼에 마지막 버튼이 가리지 않게
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 960),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  HeroCarousel(autoPlay: widget.autoPlay, child: _heroText(context, popular?.short)),
                  if (popular != null) section('popular', Icons.star_rounded, popular.title, popular.lead, PopularPicks(section: popular), wave: false),
                  section('demo', Icons.pan_tool_outlined, t.t('page.demoTitle'), t.t('page.demoLead'), const ShowCardDemo(), wave: popular != null),
                  section('time', Icons.brightness_6_outlined, t.t('page.timeTitle'), t.t('page.timeLead'), const TimeActivities()),
                  // 권역 그림과 명소 20곳을 한 칸으로: 그림에서 권역을 고르면 그 권역의 명소 사진이 바로 아래에 나옵니다.
                  section('zones', Icons.map_outlined, t.t('page.zonesTitle'), t.t('page.zonesLead'), ZoneSpots(controller: _spots!)),
                  section('foods', Icons.restaurant_menu, t.t('foods.title'), t.t('foods.lead'), const FoodGallery()),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 28, 16, 0),
                    child: Center(
                      child: OutlinedButton.icon(
                        onPressed: () => _goBack(t.t('page.backHref')),
                        icon: const Icon(Icons.arrow_back),
                        label: Text(t.t('page.backLabel')),
                      ),
                    ),
                  ),
                  // 개인정보 처리방침은 로그인과 상관없이 언제든 볼 수 있게 맨 아래에 둡니다(웹과 같음).
                  Center(
                    child: TextButton(
                      onPressed: () => PrivacyScreen.open(context, widget.lang),
                      child: Text(t.t('privacy.link'), style: const TextStyle(fontSize: 12)),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// 사진 위 글: 언어 바꾸기 칩 · 작은 제목 · 큰 제목 · 설명 · 바로 가기 칩
  Widget _heroText(BuildContext context, String? popularShort) {
    final scope = ForeignerScope.of(context);
    final t = scope.t;
    final langs = [...scope.content.foreignLangs, 'ko'];
    final jumps = [
      if (popularShort != null) (id: 'popular', label: popularShort),
      (id: 'demo', label: t.t('page.demoTitle')),
      (id: 'time', label: t.t('page.timeShort')),
      (id: 'zones', label: t.t('page.zonesShort')),
      (id: 'foods', label: t.t('foods.short')),
    ];
    const white = TextStyle(color: Colors.white);
    final chipStyle = ButtonStyle(
      visualDensity: VisualDensity.compact,
      foregroundColor: const WidgetStatePropertyAll(Colors.white),
      side: const WidgetStatePropertyAll(BorderSide(color: Colors.white54)),
      padding: const WidgetStatePropertyAll(EdgeInsets.symmetric(horizontal: 12)),
      // 사진 위쪽을 덜 어둡게 해서, 밝은 하늘 위에서도 칩이 보이도록 칩 바탕을 조금 더 어둡게(20% → 35%).
      backgroundColor: const WidgetStatePropertyAll(Color(0x59000000)),
    );

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Semantics(
          label: t.t('page.langSwitchLabel'),
          child: Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (final l in langs)
                l == scope.lang
                    ? FilledButton(onPressed: null, style: chipStyle.copyWith(
                        backgroundColor: WidgetStatePropertyAll(scope.palette.primary),
                        foregroundColor: const WidgetStatePropertyAll(Colors.white),
                      ), child: Text(scope.content.nativeName(l)))
                    : OutlinedButton(onPressed: () => _switchLang(l), style: chipStyle, child: Text(scope.content.nativeName(l))),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Text(t.t('page.kicker'), style: white.copyWith(fontWeight: FontWeight.w700, fontSize: 13)),
        const SizedBox(height: 4),
        Text(t.t('page.title'), style: white.copyWith(fontSize: 26, fontWeight: FontWeight.w800, height: 1.25)),
        const SizedBox(height: 8),
        Text(t.t('page.lead'), style: white.copyWith(fontSize: 14, height: 1.45, color: Colors.white.withValues(alpha: 0.92))),
        const SizedBox(height: 14),
        // 이 줄은 어둡게 덮지 않은 사진 가운데쯤에 놓여, 흐린 흰색(70%)이면 바다 · 모래 위에서 묻힙니다.
        Text(t.t('page.jumpLabel'), style: white.copyWith(fontSize: 12, fontWeight: FontWeight.w600, color: Colors.white.withValues(alpha: 0.92))),
        const SizedBox(height: 4),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: [
            for (final j in jumps) OutlinedButton(onPressed: () => _jump(j.id), style: chipStyle, child: Text(j.label)),
          ],
        ),
      ],
    );
  }
}
