// 「몬딱 제주」 발표용 짧은 판 — 8장. 제출용 50장(build.js)은 그대로 두고, 발표 때 띄우는 것만 따로 만듭니다.
// 교안 순서(5~7장)에 핵심 한 장을 더함: ① 한 줄 소개 ② 풀려는 문제 ③ 네 나라 여행자 모두(핵심) ④ 시연 화면 ⑤ 구조 ⑥ 내가 한 일 ⑦ 막힌 것과 해결 ⑧ 다음 계획
// 원칙: 한 장에 한 가지, 글보다 화면. 색은 발표용 시안 B(현무암 먹색 + 감귤 + 제주 바다 청록, 미색 바탕) — 제출용 build.js(밤바다 네이비)와 다름
// 저장소 맨 위 폴더에서: cd tools/deck && npm install && node build_short.js
//   결과: portfolio/jeju_presentation.pptx
const path = require('path');
const pptxgen = require('pptxgenjs');
const { applyTheme } = require('./apply_theme.js');

const ROOT = path.resolve(__dirname, '..', '..');
const IMG = path.join(__dirname, 'img') + path.sep;
const OUT = process.argv[2] || path.join(ROOT, 'portfolio', 'jeju_presentation.pptx');
const FONT = 'Malgun Gothic';
const NAVY = '24292E', NAVY2 = '3A4048', CORAL = 'F28C28', SKY = '6CC1B5', ICE = 'F2EADC', INK = '24292E', MUTED = '6E655B', WHITE = 'FFFFFF', PALE = 'DCD2C2', CREAM = 'FBF7F0', TEAL = '2A9D8F';
const THEME = {
  name: 'Jeju Tangerine Basalt', headFontFace: FONT, bodyFontFace: FONT,
  colors: { dk1: INK, lt1: WHITE, dk2: NAVY, lt2: ICE, accent1: CORAL, accent2: SKY, accent3: NAVY2, accent4: '3F7CAC', accent5: MUTED, accent6: 'F2A541', hlink: '3F7CAC', folHlink: MUTED },
};
const WEB = 'jeju-hanbakwi-bay.vercel.app';

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9'; // 10 x 5.625
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.author = '김재현';
pres.title = '몬딱 제주 — 발표';

pres.defineSlideMaster({ title: 'DARK', background: { color: NAVY }, objects: [{ rect: { x: 0, y: 5.5, w: 10, h: 0.125, fill: { color: TEAL } } }, { rect: { x: 0, y: 5.5, w: 3.2, h: 0.125, fill: { color: CORAL } } }] });
pres.defineSlideMaster({
  title: 'CONTENT', background: { color: CREAM },
  objects: [{ text: { text: '몬딱 제주 · 외국인 여행자 안내', options: { x: 0.5, y: 5.24, w: 6, h: 0.25, fontSize: 9, color: MUTED, fontFace: FONT, margin: 0 } } }],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.3, fontSize: 9, color: MUTED, fontFace: FONT, align: 'right' },
});

