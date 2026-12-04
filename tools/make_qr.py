"""배포 웹으로 가는 QR 코드 그림을 만듭니다. 휴대폰 카메라로 찍으면 첫 화면(안내 언어 고르기)이 열립니다.

쓰는 법 (저장소 맨 위 폴더에서):
    python tools/make_qr.py                                   # 배포 주소로
    python tools/make_qr.py https://<내 웹>.vercel.app

필요한 것: pip install segno
결과: portfolio/qr_web.png
"""
import sys
from pathlib import Path

import segno

URL = sys.argv[1] if len(sys.argv) > 1 else "https://jeju-hanbakwi-bay.vercel.app"
OUT = Path(__file__).resolve().parent.parent / "portfolio" / "qr_web.png"

# 오류 정정 'm' — 인쇄물이 조금 구겨지거나 가려져도 읽히게. 카메라가 잘 읽도록 흰 바탕에 검정.
qr = segno.make(URL, error="m")
qr.save(OUT, scale=12, border=3, dark="black", light="white")
print("만든 파일:", OUT, URL)
