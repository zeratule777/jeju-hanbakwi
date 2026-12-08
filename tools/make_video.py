"""소개 영상 만들기 — 배포된 웹의 외국인 여행자 화면을 실제 브라우저로 조작하며 녹화하고, 무료 음성 합성(edge-tts)으로 해설과 자막을 붙입니다.
강사 교본(teacher/main 의 tools/make_video.py)의 방식을 내 주제 화면에 맞게 고쳤습니다.

쓰는 법 (저장소 맨 위 폴더에서):
    python tools/make_video.py                      # 배포 주소로
    python tools/make_video.py http://localhost:3000
    $env:VIDEO_PROFILE = "<크롬 프로필 폴더>"; python tools/make_video.py   # 관리자 장면까지

관리자 장면은 진짜 구글 로그인이 필요해, 사람이 먼저 크롬을 --user-data-dir=<그 폴더> 로 열어 관리자 계정으로 로그인하고 창을 닫아 둡니다.
VIDEO_PROFILE 이 있으면 그 프로필로 녹화하고(화면의 이메일은 가림), 없으면 관리자 장면을 빼고 만듭니다. AI 수정안은 [버리기]만 눌러 저장하지 않습니다.

필요한 것: pip install playwright edge-tts pillow, playwright install chromium, ffmpeg(PATH · C:/ffmpeg/bin · winget 설치 폴더)
결과: tmp_video/jeju_intro.mp4  (작업 파일은 tmp_video/work/ — git 에 올리지 않습니다)
"""
import asyncio
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

import edge_tts
from playwright.sync_api import sync_playwright

WEB = (sys.argv[1] if len(sys.argv) > 1 else "https://jeju-hanbakwi-bay.vercel.app").rstrip("/")
ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "tmp_video" / "work"
OUT = ROOT / "tmp_video" / "jeju_intro.mp4"
VOICE = "ko-KR-SunHiNeural"
W, H = 1280, 720


def tool(name):
    """ffmpeg 찾기: PATH → C:/ffmpeg/bin → winget 이 설치한 폴더(PATH 를 새로 읽기 전에도 찾도록)."""
    found = shutil.which(name)
    if found:
        return found
    if Path(f"C:/ffmpeg/bin/{name}.exe").exists():
        return f"C:/ffmpeg/bin/{name}.exe"
    winget = Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft/WinGet/Packages"
    hits = sorted(winget.glob(f"Gyan.FFmpeg*/*/bin/{name}.exe"))
    return str(hits[-1]) if hits else name


FFMPEG, FFPROBE = tool("ffmpeg"), tool("ffprobe")