// ---------- 도움 함수 (build.js 와 같은 모양, 이 판에 필요한 것만) ----------
const T = (s, text, o) => s.addText(text, { isTextBox: true, fontFace: FONT, margin: 0, color: INK, fontSize: 14, valign: 'top', ...o });
// 장마다 '이 장에서 말할 한 가지'를 제목 한 줄로 크게
function content(num, title) {
  const s = pres.addSlide({ masterName: 'CONTENT' });
  T(s, num.padStart(2, '0') + '  /  08', { x: 0.5, y: 0.22, w: 2, h: 0.24, fontSize: 10, bold: true, color: TEAL, charSpacing: 2 });
  T(s, title, { x: 0.5, y: 0.44, w: 9.0, h: 0.5, fontSize: 22, bold: true, color: NAVY, valign: 'middle' });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 0.98, w: 0.7, h: 0.05, fill: { color: CORAL }, line: { type: 'none' } });
  return s;
}
const DIM = { w_: [1280, 800], p_: [700, 1515], a: [540, 1200] };
function dims(name) { return name === 'w_home_stamps' ? [1280, 760] : name.startsWith('w_') ? DIM.w_ : name.startsWith('p_') ? DIM.p_ : DIM.a; }
function img(s, name, x, y, w, h, caption) {
  const [iw, ih] = dims(name);
  const r = Math.min(w / iw, h / ih); const dw = iw * r, dh = ih * r;
  const dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
  s.addImage({ path: IMG + name + '.jpg', x: dx, y: dy, w: dw, h: dh, altText: caption || name });
  s.addShape(pres.shapes.RECTANGLE, { x: dx, y: dy, w: dw, h: dh, fill: { type: 'none' }, line: { color: PALE, width: 0.75 } });
  if (caption) T(s, caption, { x: x - 0.1, y: dy + dh + 0.06, w: w + 0.2, h: 0.26, fontSize: 11, color: MUTED, align: 'center' });
}
function box(s, x, y, w, h, text, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: o.fill || ICE }, line: { color: o.line || o.fill || ICE, width: 1 } });
  T(s, text, { x: x + 0.08, y, w: w - 0.16, h, fontSize: o.size || 13, bold: o.bold, color: o.color || INK, align: o.align || 'center', valign: 'middle' });
}
function arrow(s, x1, y1, x2, y2, color = MUTED) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001, flipH: x2 < x1, flipV: y2 < y1, line: { color, width: 1.5, endArrowType: 'triangle' } });
}

// ---------- ① 한 줄 소개 ----------
{
  const s = pres.addSlide({ masterName: 'DARK' });
  T(s, '외국인 여행자를 위한 제주 안내 · 웹 · 앱', { x: 0.6, y: 0.6, w: 5.6, h: 0.32, fontSize: 13, bold: true, color: SKY });
  T(s, '몬딱 제주', { x: 0.6, y: 1.0, w: 5.6, h: 0.95, fontSize: 48, bold: true, color: CORAL });
  T(s, '한글을 몰라도, 길을 몰라도\n휴대폰 하나로 제주를 몬딱(모두)', { x: 0.6, y: 2.0, w: 5.6, h: 0.95, fontSize: 20, bold: true, color: WHITE });
  T(s, '영어 · 中文 简体 · 繁體 · 日本語', { x: 0.6, y: 3.05, w: 5.6, h: 0.35, fontSize: 14, color: 'E6DFD4' });
  s.addImage({ path: path.join(ROOT, 'portfolio', 'qr_web.png'), x: 0.6, y: 3.65, w: 1.25, h: 1.25, altText: '웹으로 가는 QR 코드' });
  T(s, `휴대폰으로 찍어 바로 열어 보세요\n${WEB}\n\n김재현`, { x: 2.0, y: 3.7, w: 4.0, h: 1.2, fontSize: 12, color: WHITE });
  img(s, 'p_zh_hero', 6.3, 0.6, 1.85, 4.4);
  img(s, 'a1', 8.35, 0.85, 1.5, 3.9);
}

