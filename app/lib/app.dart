import 'package:flutter/material.dart';

import 'api/api_client.dart';
import 'app_scope.dart';
import 'auth/ai_key_store.dart';
import 'auth/auth_service.dart';
import 'brand.dart';
import 'foreigner/foreigner_content.dart';
import 'screens/home_shell.dart';
import 'theme.dart';

/// 앱의 뿌리. api 와 문구(content)를 밖에서 받으므로 테스트에서 가짜를 넣을 수 있습니다.
/// auth · aiKey 를 주지 않으면 로그인 꺼짐 · 메모리 키 저장소로 켭니다(테스트용).
class JejuApp extends StatefulWidget {
  const JejuApp({super.key, required this.api, required this.content, this.auth, this.aiKey});
  final ApiClient api;
  final ForeignerContent content;
  final AuthService? auth;
  final AiKeyStore? aiKey;

  @override
  State<JejuApp> createState() => _JejuAppState();
}

class _JejuAppState extends State<JejuApp> {
  late final ShellController _shell = ShellController();
  late final AuthService _auth = widget.auth ?? AuthService.disabled();
  late final AiKeyStore _aiKey = widget.aiKey ?? AiKeyStore(MemoryKeyVault());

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
        home: const HomeShell(),
      ),
    );
  }
}