# 장면: (이름, 해설). 화면 조작은 아래 record() 에서 이름으로 고릅니다.
SCENES = [
    ("home", "몬딱 제주는 한글도 길도 모르는 외국인 여행자를 위한 제주 안내입니다. 여권 모양 첫 화면에서 입국 도장을 눌러 안내 언어를 고릅니다."),
    ("hero", "영어를 고르면 화면 문구가 모두 영어로 바뀝니다. 장소와 음식의 한글 이름은 그대로 두어, 간판이나 메뉴판과 맞춰 볼 수 있습니다."),
    ("popular", "맨 위에는 이 나라 여행자에게 인기 있는 명소를 먼저 보여 줍니다."),
    ("demo", "보여 주기 카드는 택시 기사님에게 휴대폰을 내밀기만 하면 되도록, 목적지를 큰 한글로 띄우고 지도도 함께 보여 줍니다."),
    ("time", "낮과 밤 가운데 하나를 고르면 시간대별 즐길 거리가 나오고, 활동을 누르면 지도가 그곳으로 움직입니다."),
    ("zones", "한라산을 가운데 두고 제주를 네 권역으로 나눠 명소 스무 곳을 보여 줍니다. 권역을 고르면 입국 도장이 찍히고, 명소 사진을 누르면 엽서처럼 뒤집혀 소개가 보입니다."),
    ("foods", "향토 음식 열네 가지는 언제 먹으면 좋은지에 따라 나누고, 맵거나 날것인 음식은 빼고 볼 수 있습니다."),
    ("photos", "음식 사진을 누르면 여러 장을 넘겨 보고, 사진마다 출처와 라이선스를 밝힙니다."),
    ("chat", "모르는 한국어는 도우미 챗봇 몬딱 물어봅서에게 묻습니다. 로그인과 동의를 거치면 하루 서른 번 무료이고, 자정에 다시 채워집니다."),
    ("ja", "일본어를 고르면 같은 화면이 일본어로 나옵니다. 중국어 간체와 번체도 같고, 문구는 웹에 한 번만 쓰며 안드로이드 앱도 같은 원본과 같은 서버를 씁니다."),
    ("privacy", "개인정보 처리방침은 로그인 없이 언제든 볼 수 있습니다."),
    # 아래는 관리자 장면 (VIDEO_PROFILE 이 있을 때만)
    ("explore", "탐색 목록은 서버가 스무 곳씩 나눠 주고 더 보기로 이어 받습니다. 상단 메뉴 끝에는 관리자 칸이 있습니다."),
    ("admin", "관리자는 여행지를 추가하고 고치고 숨깁니다. 지우지 않아 되돌릴 수 있고, 권한은 서버가 확인합니다."),
    ("ai_ask", "AI 도우미에게 하고 싶은 일을 글로 쓰면, 서버가 Gemini 에게 수정안을 받아 옵니다."),
    ("ai_cards", "서버가 규칙으로 거른 안을 관리자가 카드마다 적용하거나 버립니다. AI 는 저장도, 사진 수정도 못 합니다."),
    ("users", "사용자를 이메일로 찾아 이용을 정지하면 챗봇만 막힙니다. 코드는 깃허브에 공개되어 있습니다."),
]
PROFILE = os.environ.get("VIDEO_PROFILE", "")
ADMIN = {"explore", "admin", "ai_ask", "ai_cards", "users"}
if not PROFILE:
    SCENES = [x for x in SCENES if x[0] not in ADMIN]
    SCENES[-1] = ("privacy", SCENES[-1][1] + " 코드는 깃허브에 공개되어 있습니다.")

# 관리자 화면의 이메일을 녹화 전에 가립니다(글자가 바뀔 때마다 다시).
MASK_JS = r"""
(() => {
  const re = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g;
  const fix = (root) => {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { if (re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, '●●●●●@●●●●.com'); re.lastIndex = 0; }
  };
  const start = () => { fix(document.body); new MutationObserver(() => fix(document.body)).observe(document.body, {subtree: true, childList: true, characterData: true}); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
"""

CAPTION_JS = """
(() => {
  const show = () => {
    let text = ''; try { text = sessionStorage.getItem('cap') || ''; } catch (e) { return; }
    let el = document.getElementById('__cap');
    if (!el) {
      el = document.createElement('div');
      el.id = '__cap';
      el.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483647;' +
        'max-width:1100px;padding:10px 20px;border-radius:12px;background:rgba(20,20,20,.82);color:#fff;' +
        'font:500 20px/1.45 "Malgun Gothic",sans-serif;text-align:center;pointer-events:none;word-break:keep-all';
      (document.body || document.documentElement).appendChild(el);
    }
    el.textContent = text;
    el.style.display = text ? 'block' : 'none';
  };
  window.__showCap = show;
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
"""

# 나타나기 효과(스크롤해야 보이는 카드 · 사진)를 깨우려고 끝까지 한 번 내린 뒤 맨 위로 돌아갑니다.
WAKE_JS = """async () => {
  for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 50)); }
  scrollTo(0, 0);
}"""


async def speak():
    """장면마다 해설 음성(mp3)을 만들고 길이(초)를 돌려줍니다."""
    lengths = {}
    for name, text in SCENES:
        path = WORK / f"{name}.mp3"
        await edge_tts.Communicate(text, VOICE, rate="+4%").save(str(path))
        out = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                             capture_output=True, text=True, check=True).stdout
        lengths[name] = float(out.strip())
    return lengths


