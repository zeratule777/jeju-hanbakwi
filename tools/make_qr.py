"""배포 웹으로 가는 QR 코드 그림을 만듭니다. 휴대폰 카메라로 찍으면 첫 화면(안내 언어 고르기)이 열립니다.

쓰는 법 (저장소 맨 위 폴더에서):
    python tools/make_qr.py                                   # 배포 주소로
    python tools/make_qr.py https://<내 웹>.vercel.app

필요한 것: pip install segno pillow  (글꼴은 Windows 의 맑은 고딕)
결과: portfolio/qr_web.png — QR 아래에 서비스 이름과 주소를 작게 적음
"""
import io
import sys
from pathlib import Path

import segno
from PIL import Image, ImageDraw, ImageFont

URL = sys.argv[1] if len(sys.argv) > 1 else "https://jeju-hanbakwi-bay.vercel.app"
NAME = "몬딱 제주 · 외국인 여행자 안내"
OUT = Path(__file__).resolve().parent.parent / "portfolio" / "qr_web.png"
FONT = "C:/Windows/Fonts/malgun.ttf"

# 오류 정정 'm' — 인쇄물이 조금 구겨지거나 가려져도 읽히게. 카메라가 잘 읽도록 흰 바탕에 검정.
qr = segno.make(URL, error="m")
buf = io.BytesIO()
qr.save(buf, kind="png", scale=12, border=3, dark="black", light="white")
code = Image.open(buf).convert("RGB")

# 찍기 전에 무엇으로 가는지 사람이 읽을 수 있게 이름 · 주소를 QR 아래에 둔다.
# QR 둘레의 흰 여백(border)은 카메라가 읽는 데 필요하므로 글자는 그 아래에만 쓴다.
name_font = ImageFont.truetype(FONT, 26)
url_font = ImageFont.truetype(FONT, 20)
pad = 24
# 이름이 QR 보다 넓으면 양옆에 여백을 더해 글자가 가장자리에 붙지 않게 한다.
w = max(code.width, int(name_font.getlength(NAME)) + pad * 2)
img = Image.new("RGB", (w, code.height + 26 + 20 + pad * 2), "white")
img.paste(code, ((w - code.width) // 2, 0))
draw = ImageDraw.Draw(img)
y = code.height - 8
draw.text((w // 2, y), NAME, font=name_font, fill="black", anchor="mt")
draw.text((w // 2, y + 26 + 12), URL.removeprefix("https://"), font=url_font, fill="#555555", anchor="mt")
img.save(OUT)
print("만든 파일:", OUT, URL)
