import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'api/api_client.dart';
import 'app.dart';
import 'auth/ai_key_store.dart';
import 'auth/auth_service.dart';
import 'foreigner/foreigner_content.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 0) 한글 글꼴을 먼저 다 불러온 뒤 화면을 그립니다.
  //    글꼴이 늦게 오면 첫 화면의 칩·버튼 너비가 잘못 계산되어 글자가 잘립니다(웹 실행에서 발생).
  await _loadFonts();

  // 1) 웹에서 만든 외국인 화면 문구 · 데이터를 앱 안에서 읽습니다(서버가 꺼져 있어도 있음).
  final content = await ForeignerContent.load();

  // 2) 챗봇의 구글 로그인 준비(env.json 에 Supabase 공개 값이 비어 있으면 건너뜀)와,
  //    이 기기 보안 저장소에 넣어 둔 본인 Gemini 키 꺼내기(없거나 못 읽어도 그대로 진행).
  final auth = await createAuthService();
  final aiKey = AiKeyStore(SecureKeyVault());
  await aiKey.load();

  // 처음 켠 것인지: 켜기 전에 확인해 두어야 홈이 먼저 보였다가 표지가 덮이는 일이 없습니다.
  // 저장소를 못 읽으면 처음이 아닌 것으로 보고 표지 없이 켭니다.
  const introSeen = SecureKeyVault('jeju_hanbakwi_passport_opened');
  bool firstRun;
  try {
    firstRun = await introSeen.read() == null;
  } catch (_) {
    firstRun = false;
  }

  // 3) API 클라이언트. 주소는 env.json 의 API_URL (없으면 에뮬레이터 기본 주소).
  runApp(JejuApp(api: ApiClient(), content: content, auth: auth, aiKey: aiKey, firstRun: firstRun ? introSeen : null));
}

Future<void> _loadFonts() async {
  final loader = FontLoader('Pretendard')
    ..addFont(rootBundle.load('assets/fonts/Pretendard-Regular.otf'))
    ..addFont(rootBundle.load('assets/fonts/Pretendard-Bold.otf'));
  await loader.load();
}