def record(lengths):
    marks = []  # (이름, 영상 시작부터의 초)
    with sync_playwright() as p:
        size = {"width": W, "height": H}
        if PROFILE:
            # 사람이 로그인해 둔 크롬 프로필 그대로(로그인 상태가 들어 있음)
            browser = None
            ctx = p.chromium.launch_persistent_context(PROFILE, channel="chrome", headless=True, viewport=size, locale="ko-KR",
                                                       record_video_dir=str(WORK), record_video_size=size)
            ctx.add_init_script(MASK_JS)
        else:
            browser = p.chromium.launch()
            ctx = browser.new_context(viewport=size, record_video_dir=str(WORK), record_video_size=size)
        ctx.add_init_script(CAPTION_JS)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        t0 = time.time()

        def caption(text):
            page.evaluate("t => { try { sessionStorage.setItem('cap', t); window.__showCap && window.__showCap(); } catch (e) {} }", text)

        def begin(name):
            """해설을 시작할 때 부릅니다. 자막을 띄우고 시작 시각을 적습니다."""
            caption(dict(SCENES)[name])
            marks.append((name, time.time() - t0))
            return time.time() + lengths[name] + 0.7

        def hold(until):
            page.wait_for_timeout(max(0, int((until - time.time()) * 1000)))

        def scroll(total, steps=24, pause=90):
            for _ in range(steps):
                page.mouse.wheel(0, total / steps)
                page.wait_for_timeout(pause)

        def go(path, settle):
            caption("")
            page.goto(WEB + path)
            page.wait_for_timeout(settle)
            page.evaluate(WAKE_JS)
            page.wait_for_timeout(1600)

        def to_section(sid):
            """구역 머리로 부드럽게 옮깁니다(위쪽 고정 메뉴 높이만큼 덜 내림)."""
            page.evaluate("id => { const e = document.getElementById(id); if (e) scrollTo({top: e.getBoundingClientRect().top + scrollY - 76, behavior: 'smooth'}); }", sid)
            page.wait_for_timeout(1200)

        def click_text(selector, text):
            """글자나 aria-label 에 text 가 들어간 단추를 누릅니다. 못 찾아도 영상은 계속 만듭니다."""
            ok = page.evaluate("""([sel, text]) => {
              const b = [...document.querySelectorAll(sel)].find(x => (x.getAttribute('aria-label') || x.innerText || '').includes(text));
              if (!b) return false; b.scrollIntoView({block: 'center', behavior: 'smooth'}); b.click(); return true;
            }""", [selector, text])
            if not ok:
                print(f"! 단추를 못 찾음: {text}")
            return ok

        # 1. 홈 — 여권 표지가 넘어가고 입국 도장이 찍히는 것부터 보여 준 뒤 언어 고르기
        #    (깨우는 스크롤을 하면 표지가 가려지므로 홈에서는 하지 않음)
        page.goto(WEB + "/")
        page.wait_for_timeout(150)
        end = begin("home")
        page.wait_for_timeout(4200); scroll(560, steps=30); page.wait_for_timeout(2500)
        hold(end)
        click_text("a", "Start in English")
        page.wait_for_timeout(3500)
        page.evaluate(WAKE_JS); page.wait_for_timeout(1600)

        # 2. 영어 화면 첫머리
        end = begin("hero"); hold(end)

        # 3. 이 나라 여행자에게 인기
        to_section("popular")
        end = begin("popular"); page.wait_for_timeout(1500); scroll(240); hold(end)

        # 4. 보여 주기 카드 — 크게 보기
        to_section("demo")
        end = begin("demo")
        page.wait_for_timeout(2500)
        if click_text("#demo button", "Show large"):
            page.wait_for_timeout(3500)
            page.keyboard.press("Escape")
        hold(end)

        # 5. 낮과 밤
        to_section("time")
        end = begin("time")
        # 낮을 충분히 보여 준 뒤 밤으로(하늘이 1.2초에 걸쳐 바뀌고 별 · 초승달), 활동 하나를 눌러 지도가 움직이는 것까지
        page.wait_for_timeout(3500)
        click_text("#time button", "Night")
        page.wait_for_timeout(3000)
        page.evaluate("() => { const b = [...document.querySelectorAll('#time li button')]; if (b[1]) b[1].click(); }")
        page.wait_for_timeout(2500); scroll(200); hold(end + 1.5)

        # 6. 네 권역 명소 → 성산일출봉 자세히
        to_section("zones")
        end = begin("zones")
        # 동부를 고르면 도장 · 핀이 떨어지고, 성산일출봉 사진을 누르면 엽서로 뒤집힌 뒤 '자세히'로 창이 열림
        page.wait_for_timeout(1800)
        click_text("#zones button", "East")
        page.wait_for_timeout(3000)
        if click_text("#zones button", "성산일출봉"):
            page.wait_for_timeout(3000)
            if click_text("#zones button", "Details"):
                page.wait_for_timeout(3000); scroll(300)
        hold(end + 1.0)
        page.keyboard.press("Escape"); page.wait_for_timeout(600)

        # 7. 향토 음식
        to_section("foods")
        end = begin("foods"); page.wait_for_timeout(2500); scroll(420, steps=30); hold(end)

        # 8. 음식 사진 갤러리
        to_section("foods")
        end = begin("photos")
        page.wait_for_timeout(1200)
        if click_text("#foods button", "고등어회 — More photos"):
            page.wait_for_timeout(2500)
            page.keyboard.press("ArrowRight"); page.wait_for_timeout(1500)
            page.keyboard.press("ArrowRight")
        hold(end + 0.8)
        page.keyboard.press("Escape"); page.wait_for_timeout(600)

        # 9. 한국어 도우미 챗봇 (로그인 전 모습)
        end = begin("chat")
        page.wait_for_timeout(800)
        click_text("button", "Ask about Korean words")
        hold(end + 0.8)
        page.keyboard.press("Escape")

        # 10. 일본어 화면
        go("/foreigner/ja", 3000)
        end = begin("ja"); page.wait_for_timeout(2000); scroll(700, steps=30, pause=110); hold(end)

        # 11. 처리방침
        go("/foreigner/en/privacy", 2500)
        end = begin("privacy"); page.wait_for_timeout(1500); scroll(500, steps=30, pause=110); hold(end + 1.0)

        if PROFILE:
            # 12. 탐색 목록 더 보기 → 상단 관리자 칸
            go("/explore", 4000)
            end = begin("explore")
            page.wait_for_timeout(1200)
            more = page.get_by_role("button", name="더 보기").first
            page.evaluate("() => { const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === '더 보기'); if (b) scrollTo({top: b.getBoundingClientRect().top + scrollY - 520, behavior: 'smooth'}); }")
            page.wait_for_timeout(2500)
            more.click(); page.wait_for_timeout(2000); scroll(500, steps=20)
            hold(end - 2.5)
            page.evaluate("() => scrollTo({top: 0, behavior: 'smooth'})"); page.wait_for_timeout(1200)
            page.get_by_role("link", name="관리자").first.hover()
            hold(end)
            page.get_by_role("link", name="관리자").first.click()
            page.wait_for_timeout(6000)

            # 13. 관리자 화면 — 외국인 명소 탭
            end = begin("admin")
            page.wait_for_timeout(2000); scroll(420, steps=24)
            page.get_by_role("button", name="숨긴 곳").first.click(); page.wait_for_timeout(2200)
            page.get_by_role("button", name="전부").first.click(); page.wait_for_timeout(1000)
            page.evaluate("() => scrollTo({top: 0, behavior: 'smooth'})")
            hold(end)

            # 14. AI 도우미 — 지시 쓰기 (답을 기다리는 동안은 tighten 이 잘라 냄)
            page.get_by_role("tab", name="탐색 관광지").click(); page.wait_for_timeout(2500)
            end = begin("ai_ask")
            page.click("#ai-spots"); page.type("#ai-spots", "만장굴 한 줄 소개를 더 생생하게 고쳐 줘", delay=70)
            page.wait_for_timeout(500)
            page.get_by_role("button", name="수정안 받기").click()
            hold(end)
            caption("")
            try:
                page.get_by_role("button", name="버리기").first.wait_for(timeout=120000)
                got = True
            except Exception:
                # AI 답이 끝내 안 오면 이 장면만 빼고 녹화는 이어 갑니다(앞 장면을 버리지 않도록).
                print("! AI 수정안이 2분 안에 오지 않아 ai_cards 장면을 뺌")
                got = False
            page.wait_for_timeout(800)

            # 15. 수정안 카드 → [버리기] (저장하지 않음)
            if got:
                end = begin("ai_cards")
                page.wait_for_timeout(max(0, int((lengths["ai_cards"] - 2.5) * 1000)))
                for b in page.get_by_role("button", name="버리기").all():
                    b.click(); page.wait_for_timeout(400)
                hold(end)

            # 16. 사용자 탭 — 이메일 검색 (이메일은 가려짐)
            page.evaluate("() => scrollTo({top: 0, behavior: 'smooth'})")
            page.get_by_role("tab", name="사용자").click(); page.wait_for_timeout(2500)
            end = begin("users")
            box = page.get_by_placeholder("이메일 일부로 찾기 (예: gmail)")
            box.click(); box.type("gmail", delay=120); page.keyboard.press("Enter")
            hold(end + 1.0)
        caption("")
        page.wait_for_timeout(600)

        video = page.video
        ctx.close()
        raw = Path(video.path())
        if browser:
            browser.close()
    return raw, marks


