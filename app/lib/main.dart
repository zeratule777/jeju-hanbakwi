import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'api/api_client.dart';
import 'app.dart';
import 'foreigner/foreigner_content.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 0) 한글 글꼴을 먼저 다 불러온 뒤 화면을 그립니다.
  //    글꼴이 늦게 오면 첫 화면의 칩·버튼 너비가 잘못 계산되어 글자가 잘립니다(웹 실행에서 발생).
  await _loadFonts();

  // 1) 웹에서 만든 외국인 화면 문구 · 데이터를 앱 안에서 읽습니다(서버가 꺼져 있어도 있음).
  final content = await ForeignerContent.load();

  // 2) API 클라이언트. 주소는 env.json 의 API_URL (없으면 에뮬레이터 기본 주소).
  runApp(JejuApp(api: ApiClient(), content: content));
}

Future<void> _loadFonts() async {
  final loader = FontLoader('Pretendard')
    ..addFont(rootBundle.load('assets/fonts/Pretendard-Regular.otf'))
    ..addFont(rootBundle.load('assets/fonts/Pretendard-Bold.otf'));
  await loader.load();
}
