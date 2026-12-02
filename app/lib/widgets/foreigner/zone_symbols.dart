import 'package:flutter/material.dart';

import '../../theme.dart';

/// 네 권역 그림에 놓는 권역별 상징물(웹 ZoneSymbol.tsx 와 같은 모양).
///   제주시 돌하르방 · 동부 성산일출봉(해돋이) · 서귀포 폭포(천지연 · 정방) · 서부 산방산(유채꽃)
/// 가운데가 (0, 0)인 약 36×30 크기로 그립니다. 자리 옮기기 · 키우기는 부르는 쪽(ZoneMap)이 canvas 로 합니다.
/// 모양을 바꾸면 웹도 함께 고쳐 주세요.
void paintZoneSymbol(Canvas canvas, String id) {
  Paint fill(Color c) => Paint()..color = c;
  Paint stroke(Color c, [double w = 1]) => Paint()
    ..color = c
    ..style = PaintingStyle.stroke
    ..strokeWidth = w
    ..strokeCap = StrokeCap.round;

  switch (id) {
    case 'jeju': // 돌하르방
      final hat = Rect.fromCenter(center: const Offset(0, -11), width: 20, height: 13);
      canvas.drawOval(hat, fill(MapColors.stoneMid));
      canvas.drawOval(hat, stroke(MapColors.stoneDark));
      final body = RRect.fromRectAndRadius(const Rect.fromLTWH(-8, -8, 16, 23), const Radius.circular(7));
      canvas.drawRRect(body, fill(MapColors.stone));
      canvas.drawRRect(body, stroke(MapColors.stoneDark));
      canvas.drawCircle(const Offset(-3.5, -2), 2, fill(MapColors.eye));
      canvas.drawCircle(const Offset(3.5, -2), 2, fill(MapColors.eye));
      canvas.drawOval(Rect.fromCenter(center: const Offset(0, 3.5), width: 4.4, height: 6), fill(MapColors.stoneMid));
      canvas.drawLine(const Offset(-7, 10), const Offset(-1, 10), stroke(MapColors.stoneDark, 1.4));
      canvas.drawLine(const Offset(1, 8), const Offset(7, 8), stroke(MapColors.stoneDark, 1.4));
    case 'east': // 성산일출봉 + 해 + 물결
      canvas.drawCircle(const Offset(0, -8), 7, fill(MapColors.sun));
      final peak = Path()
        ..moveTo(-17, 11)
        ..lineTo(-11, -3)
        ..quadraticBezierTo(-9, -7, -5, -6)
        ..lineTo(5, -6)
        ..quadraticBezierTo(9, -7, 11, -3)
        ..lineTo(17, 11)
        ..close();
      canvas.drawPath(peak, fill(MapColors.grass));
      canvas.drawPath(peak, stroke(MapColors.grassDark));
      canvas.drawPath(Path()
        ..moveTo(-6, -6)
        ..quadraticBezierTo(0, -2, 6, -6), stroke(MapColors.grassDark));
      final wave = Path()..moveTo(-19, 14);
      for (var x = -19.0, up = true; x < 21; x += 8, up = !up) {
        wave.quadraticBezierTo(x + 4, up ? 11 : 17, x + 8, 14);
      }
      canvas.drawPath(wave, stroke(MapColors.coastGlow, 1.4));
    case 'seogwipo': // 절벽 사이 폭포
      canvas.drawRect(const Rect.fromLTWH(-17, -13, 11, 22), fill(MapColors.forest));
      canvas.drawRect(const Rect.fromLTWH(6, -13, 11, 22), fill(MapColors.forest));
      canvas.drawRect(const Rect.fromLTWH(-6, -13, 12, 22), fill(MapColors.falls));
      final white = stroke(Colors.white, 1.2)..strokeCap = StrokeCap.butt;
      canvas.drawLine(const Offset(-3, -11), const Offset(-3, 7), white);
      canvas.drawLine(const Offset(1, -12), const Offset(1, 7), white);
      canvas.drawLine(const Offset(4, -10), const Offset(4, 7), white);
      canvas.drawOval(Rect.fromCenter(center: const Offset(0, 12), width: 30, height: 8), fill(MapColors.coastGlow));
    case 'west': // 산방산 + 유채꽃
      final bell = Path()
        ..moveTo(-17, 11)
        ..cubicTo(-16, -1, -10, -14, 0, -14)
        ..cubicTo(10, -14, 16, -1, 17, 11)
        ..close();
      canvas.drawPath(bell, fill(MapColors.forest));
      canvas.drawPath(bell, stroke(MapColors.forestDark));
      canvas.drawPath(Path()
        ..moveTo(-6, -10)
        ..quadraticBezierTo(-2, -4, -4, 4), stroke(MapColors.leaf, 1.2));
      const xs = [-14.0, -8.0, -2.0, 4.0, 10.0];
      for (var i = 0; i < xs.length; i++) {
        canvas.drawCircle(Offset(xs[i], i.isOdd ? 14 : 13), 2, fill(MapColors.sun));
      }
  }
}