def mux(raw, marks):
    cmd = [FFMPEG, "-y", "-v", "error", "-i", str(raw)]
    parts = []
    for i, (name, at) in enumerate(marks, start=1):
        cmd += ["-i", str(WORK / f"{name}.mp3")]
        ms = int(at * 1000)
        parts.append(f"[{i}:a]adelay={ms}|{ms}[a{i}]")
    mix = "".join(f"[a{i}]" for i in range(1, len(marks) + 1))
    graph = ";".join(parts) + f";{mix}amix=inputs={len(marks)}:normalize=0[aout]"
    cmd += ["-filter_complex", graph, "-map", "0:v", "-map", "[aout]",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-preset", "medium", "-r", "25",
            "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(OUT)]
    subprocess.run(cmd, check=True)


def tighten(lengths, marks):
    """화면이 뜨기를 기다리는 무음 구간을 잘라 냅니다. 해설 앞 1.2초 ~ 해설 뒤 1.4초만 남깁니다."""
    extra = {"time": 2.5, "zones": 3.0, "photos": 1.8, "privacy": 2.0, "ai_cards": 1.8, "users": 2.2}  # 화면 변화를 더 보여 줄 장면
    lead = {"home": 0.1}
    keep = []
    for name, at in marks:
        a, b = max(0, at - lead.get(name, 1.2)), at + lengths[name] + extra.get(name, 1.4)
        if keep and a <= keep[-1][1]:
            keep[-1][1] = max(keep[-1][1], b)
        else:
            keep.append([a, b])
    v = "".join(f"[0:v]trim={a:.2f}:{b:.2f},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a:.2f}:{b:.2f},asetpts=PTS-STARTPTS[a{i}];" for i, (a, b) in enumerate(keep))
    # 조각을 0.4초씩 겹쳐 잇기: 화면은 xfade, 소리는 acrossfade(이음새는 해설 앞뒤의 조용한 구간)
    X = 0.4
    vl, al, acc = "v0", "a0", keep[0][1] - keep[0][0]
    for i in range(1, len(keep)):
        v += f"[{vl}][v{i}]xfade=transition=fade:duration={X}:offset={acc - X:.2f}[vx{i}];[{al}][a{i}]acrossfade=d={X}[ax{i}];"
        vl, al = f"vx{i}", f"ax{i}"
        acc += keep[i][1] - keep[i][0] - X
    graph = v + f"[{vl}]null[v];[{al}]anull[a]"
    full = WORK / "full.mp4"
    OUT.replace(full)
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", str(full), "-filter_complex", graph, "-map", "[v]", "-map", "[a]",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "23", "-preset", "medium", "-c:a", "aac", "-b:a", "128k",
                    "-movflags", "+faststart", str(OUT)], check=True)


def main():
    if WORK.exists():
        shutil.rmtree(WORK)
    WORK.mkdir(parents=True)
    lengths = asyncio.run(speak())
    print("해설 길이(초):", {k: round(v, 1) for k, v in lengths.items()})
    raw, marks = record(lengths)
    json.dump({"web": WEB, "voice": VOICE, "marks": marks}, open(WORK / "marks.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    mux(raw, marks)
    json.dump(lengths, open(WORK / "lengths.json", "w", encoding="utf-8"))
    tighten(lengths, marks)
    print("만든 파일:", OUT, f"{OUT.stat().st_size / 1e6:.1f}MB")


if __name__ == "__main__":
    main()
