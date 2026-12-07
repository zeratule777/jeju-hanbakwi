import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'app_scope.dart';
import 'auth/ai_key_store.dart';
import 'auth/auth_service.dart';
import 'brand.dart';
import 'foreigner/foreigner_content.dart';
import 'screens/home_shell.dart';
import 'theme.dart';
import 'widgets/passport_intro.dart';

/// 앱의 뿌리. api 와 문구(content)를 밖에서 받으므로 테스트에서 가짜를 넣을 수 있습니다.
/// auth · aiKey 를 주지 않으면 로그인 꺼짐 · 메모리 키 저장소로 켭니다(테스트용).
class JejuApp extends StatefulWidget {
  const JejuApp({super.key, required this.api, required this.content, this.auth, this.aiKey, this.firstRun});
  final ApiClient api;
  final ForeignerContent content;
  final AuthService? auth;
  final AiKeyStore? aiKey;

  /// 처음 켠 것이면 '본 적 있음'을 남길 저장소. 주면 여권 표지(PassportIntro)를 한 번 보여 줍니다(main 이 미리 확인).
  final KeyVault? firstRun;

  @override
  State<JejuApp> createState() => _JejuAppState();
}

class _JejuAppState extends State<JejuApp> {
  late final ShellController _shell = ShellController();
  late final AuthService _auth = widget.auth ?? AuthService.disabled();
  late final AiKeyStore _aiKey = widget.aiKey ?? AiKeyStore(MemoryKeyVault());
  late bool _showIntro = widget.firstRun != null;

  void _introDone() {
    setState(() => _showIntro = false);
    // 못 남겨도(저장소 오류) 앱은 그대로 — 다음에 한 번 더 보일 뿐입니다.
    widget.firstRun?.write('1').catchError((_) {});
  }

  @override
  void dispose() {
    _shell.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      api: widget.api,
      shell: _shell,
      content: widget.content,
      auth: _auth,
      aiKey: _aiKey,
      child: MaterialApp(
        title: Brand.name,
        debugShowCheckedModeBanner: false,
        theme: buildTheme(),
        // 첫 실행이면 홈 위에 여권 표지를 덮어 두었다가 넘깁니다(넘어가며 그 뒤의 홈이 보임).
        // 표지를 치워도 홈이 새로 만들어지지 않게 늘 같은 Stack 안에 둡니다.
        home: Stack(children: [
          const HomeShell(),
          if (_showIntro)
            Positioned.fill(child: PassportIntro(word: widget.content.hub['passportWord'] ?? '', onDone: _introDone)),
        ]),
      ),
    );
  }
}