// ---------- ② 풀려는 문제 ----------
{
  const s = content('2', '한글 간판 · 메뉴 · 길, 외국인 여행자는 막힙니다');
  s.addChart(pres.charts.BAR, [{ name: '비율(%)', labels: ['중국', '대만', '일본', '그 밖'], values: [70.2, 10.4, 3.7, 15.7] }], {
    x: 0.4, y: 1.15, w: 4.3, h: 3.5, barDir: 'bar', chartColors: [CORAL, SKY, SKY, PALE], showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0.0"%"',
    dataLabelFontFace: FONT, dataLabelFontSize: 12, dataLabelColor: INK, catAxisLabelFontFace: FONT, catAxisLabelFontSize: 13, catAxisLabelColor: INK,
    valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, varyColors: true, catAxisOrientation: 'maxMin',
    showTitle: true, title: '2025 제주 외국인 관광객 비율', titleFontFace: FONT, titleFontSize: 13, titleColor: NAVY,
  });
  T(s, '제주도관광협회 집계를 인용한 보도', { x: 0.5, y: 4.7, w: 4.1, h: 0.3, fontSize: 10, color: MUTED });
  [['한글 간판 · 메뉴를 못 읽는다', '택시 기사님께 목적지를 말할 수 없다'],
    ['길 · 거리가 낯설다', '어디가 가깝고 무엇을 먼저 볼지 모른다'],
    ['기계 번역이 엉뚱하다', '몸국 → "body soup"'],
  ].forEach(([a, b], i) => {
    const y = 1.2 + i * 1.18;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.0, y, w: 4.5, h: 1.0, rectRadius: 0.08, fill: { color: ICE }, line: { color: ICE } });
    s.addShape(pres.shapes.RECTANGLE, { x: 5.0, y, w: 0.09, h: 1.0, fill: { color: CORAL }, line: { color: CORAL } });
    T(s, a, { x: 5.3, y: y + 0.14, w: 4.1, h: 0.38, fontSize: 16, bold: true, color: NAVY });
    T(s, b, { x: 5.3, y: y + 0.56, w: 4.1, h: 0.34, fontSize: 13, color: MUTED });
  });
}

// ---------- ③ 네 나라 여행자 모두 (핵심) ----------
// 이 작업의 핵심: 도장 하나만 고르면 그 나라 말 · 그 나라 여행자가 좋아하는 것으로 바뀐다
{
  const s = content('3', '고르기만 하면 — 네 나라 여행자 모두, 그 나라 말로');
  img(s, 'w_home_stamps', 0.5, 1.1, 4.4, 2.7, '여권 홈 — 입국 도장을 고르면 그 언어 화면으로');
  // 나라별 인기 추천은 web/src/lib/popularPicks.ts 의 내용을 한국어로 줄인 것
  [['English', '영미권', '올레길 · 오름 · 한라산 걷기'],
    ['简体中文', '중국 본토 70.2%', '사진 명소 · 시장 · 동네 가게'],
    ['繁體中文', '대만 · 홍콩 10.4%', '해녀 · 제주 생활 · 카페 · 귤'],
    ['日本語', '일본 3.7%', '승마 체험 · 방송 맛집'],
  ].forEach(([lang, who, pick], i) => {
    const x = 5.15 + (i % 2) * 2.2, y = 1.1 + Math.floor(i / 2) * 1.42;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 2.1, h: 1.3, rectRadius: 0.08, fill: { color: ICE }, line: { color: i === 1 ? CORAL : ICE, width: 1.25 } });
    T(s, lang, { x: x + 0.15, y: y + 0.12, w: 1.8, h: 0.36, fontSize: 15, bold: true, color: NAVY });
    T(s, who, { x: x + 0.15, y: y + 0.48, w: 1.8, h: 0.28, fontSize: 10.5, color: CORAL, bold: true });
    T(s, pick, { x: x + 0.15, y: y + 0.8, w: 1.85, h: 0.42, fontSize: 10.5, color: INK });
  });
  T(s, '나라마다 다른 인기 추천', { x: 5.15, y: 3.88, w: 4.3, h: 0.26, fontSize: 10.5, color: MUTED, align: 'center' });
  [['로그인 없이 바로', '도장만 누르면 시작'], ['간체 · 번체를 나눔', '중국 본토와 대만 · 홍콩은 글자가 다름'], ['한글 이름이 늘 함께', '어느 언어든 기사님께 그대로 보여 줌']].forEach(([a, b], i) => {
    const x = 0.5 + i * 3.02;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 4.3, w: 2.88, h: 0.78, rectRadius: 0.06, fill: { color: NAVY }, line: { color: NAVY } });
    T(s, a, { x: x + 0.15, y: 4.38, w: 2.6, h: 0.32, fontSize: 13, bold: true, color: WHITE });
    T(s, b, { x: x + 0.15, y: 4.72, w: 2.6, h: 0.3, fontSize: 10, color: PALE });
  });
}

// ---------- ④ 시연 화면 ----------
{
  const s = content('4', '휴대폰을 기사님께 내밀기만 하면 됩니다');
  img(s, 'w_en_demo', 0.5, 1.15, 5.6, 3.5, '보여 주기 카드 — 한국어 목적지 · 소리 · 지도');
  img(s, 'w_en_chat', 6.4, 1.15, 3.1, 1.95, '몬딱 물어봅서 — 이름의 뜻 · 보여 줄 한 문장');
  box(s, 6.4, 3.5, 3.1, 1.15, `▶ 지금 시연\n${WEB}`, { fill: NAVY, color: WHITE, bold: true, size: 13 });
  // 슬라이드쇼에서 누르면 배포 웹이 열리는 버튼(대비책). 글자에 링크를 걸면 밑줄이 생겨서,
  // 버튼 위에 투명한 판을 얹고 판에 링크를 겁니다(완전 투명이어도 채우기가 있어야 눌림)
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: 6.4, y: 3.5, w: 3.1, h: 1.15, rectRadius: 0.08, fill: { color: NAVY, transparency: 100 }, line: { type: 'none' },
    hyperlink: { url: `https://${WEB}`, tooltip: '배포 웹 열기' },
  });
  T(s, '안 열리면 portfolio/jeju_intro.mp4 (2분 56초)', { x: 6.3, y: 4.72, w: 3.3, h: 0.28, fontSize: 10, color: MUTED, align: 'center' });
}

// ---------- ⑤ 구조 ----------
{
  const s = content('5', '웹과 앱은 같은 서버 하나만 부릅니다');
  box(s, 0.6, 1.35, 2.0, 0.95, '웹\nNext.js', { bold: true, size: 15 });
  box(s, 0.6, 3.0, 2.0, 0.95, '앱\nFlutter', { bold: true, size: 15 });
  box(s, 3.6, 2.0, 2.3, 1.3, '서버\nFastAPI', { fill: NAVY, color: WHITE, bold: true, size: 17 });
  box(s, 6.9, 1.35, 2.6, 0.95, 'DB · 로그인\nSupabase', { size: 14 });
  box(s, 6.9, 3.0, 2.6, 0.95, 'AI 챗봇\nGoogle Gemini', { size: 14 });
  arrow(s, 2.6, 1.82, 3.6, 2.4); arrow(s, 2.6, 3.47, 3.6, 2.9);
  arrow(s, 5.9, 2.4, 6.9, 1.82); arrow(s, 5.9, 2.9, 6.9, 3.47);
  T(s, 'Vercel 배포', { x: 3.6, y: 3.4, w: 2.3, h: 0.3, fontSize: 11, color: MUTED, align: 'center' });
  box(s, 0.6, 4.3, 8.9, 0.6, '비밀 키는 서버에만 · 기능은 서버에 한 번 만들면 웹과 앱이 함께 씀 · 서버가 꺼져도 화면은 안 죽음', { fill: 'FDE9D2', line: CORAL, size: 12.5 });
}

// ---------- ⑥ 내가 한 일 ----------
{
  const s = content('6', '무엇을 만들지 정하고, 직접 확인했습니다');
  const col = (x, title, fill, color, items) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.15, w: 4.35, h: 3.75, rectRadius: 0.08, fill: { color: fill }, line: { color: fill } });
    T(s, title, { x: x + 0.25, y: 1.3, w: 3.9, h: 0.42, fontSize: 17, bold: true, color });
    s.addText(items.map((t, i) => ({ text: t, options: { bullet: { indent: 14 }, breakLine: i < items.length - 1 } })),
      { isTextBox: true, x: x + 0.25, y: 1.85, w: 3.9, h: 2.9, fontFace: FONT, fontSize: 13.5, color: INK, paraSpaceAfter: 8, valign: 'top', margin: 0 });
  };
  col(0.5, '내가 정하고 확인한 것', 'FDE9D2', CORAL, [
    '주제 — 관광객 비율로 네 언어 · 순서',
    '화면 · 문구 — 여권 홈 · 카드 · 챗봇',
    '지킬 규칙 — 화면은 서버만, 키는 서버에만',
    '확인 — 테스트 → 실행 → 배포 화면',
    '기록 — 체크리스트 ✅, 못 본 것은 ⏳',
  ]);
  col(5.15, 'AI 코딩 도구와 함께 만든 것', ICE, NAVY, [
    '코드 초안 — 웹 · 앱 · 서버 (Claude Code)',
    '번역 초안 — 다섯 언어 문구 · 음식 설명',
    '챗봇 답 — Gemini (없는 장소는 버림)',
    '→ 그대로 쓰지 않고 실행해 보고 고침',
  ]);
}

// ---------- ⑦ 막힌 것과 해결 ----------
{
  const s = content('7', '막힌 것과 해결 — 원인을 찾아 한 곳만 고쳤습니다');
  const row = (y, problem, cause, fix) => {
    box(s, 0.5, y, 2.85, 1.55, problem, { fill: 'FDE9D2', line: CORAL, size: 13.5, bold: true });
    arrow(s, 3.35, y + 0.78, 3.65, y + 0.78);
    box(s, 3.65, y, 2.85, 1.55, cause, { size: 12.5 });
    arrow(s, 6.5, y + 0.78, 6.8, y + 0.78);
    box(s, 6.8, y, 2.7, 1.55, fix, { fill: NAVY, color: WHITE, size: 12.5 });
  };
  T(s, '문제', { x: 0.5, y: 1.0, w: 2.85, h: 0.3, fontSize: 12, bold: true, color: CORAL, align: 'center' });
  T(s, '원인', { x: 3.65, y: 1.0, w: 2.85, h: 0.3, fontSize: 12, bold: true, color: MUTED, align: 'center' });
  T(s, '해결', { x: 6.8, y: 1.0, w: 2.7, h: 0.3, fontSize: 12, bold: true, color: NAVY, align: 'center' });
  row(1.35, '이미 동의했는데\n챗봇 동의 창이 또 뜸', '정지된 계정도 "동의 없음"과\n같은 403 오류를 받음', '정지는 423 으로 나눔\n→ 화면이 둘을 구분');
  row(3.15, '일본어 · 중국어 문장이\n폰 화면 밖으로 나감', '한국어용 줄바꿈 설정이\n띄어쓰기 없는 문장을 한 덩어리로', '두 언어에서만 설정을 풀고\n폭 375px 화면 넘침 0 확인');
}

// ---------- ⑧ 다음 계획 ----------
{
  const s = pres.addSlide({ masterName: 'DARK' });
  T(s, '다음 계획', { x: 0.6, y: 0.55, w: 8.8, h: 0.7, fontSize: 32, bold: true, color: WHITE });
  [['실제 요금 · 운영 시간', 'TourAPI 데이터로 샘플 값 없이'],
    ['앱 배포 · 실제 폰', 'APK 로 여행자 손에서 바로'],
    ['오프라인 저장', '데이터가 약한 섬 · 산에서도'],
  ].forEach(([a, b], i) => {
    const y = 1.6 + i * 0.85;
    T(s, String(i + 1), { x: 0.6, y, w: 0.45, h: 0.5, fontSize: 22, bold: true, color: CORAL });
    T(s, a, { x: 1.15, y: y + 0.03, w: 3.0, h: 0.45, fontSize: 18, bold: true, color: WHITE });
    T(s, b, { x: 4.2, y: y + 0.07, w: 5.3, h: 0.4, fontSize: 14, color: 'E6DFD4' });
  });
  T(s, `감사합니다 · ${WEB} · github.com/zeratule777/jeju-hanbakwi`, { x: 0.6, y: 4.65, w: 8.8, h: 0.4, fontSize: 13, color: SKY });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('written', OUT, pres.slides.length);
})();
