// 「몬딱 제주 — 외국인 여행자 안내」 포트폴리오 pptx (강사 교본 38장 순서). 분위기: 밤바다 네이비 + 해녀 주홍.
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
// 저장소 맨 위 폴더에서: cd tools/deck && npm install && node build.js
//   결과: portfolio/jeju_portfolio.pptx (영상을 넣은 발표용)
//   PDF 용: NOVIDEO=1 node build.js <다른 pptx 경로> → LibreOffice 로 PDF (영상 자리에 첫 장면 그림만)
const { applyTheme } = require('./apply_theme.js');

const ROOT = path.resolve(__dirname, '..', '..');
const IMG = path.join(__dirname, 'img') + path.sep;   // 화면 캡처 · 영상 첫 장면 그림
const OUT = process.argv[2] || path.join(ROOT, 'portfolio', 'jeju_portfolio.pptx');
const VIDEO = path.join(ROOT, 'portfolio', 'jeju_intro.mp4');
const FONT = 'Malgun Gothic';
const NAVY = '0B2545', NAVY2 = '13315C', CORAL = 'E8572A', SKY = '8DB8E0', ICE = 'EEF3F9', INK = '1B2A3A', MUTED = '5B6B7D', LINE = 'D3DEEA', WHITE = 'FFFFFF', PALE = 'C9D8EA';
const THEME = {
  name: 'Jeju Night Sea', headFontFace: FONT, bodyFontFace: FONT,
  colors: { dk1: INK, lt1: WHITE, dk2: NAVY, lt2: ICE, accent1: CORAL, accent2: SKY, accent3: NAVY2, accent4: '3F7CAC', accent5: MUTED, accent6: 'F2A541', hlink: '3F7CAC', folHlink: MUTED },
};

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9'; // 10 x 5.625
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.author = '김재현';
pres.title = '몬딱 제주 — 외국인 여행자 안내 · 포트폴리오';

pres.defineSlideMaster({ title: 'COVER', background: { color: NAVY } });
pres.defineSlideMaster({
  title: 'CONTENT', background: { color: WHITE },
  objects: [
    { text: { text: '몬딱 제주 · 외국인 여행자 안내 — 포트폴리오', options: { x: 0.5, y: 5.24, w: 6, h: 0.25, fontSize: 9, color: MUTED, fontFace: FONT, margin: 0 } } },
    { placeholder: { options: { name: 'title', type: 'title', x: 1.12, y: 0.27, w: 8.38, h: 0.56, fontSize: 22, bold: true, color: NAVY, fontFace: FONT, valign: 'middle', align: 'left', margin: 0 }, text: '' } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.3, fontSize: 9, color: MUTED, fontFace: FONT, align: 'right' },
});
pres.defineSlideMaster({ title: 'END', background: { color: NAVY } });

// ---------- 도움 함수 ----------
let lastSection = null;
function newSlide(masterName, section) {
  if (section !== lastSection) { pres.addSection({ title: section }); lastSection = section; }
  return pres.addSlide({ masterName, sectionTitle: section });
}
const T = (s, text, o) => s.addText(text, { isTextBox: true, fontFace: FONT, margin: 0, color: INK, fontSize: 14, valign: 'top', ...o });
function content(num, title, section) {
  const s = newSlide('CONTENT', section);
  s.addText(title, { placeholder: 'title' });
  s.addShape(pres.shapes.OVAL, { x: 0.5, y: 0.31, w: 0.48, h: 0.48, fill: { color: CORAL }, line: { color: CORAL }, objectName: 'section-number' });
  T(s, num, { x: 0.5, y: 0.31, w: 0.48, h: 0.48, fontSize: 12, bold: true, color: WHITE, align: 'center', valign: 'middle' });
  return s;
}
const DIM = { w_: [1280, 800], p_: [700, 1515], a: [540, 1200], e: [540, 1200] };
function dims(name) { return name === 'w_home_stamps' ? [1280, 760] : name.startsWith('w_') ? DIM.w_ : name.startsWith('p_') ? DIM.p_ : DIM.a; }
// 상자 안에 비율을 지켜 가운데 놓고, 얇은 테두리를 둘러 '실측 화면'임을 보이게 합니다.
function img(s, name, x, y, w, h, caption) {
  const [iw, ih] = dims(name);
  const r = Math.min(w / iw, h / ih); const dw = iw * r, dh = ih * r;
  const dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;
  s.addImage({ path: IMG + name + '.jpg', x: dx, y: dy, w: dw, h: dh, altText: caption || name, objectName: 'shot-' + name });
  s.addShape(pres.shapes.RECTANGLE, { x: dx, y: dy, w: dw, h: dh, fill: { type: 'none' }, line: { color: PALE, width: 0.75 } });
  if (caption) T(s, caption, { x: x - 0.1, y: dy + dh + 0.05, w: w + 0.2, h: 0.24, fontSize: 9.5, color: MUTED, align: 'center' });
  return { dx, dy, dw, dh };
}
function bullets(s, items, o) {
  s.addText(items.map((t, i) => ({ text: t, options: { bullet: { indent: 12 }, breakLine: i < items.length - 1 } })),
    { isTextBox: true, fontFace: FONT, color: INK, fontSize: 12, paraSpaceAfter: 5, valign: 'top', margin: 0, ...o });
}
function table(s, rows, o) {
  const head = rows[0].map((c) => ({ text: c, options: { bold: true, color: WHITE, fill: { color: NAVY }, fontSize: (o.headSize || 10.5) + 1 } }));
  const body = rows.slice(1).map((r, i) => r.map((c, j) => ({ text: c, options: { fill: { color: i % 2 ? 'F6F9FC' : WHITE }, bold: j === 0 && o.boldFirst !== false } })));
  s.addTable([head, ...body], {
    x: o.x, y: o.y, w: o.w, colW: o.colW, fontFace: FONT, fontSize: (o.size || 10) + 1.5, color: INK, valign: 'middle',
    border: { type: 'solid', pt: 0.5, color: LINE }, margin: [4, 6, 4, 6], rowH: o.rowH,
  });
}
function card(s, x, y, w, h, title, lines, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: o.fill || ICE }, line: { color: o.fill || ICE } });
  T(s, title, { x: x + 0.2, y: y + 0.14, w: w - 0.4, h: 0.34, fontSize: 13.5, bold: true, color: o.titleColor || NAVY });
  if (lines) bullets(s, lines, { x: x + 0.2, y: y + 0.52, w: w - 0.4, h: h - 0.62, fontSize: o.size || 11.5, color: o.color || INK });
}
function stat(s, x, y, w, num, label) {
  T(s, num, { x, y, w, h: 0.62, fontSize: 34, bold: true, color: CORAL });
  T(s, label, { x, y: y + 0.64, w, h: 0.5, fontSize: 10.5, color: MUTED });
}
function box(s, x, y, w, h, text, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: o.fill || ICE }, line: { color: o.line || o.fill || ICE, width: 1 } });
  T(s, text, { x: x + 0.06, y, w: w - 0.12, h, fontSize: o.size || 10.5, bold: o.bold, color: o.color || INK, align: 'center', valign: 'middle' });
}
function arrow(s, x1, y1, x2, y2, color = MUTED) {
  s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001, flipH: x2 < x1, flipV: y2 < y1, line: { color, width: 1.25, endArrowType: 'triangle' } });
}
function feature(num, title, n, points, note, shots) {
  const s = content(num, title, '주요 기능');
  T(s, `기능 ${n}`, { x: 0.5, y: 1.05, w: 3.1, h: 0.3, fontSize: 12, bold: true, color: CORAL });
  bullets(s, points, { x: 0.5, y: 1.42, w: 3.1, h: 2.8, fontSize: 12 });
  if (note) T(s, note, { x: 0.5, y: 4.3, w: 3.1, h: 0.75, fontSize: 10, italic: true, color: MUTED });
  shots(s);
  return s;
}

// ---------- 1 표지 ----------
{
  const s = newSlide('COVER', '표지');
  T(s, 'PORTFOLIO · 풀스택 웹 · 앱 프로젝트', { x: 0.6, y: 0.55, w: 5.6, h: 0.3, fontSize: 12, bold: true, color: SKY, charSpacing: 1 });
  T(s, '몬딱 제주', { x: 0.6, y: 0.95, w: 5.6, h: 0.85, fontSize: 44, bold: true, color: WHITE });
  T(s, '한글을 몰라도, 길을 몰라도 — 제주를 몬딱(모두)', { x: 0.6, y: 1.8, w: 5.6, h: 0.45, fontSize: 17, bold: true, color: CORAL });
  T(s, '외국인 여행자를 위한 제주 안내입니다. 다섯 언어 화면 · 보여 주기 카드 · 네 권역 명소 · 향토 음식 · 몬딱 물어봅서 챗봇을 웹과 앱이 하나의 서버로 제공하고, 관리자 모드로 운영합니다.',
    { x: 0.6, y: 2.38, w: 5.3, h: 0.95, fontSize: 12.5, color: 'DCE6F2' });
  const info = [['만든 사람', '김재현'], ['제작 기간', '2026. 11. 20 ~ 12. 07'], ['구성', '웹 · 앱 · 서버 · DB'], ['저장소 (공개)', 'github.com/zeratule777/jeju-hanbakwi']];
  info.forEach(([k, v], i) => {
    const y = 3.55 + i * 0.36;
    T(s, k, { x: 0.6, y, w: 1.3, h: 0.3, fontSize: 11, color: SKY });
    T(s, v, { x: 1.95, y, w: 4.2, h: 0.3, fontSize: 11.5, bold: true, color: WHITE });
  });
  img(s, 'p_zh_hero', 6.2, 0.6, 1.85, 4.4);
  img(s, 'a1', 8.3, 0.85, 1.5, 3.9);
  T(s, '웹(휴대폰 폭) · 앱 여권 홈', { x: 6.35, y: 5.1, w: 3.5, h: 0.25, fontSize: 9.5, color: SKY, align: 'center' });
}

// ---------- 2 개요 ----------
{
  const s = content('01', '개요 — 무엇을 만들었나', '개요');
  T(s, '한글을 모르는 외국인 여행자가 제주에서 겪는 두 불편, 언어 장벽과 낯선 지리를 줄이는 여행 안내 서비스입니다. 수업 샘플 「제주 한 바퀴」의 구조(웹 · 앱 · 서버 · DB) 위에 내 주제를 더했습니다.',
    { x: 0.5, y: 1.0, w: 9, h: 0.62, fontSize: 12.5 });
  [['5', '안내 언어 (영어 · 간체 · 번체 · 일본어 + 한국어 견본)'], ['20', '명소 — 네 권역, 사진 갤러리 · 출처 표시'], ['14', '향토 음식 — 사진 49장, 언어별 재료'], ['502', '자동 테스트 (서버 131 · 웹 219 · 앱 152)']]
    .forEach(([n, l], i) => stat(s, 0.5 + i * 2.3, 1.75, 2.1, n, l));
  table(s, [
    ['항목', '내용'],
    ['서비스', '언어 고르기 · 보여 주기 카드 · 낮밤 활동 · 네 권역 명소 · 나라별 인기 · 향토 음식 · 몬딱 물어봅서 챗봇 · 개인정보 동의'],
    ['운영', '관리자 모드 /admin — 여행지 추가 · 고치기 · 숨김, 사용자 이용 정지, AI 도우미 수정안'],
    ['사용자 화면', '웹(Next.js, 휴대폰 · PC) · 앱(Flutter, 안드로이드 에뮬레이터에서 확인)'],
    ['서버 · DB · AI', 'FastAPI(Python) · Supabase(PostgreSQL · 구글 로그인) · Google Gemini(서버만 호출)'],
    ['배포', '웹 jeju-hanbakwi-bay.vercel.app · 서버 jeju-hanbakwi-api-xi.vercel.app (Vercel 서울)'],
  ], { x: 0.5, y: 2.95, w: 9, colW: [1.6, 7.4], size: 10.5 });
}

// ---------- 3 목차 ----------
{
  const s = content('02', '목차', '개요');
  const items = ['개요', '목적', '도입 배경', '아키텍처 구조', '사용한 도구와 환경', '유스케이스', '기능 흐름도', '기능 명세서', '화면 명세서', '데이터베이스 구조도', '스키마 · API 명세', '주요 기능 · 관리자 모드', '테스트와 품질', '배포 · 운영 · 수정', '한계와 다음 단계'];
  const nums = ['01', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16'];
  items.forEach((t, i) => {
    const col = Math.floor(i / 5), row = i % 5;
    const x = 0.5 + col * 3.05, y = 1.15 + row * 0.75;
    s.addShape(pres.shapes.OVAL, { x, y, w: 0.46, h: 0.46, fill: { color: ICE }, line: { color: ICE } });
    T(s, nums[i], { x, y, w: 0.46, h: 0.46, fontSize: 11, bold: true, color: NAVY, align: 'center', valign: 'middle' });
    T(s, t, { x: x + 0.6, y, w: 2.35, h: 0.46, fontSize: 13, bold: false, color: INK, valign: 'middle' });
  });
}

// ---------- 4 목적 ----------
{
  const s = content('03', '목적 — 여행자에게 쓸모 있게, 수업 구조는 지키며', '개요');
  card(s, 0.5, 1.0, 4.4, 2.15, '서비스 목적 · 한글도 길도 몰라도', ['언어를 고르면 그 언어 화면으로', '기사님 · 직원에게 휴대폰을 보여 주기만', '네 권역으로 나눠 하루 한 권역씩', '메뉴판 앞에서 향토 음식을 알아보기', '모르는 한국어는 몬딱 물어봅서 챗봇에게']);
  card(s, 5.1, 1.0, 4.4, 2.15, '교육 목적 · 수업 샘플 위에 내 주제를', ['샘플의 층(화면 → 서버 → DB)을 그대로 지키며 기능 추가', '기능 하나씩: 테스트 → 실행 → 화면 확인 → 커밋', '비밀 키는 서버에만, 화면은 서버만 부름', '확인한 것 ✅ · 못 한 것 ⏳ 을 문서로']);
  table(s, [
    ['목표', '달성 기준', '결과'],
    ['웹과 앱이 같은 내용', '웹 원본 문구 · 음식을 앱 JSON 으로 내보냄', '테스트가 JSON 최신 여부 검사, 에뮬레이터 확인'],
    ['비밀 키가 화면에 없다', 'Gemini · DB 키는 api/.env 에만', '화면은 서버 주소만 부름, 본인 키는 기기에만'],
    ['서버가 꺼져도 화면 유지', '명소 20곳을 화면에 샘플로 내장', '서버 없이도 같은 내용 + 안내 문구'],
  ], { x: 0.5, y: 3.35, w: 9, colW: [2.3, 3.3, 3.4], size: 10 });
}

// ---------- 5 도입 배경 ----------
{
  const s = content('04', '도입 배경 — 왜 필요한가', '개요');
  s.addChart(pres.charts.BAR, [{ name: '비율(%)', labels: ['중국', '대만', '일본', '그 밖'], values: [70.2, 10.4, 3.7, 15.7] }], {
    x: 0.4, y: 1.0, w: 3.9, h: 3.55, barDir: 'bar', chartColors: [CORAL, SKY, SKY, PALE], showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: '0.0"%"',
    dataLabelFontFace: FONT, dataLabelFontSize: 10, dataLabelColor: INK, catAxisLabelFontFace: FONT, catAxisLabelFontSize: 11, catAxisLabelColor: INK,
    valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, varyColors: true, catAxisOrientation: 'maxMin',
    showTitle: true, title: '2025 제주 외국인 관광객 비율', titleFontFace: FONT, titleFontSize: 12, titleColor: NAVY,
  });
  T(s, '제주도관광협회 집계를 인용한 보도. 중국 본토는 간체, 대만 · 홍콩은 번체를 써서 나눔', { x: 0.5, y: 4.6, w: 3.7, h: 0.5, fontSize: 9.5, color: MUTED });
  table(s, [
    ['문제', '이 프로젝트의 답'],
    ['한글 간판 · 메뉴를 못 읽는다', '소리 나는 대로 적은 이름 + 한글을 함께, 보여 주기 카드로 휴대폰을 내밀기만'],
    ['길 · 거리가 낯설다', '한라산을 가운데 둔 네 권역 그림, 권역별 명소, 구글 지도로 바로 연결'],
    ['기계 번역이 엉뚱하다 (몸국 → body soup)', '뜻 · 실제로 무엇인지 · 보여 줄 한국어 한 문장으로 답하는 몬딱 물어봅서 챗봇'],
    ['나라마다 관심이 다르다', '언어(나라)별 인기 추천, 다섯 언어 문구를 한 원본에서'],
  ], { x: 4.55, y: 1.05, w: 4.95, colW: [1.9, 3.05], size: 10 });
}

// ---------- 6 아키텍처 ----------
{
  const s = content('05', '아키텍처 구조 — 화면은 서버만, 서버만 DB · AI 를', '구조');
  box(s, 0.5, 1.2, 1.7, 0.75, '웹\nNext.js', { fill: ICE, bold: true, size: 11 });
  box(s, 0.5, 2.55, 1.7, 0.75, '앱\nFlutter', { fill: ICE, bold: true, size: 11 });
  box(s, 2.85, 1.7, 1.8, 1.1, '서버\nFastAPI', { fill: NAVY, color: WHITE, bold: true, size: 12 });
  box(s, 5.3, 1.1, 1.75, 0.75, 'Supabase\nPostgreSQL · 구글 로그인', { fill: ICE, size: 9.5 });
  box(s, 5.3, 2.6, 1.75, 0.75, 'Google Gemini\n몬딱 물어봅서 챗봇', { fill: ICE, size: 9.5 });
  arrow(s, 2.2, 1.58, 2.85, 2.05); arrow(s, 2.2, 2.92, 2.85, 2.5);
  arrow(s, 4.65, 2.0, 5.3, 1.5); arrow(s, 4.65, 2.5, 5.3, 2.95);
  s.addShape(pres.shapes.LINE, { x: 1.35, y: 1.95, w: 0.001, h: 0.6, line: { color: CORAL, width: 1, dashType: 'dash' } });
  T(s, '구글 로그인만 화면 → Supabase', { x: 0.3, y: 3.42, w: 2.2, h: 0.3, fontSize: 9, color: CORAL, align: 'center' });
  box(s, 0.5, 3.95, 6.55, 0.62, '웹의 원본(다섯 언어 문구 · 음식 · 권역 그림) → appData.ts → app/assets/foreigner.json → 앱이 같은 내용을 씀', { fill: 'FFF1EC', line: CORAL, size: 10 });
  bullets(s, ['비밀 키(DB · Gemini)는 서버에만', '웹과 앱이 같은 주소 — 기능은 서버에 한 번', '로그인 토큰은 서버가 다시 확인하고 그 사람 것만', '서버가 꺼져도 명소는 화면에 넣은 샘플로', '사진은 공개 라이선스만, 사진마다 출처'], { x: 7.35, y: 1.15, w: 2.2, h: 3.5, fontSize: 11 });
}

// ---------- 7 층 나누기 ----------
{
  const s = content('05', '층 나누기와 설계 패턴', '구조');
  table(s, [
    ['층', '서버 api/', '웹 web/src/', '앱 app/lib/'],
    ['들어오는 곳', 'routers/ 주소', 'app/ 화면', 'screens/ 화면'],
    ['일을 하는 곳', 'services/ (chat · chat_usage · consent)', 'hooks/ · lib/ 순수 함수', 'controllers/'],
    ['나가는 곳', 'repo.py (DB) · Gemini 호출', 'lib/api.ts', 'api/api_client.dart'],
  ], { x: 0.5, y: 1.0, w: 9, colW: [1.6, 2.6, 2.4, 2.4], size: 10.5 });
  table(s, [
    ['패턴', '어디에', '풀려는 문제'],
    ['저장소 (Repository)', 'api/repo.py', 'DB 호출을 한 파일에 — 테스트는 가짜 DB 로'],
    ['의존성 주입 (DI)', 'api/deps.py · Depends(get_current_user)', '로그인 확인 · DB 를 갈아 끼울 수 있게'],
    ['대체 모델 (Fallback)', 'api/services/chat.py', '큰 모델이 붐비면(503 · 429 · 시간 초과) 가벼운 모델로 한 번 더'],
    ['단일 원본 (Single source)', 'web/src/lib/appData.ts', '다섯 언어 문구 · 음식을 웹에서 한 번만 쓰고 앱은 JSON 으로'],
    ['순수 함수', 'lib/*.ts · foreigner_logic.dart', '줄 나누기 · 빼고 보기 같은 계산을 화면 없이 테스트'],
  ], { x: 0.5, y: 2.55, w: 9, colW: [2.2, 3.0, 3.8], size: 10 });
}

// ---------- 8 도구 ----------
{
  const s = content('06', '사용한 도구와 환경 — 모두 무료 등급', '구조');
  table(s, [
    ['구분', '도구 (버전)', '쓰임'],
    ['웹', 'Next.js 16.4 · React 19.3 · Tailwind CSS 4.3 · Vitest 5', '다섯 언어 경로, 디자인 토큰, 테스트'],
    ['앱', 'Flutter 3.50 · supabase_flutter · flutter_secure_storage · url_launcher', '안드로이드 앱, 로그인, 본인 키 보관, 구글 지도 열기'],
    ['서버', 'FastAPI · Uvicorn · supabase-py · httpx', 'API, 자동 문서(/docs), Gemini 호출'],
    ['DB · 인증', 'Supabase (PostgreSQL) · Google OAuth', '명소 · 사용 기록 · 동의 기록, 구글 로그인'],
    ['AI', 'Google Gemini (gemini-3.8-flash → 3.5-flash-lite 대체)', '몬딱 물어봅서 챗봇'],
    ['데이터 · 사진', '한국관광공사 TourAPI · 포토코리아 · 위키미디어 공용', '명소 · 음식 사진(공공누리 · CC, 출처 표시)'],
    ['배포', 'Vercel (서울 icn1) · Supabase (서울)', '웹 · 서버 공개 주소'],
    ['개발', 'VS Code · Android Studio 에뮬레이터 · Git · GitHub · Claude Code', '작성 · 실행 · 기록'],
  ], { x: 0.5, y: 1.0, w: 9, colW: [1.3, 4.4, 3.3], size: 10 });
}

// ---------- 9 도구 화면 ----------
{
  const s = content('06', '도구 화면 — 자동 API 문서와 검사 결과', '구조');
  img(s, 'w_api_docs', 0.5, 1.0, 5.4, 3.4, 'FastAPI 가 자동으로 만드는 API 문서 (배포 서버 /docs)');
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.15, y: 1.0, w: 3.35, h: 3.85, rectRadius: 0.06, fill: { color: NAVY }, line: { color: NAVY } });
  const lines = [
    ['$ python -m pytest -q', SKY], ['131 passed', WHITE], ['', WHITE],
    ['$ npm test', SKY], ['Tests  219 passed (219)', WHITE], ['', WHITE],
    ['$ flutter test', SKY], ['+152: All tests passed!', WHITE], ['', WHITE],
    ['$ flutter analyze', SKY], ['오류 · 경고 0', WHITE], ['', WHITE],
    ['$ curl …/health', SKY], ['{"status":"ok"}', WHITE],
  ];
  s.addText(lines.map(([t, c], i) => ({ text: t || ' ', options: { color: c, breakLine: i < lines.length - 1 } })),
    { isTextBox: true, x: 6.35, y: 1.15, w: 3.0, h: 3.6, fontFace: 'Courier New', fontSize: 10.5, valign: 'top', margin: 0 });
}

// ---------- 10 유스케이스 ----------
{
  const s = content('07', '유스케이스 — 둘러보기는 로그인 없이, 챗봇만 로그인', '구조');
  const actor = (x, y, label) => {
    s.addShape(pres.shapes.OVAL, { x: x + 0.35, y, w: 0.5, h: 0.5, fill: { color: NAVY }, line: { color: NAVY } });
    T(s, label, { x, y: y + 0.55, w: 1.2, h: 0.5, fontSize: 10.5, bold: true, color: NAVY, align: 'center' });
  };
  actor(0.5, 1.35, '외국인 여행자\n(방문자)'); actor(0.5, 3.35, '로그인 사용자');
  actor(8.3, 1.35, '운영자'); actor(8.3, 3.35, '외부 서비스\nGoogle · Gemini');
  const uc = (x, y, t, hi) => box(s, x, y, 2.05, 0.46, t, { fill: hi ? 'FFF1EC' : ICE, line: hi ? CORAL : ICE, size: 10 });
  ['언어 고르기', '보여 주기 카드', '낮 · 밤 활동', '권역별 명소 · 갤러리', '향토 음식 · 사진', '처리방침 보기'].forEach((t, i) => uc(2.15 + (i % 2) * 2.2, 1.1 + Math.floor(i / 2) * 0.58, t));
  ['구글 로그인 · 동의', '몬딱 물어봅서 챗봇 묻기', '본인 키 넣기', '동의 철회'].forEach((t, i) => uc(2.15 + (i % 2) * 2.2, 3.15 + Math.floor(i / 2) * 0.58, t, true));
  T(s, '관리자 모드 /admin\n여행지 · 사용자 관리', { x: 6.6, y: 1.25, w: 1.6, h: 0.7, fontSize: 10, color: MUTED });
  T(s, '로그인 · 답 만들기', { x: 6.6, y: 3.45, w: 1.6, h: 0.4, fontSize: 10, color: MUTED });
  T(s, '주홍 테두리 = 로그인이 필요한 유스케이스', { x: 2.15, y: 4.45, w: 4.3, h: 0.3, fontSize: 9.5, color: CORAL });
}

// ---------- 11 유스케이스 명세 ----------
{
  const s = content('07', '유스케이스 명세', '구조');
  table(s, [
    ['번호', '유스케이스', '행위자', '기본 흐름', '예외'],
    ['UC-01', '언어 고르기', '방문자', '홈 언어 카드 → /foreigner/{lang}', '모르는 언어 주소 → 404 안내'],
    ['UC-02', '기사님께 보여 주기', '방문자', '목적지 → 큰 한글 카드 · 지도 · 소리', '지도 못 불러옴 → 카드만'],
    ['UC-03', '낮 · 밤 둘러보기', '방문자', '낮/밤 → 시간 순 활동 → 지도', '—'],
    ['UC-04', '권역별 명소', '방문자', '권역 → 명소 → 자세히 · 사진 갤러리', '서버 꺼짐 → 내장 샘플 + 안내'],
    ['UC-05', '향토 음식', '방문자', '네 줄 · 단계 · 빼고 보기 → 재료 · 사진', '줄이 다 흐려지면 안내'],
    ['UC-06', '처리방침 보기', '방문자', '언어별 처리방침 화면 (로그인 없이)', '—'],
    ['UC-07', '로그인 · 동의', '로그인 사용자', '구글 로그인 → 필수 2칸 동의 → 기록', '동의 안 함 → 로그아웃'],
    ['UC-08', '몬딱 물어봅서 챗봇', '로그인 사용자', '질문 → 뜻 · 실제 · 보여 줄 문장', '하루 무료 소진 402 · 1분 5번 429 · 정지 423'],
    ['UC-09', '동의 철회', '로그인 사용자', '철회 → 챗봇 잠김, 기록은 남김', '—'],
    ['UC-10', '여행지 · 사용자 관리', '운영자(관리자)', '/admin → 추가 · 고치기 · 숨김 · 정지, AI 수정안 [적용]', '관리자 아님 403 · 로그인 풀림 401'],
  ], { x: 0.5, y: 1.0, w: 9, colW: [0.7, 1.5, 1.25, 3.0, 2.55], size: 9.5, headSize: 10 });
}

// ---------- 12~14 기능 흐름 ----------
{
  const s = content('08', '기능 흐름 ① 여행자 화면과 명소 불러오기', '흐름');
  const row = (y, items, hiIdx) => items.forEach((t, i) => {
    const x = 0.5 + i * 1.85;
    box(s, x, y, 1.6, 0.7, t, { fill: i === hiIdx ? NAVY : ICE, color: i === hiIdx ? WHITE : INK, size: 10, bold: i === hiIdx });
    if (i < items.length - 1) arrow(s, x + 1.6, y + 0.35, x + 1.85, y + 0.35);
  });
  T(s, '화면 흐름', { x: 0.5, y: 1.0, w: 3, h: 0.3, fontSize: 12, bold: true, color: CORAL });
  row(1.35, ['홈\n언어 카드 4장', '/foreigner/{lang}\n그 언어 화면', '바로 가기 칩\n5개 구역', '카드 · 사진 누르기', '자세히 창 · 갤러리'], 1);
  T(s, '명소 데이터 흐름', { x: 0.5, y: 2.4, w: 3, h: 0.3, fontSize: 12, bold: true, color: CORAL });
  row(2.75, ['화면\nhooks/', 'lib/api.ts', 'GET\n/foreigner-spots', 'repo.py', 'foreigner_spots\n(Supabase)'], 2);
  box(s, 4.2, 3.75, 5.3, 0.6, '서버에 닿지 못하면 → 화면에 넣어 둔 같은 모양의 명소 20곳 + "샘플을 보여 드리고 있어요" 안내', { fill: 'FFF1EC', line: CORAL, size: 10 });
  arrow(s, 1.3, 3.45, 1.3, 4.05, CORAL); arrow(s, 1.3, 4.05, 4.2, 4.05, CORAL);
}
{
  const s = content('08', '기능 흐름 ② 몬딱 물어봅서 챗봇 — 로그인 · 동의 · 한도 · 대체 모델', '흐름');
  const steps = ['구글 로그인\n(화면 → Supabase)', '동의했나?\nGET /me/consent', '질문\nPOST /chat', '서버 검사\n동의 · 정지\n1분 5 · 하루 30', 'Gemini\n답 만들기', '답 + 남은 횟수'];
  steps.forEach((t, i) => {
    const x = 0.5 + i * 1.53;
    box(s, x, 1.3, 1.35, 1.0, t, { fill: i === 3 ? NAVY : ICE, color: i === 3 ? WHITE : INK, size: 10.5, bold: i === 3 });
    if (i < steps.length - 1) arrow(s, x + 1.35, 1.78, x + 1.53, 1.78);
  });
  const fail = [['동의 없음 · 이용 정지', '403 동의 카드 · 423 정지 안내'], ['1분 5번 넘음', '429 → 잠시 뒤'], ['오늘 무료 다 씀', '402 → 본인 키 · 내일 다시'], ['큰 모델 붐빔 · 시간 초과', '가벼운 모델로 한 번 더']];
  fail.forEach(([a, b], i) => {
    const x = 0.5 + i * 2.27;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.75, w: 2.1, h: 0.85, rectRadius: 0.06, fill: { color: 'FFF1EC' }, line: { color: CORAL, width: 1 } });
    T(s, a, { x: x + 0.12, y: 2.82, w: 1.9, h: 0.3, fontSize: 10.5, bold: true, color: CORAL });
    T(s, b, { x: x + 0.12, y: 3.15, w: 1.9, h: 0.35, fontSize: 10.5 });
  });
  bullets(s, ['본인 Gemini 키는 기기에만 두고 물을 때만 서버로 — 서버는 저장 · 기록하지 않음', '사용 · 동의 기록은 서버(비밀 키)만 읽고 씀, 화면은 표를 직접 못 읽음 (RLS)'], { x: 0.5, y: 3.9, w: 9, h: 0.9, fontSize: 11 });
}
{
  const s = content('08', '기능 흐름 ③ 한 원본, 두 화면 — 문구와 사진', '흐름');
  box(s, 0.5, 1.15, 2.4, 1.5, '웹의 원본\ni18n 다섯 언어 · jejuFoods.ts\njejuZones.ts · 권역 그림', { fill: ICE, size: 10.5 });
  box(s, 3.5, 1.5, 1.9, 0.8, 'appData.ts\n(테스트가 만들고 검사)', { fill: NAVY, color: WHITE, size: 10 });
  box(s, 6.0, 1.15, 3.5, 1.5, 'app/assets/foreigner/foreigner.json\n→ 앱이 같은 문구 · 음식 · 그림', { fill: ICE, size: 10.5 });
  arrow(s, 2.9, 1.9, 3.5, 1.9); arrow(s, 5.4, 1.9, 6.0, 1.9);
  box(s, 0.5, 3.1, 2.4, 1.2, '사진 고르기\n포토코리아 API · 위키미디어\n· TourAPI', { fill: ICE, size: 10 });
  box(s, 3.5, 3.3, 1.9, 0.8, '가로 960px\n(변경 금지는 그대로)', { fill: NAVY, color: WHITE, size: 10 });
  box(s, 6.0, 3.1, 3.5, 1.2, 'web/public · app/assets 에 같은 파일\n화면마다 저작자 · 라이선스 · 원본 링크\ndocs/photo-credits.md 235줄', { fill: ICE, size: 10 });
  arrow(s, 2.9, 3.7, 3.5, 3.7); arrow(s, 5.4, 3.7, 6.0, 3.7);
  T(s, '웹을 고치고 JSON 을 다시 만들지 않으면 테스트가 실패 — 앱이 뒤처지지 않게', { x: 0.5, y: 4.55, w: 9, h: 0.3, fontSize: 10.5, italic: true, color: MUTED });
}

{
  const s = content('08', '기능 흐름 ④ 관리자 모드 — 권한은 서버가, AI 는 수정안만', '흐름');
  T(s, '권한 확인', { x: 0.5, y: 1.0, w: 3, h: 0.3, fontSize: 12, bold: true, color: CORAL });
  const row = (y, items, hiIdx, w = 1.6, gap = 1.85) => items.forEach((t, i) => {
    const x = 0.5 + i * gap;
    box(s, x, y, w, 0.7, t, { fill: i === hiIdx ? NAVY : ICE, color: i === hiIdx ? WHITE : INK, size: 10, bold: i === hiIdx });
    if (i < items.length - 1) arrow(s, x + w, y + 0.35, x + gap, y + 0.35);
  });
  row(1.35, ['상단 🔒 관리자\n(누구에게나 보임)', '/admin\n구글 로그인', 'GET /me\nis_admin ?', '서버가 확인\nADMIN_EMAILS', '관리 화면\n탭 셋'], 3);
  T(s, '401 → 다시 로그인 · 관리자 아님 → 403 안내', { x: 0.5, y: 2.1, w: 9, h: 0.25, fontSize: 9.5, color: CORAL });
  T(s, 'AI 도우미', { x: 0.5, y: 2.45, w: 3, h: 0.3, fontSize: 12, bold: true, color: CORAL });
  row(2.8, ['관리자가 글로 지시', 'POST /admin/ai\n/proposals', 'Gemini (서버 키)\n수정안 JSON', '서버 규칙으로 거름\n(못 쓰는 안은 dropped)', '카드마다\n[적용] · [버리기]'], 3);
  box(s, 0.5, 3.8, 4.35, 0.95, '[적용]을 누를 때만 기존 POST · PATCH /admin/… 로 저장\nAI 는 저장하지 않고, 사진 칸 · 숨김 칸을 건드리지 못함', { fill: 'FFF1EC', line: CORAL, size: 10 });
  box(s, 5.15, 3.8, 4.35, 0.95, '지우는 주소는 없음 — 여행지는 숨김, 사용자는 이용 정지\n둘 다 되돌릴 수 있음 (찜 · 일정 · 챗봇 기록이 가리키고 있어서)', { fill: ICE, size: 10 });
}

// ---------- 15~16 기능 명세 ----------
const FH = ['번호', '기능', '입력', '처리', '출력'];
{
  const s = content('09', '기능 명세서 (1/3)', '명세');
  table(s, [FH,
    ['F-01', '언어별 여행자 화면', '언어 코드', '다섯 언어 문구 · 사진 · 구역 순서', '그 언어의 화면'],
    ['F-02', '보여 주기 카드', '목적지 · 문장', '큰 한글 · 한국어로 읽기 · 지도', '화면 가득 카드'],
    ['F-03', '낮 · 밤 활동', '낮 / 밤', '시간 순 목록, 활동별 지도', '타임라인'],
    ['F-04', '네 권역 명소', '권역', 'GET /foreigner-spots, 권역 거르기, 실패 시 내장 샘플', '명소 카드 20'],
    ['F-05', '명소 자세히 · 갤러리', '명소 slug', '사진 여러 장 · 출처 · 요금 · 머무는 시간(샘플)', '창 · 아래 창(앱)'],
    ['F-06', '나라별 인기 추천', '언어', '나라별 체험 · 음식 추천', '카드 줄'],
    ['F-07', '향토 음식', '빼고 볼 표시', '언제 먹나 4줄 · 쉬운 단계부터 · 흐리게', '카드 14 + 재료'],
    ['F-08', '음식 사진 갤러리', '음식', '대표 + 최대 4장, 사진마다 출처', '사진 창'],
  ], { x: 0.5, y: 1.0, w: 9, colW: [0.7, 1.75, 1.3, 3.6, 1.65], size: 10 });
}
{
  const s = content('09', '기능 명세서 (2/3)', '명세');
  table(s, [FH,
    ['F-09', '구글 로그인', '구글 계정', 'Supabase Auth, 서버가 토큰 주인 확인', '로그인 상태'],
    ['F-10', '개인정보 동의', '필수 동의 2칸', '버전과 함께 기록, 철회 시각 남김', 'GET · POST · DELETE /me/consent'],
    ['F-11', '몬딱 물어봅서 챗봇', '질문 · 지난 대화 · 언어', '동의 → 한도 → Gemini → 대체 모델', '뜻 · 실제 · 보여 줄 문장'],
    ['F-12', '무료 횟수 · 본인 키', '토큰 (+ 본인 키)', '하루 30번(한국 0시) · 1분 5번 · 서버 하루 500, 숫자는 환경변수', 'GET /chat/usage'],
    ['F-13', '처리방침 화면', '언어', '로그인 없이, 서버 안 부름', '/foreigner/{lang}/privacy'],
    ['F-14', '앱 데이터 내보내기', '웹 원본', 'appData.ts → foreigner.json, 테스트가 최신 확인', '앱 문구 · 음식 · 그림'],
    ['F-15', '사진 출처 표시', '—', '사진마다 저작자 · 라이선스, 누르면 원본', '사진 아래 한 줄'],
  ], { x: 0.5, y: 1.0, w: 9, colW: [0.7, 1.75, 1.55, 3.1, 1.9], size: 10 });
}

{
  const s = content('09', '기능 명세서 (3/3) — 관리자 모드 · 운영 (12-07)', '명세');
  table(s, [FH,
    ['F-16', '여행지 관리', '외국인 명소 · 탐색 관광지', '추가(필수 칸 · 선택지 · slug 겹치면 409) · 고치기(보낸 칸만) · 숨김 · 되돌리기', 'POST · PATCH /admin/…'],
    ['F-17', '사용자 이용 정지', '이메일 일부', '검색 · 정지 · 해제, 정지 계정은 챗봇만 423 (자기 자신 정지 400)', 'GET · PATCH /admin/users'],
    ['F-18', '관리자 AI 도우미', '글 지시 (500자)', 'Gemini 수정안 → 서버 규칙으로 거름, 저장 안 함, 사진 칸 못 건드림', '수정안 카드 · 확인 필요'],
    ['F-19', '커서 더 보기', 'next_cursor', '관리자 목록 · 탐색 목록/검색을 20개씩, 겹침 · 빠짐 없이', "{ items, next_cursor } · '더 보기'"],
    ['F-20', '관리자 메뉴 칸', '—', '넓은 화면 한국어 상단 메뉴 끝, 권한은 서버, 401 이면 다시 로그인', '🔒 관리자 → /admin'],
    ['F-21', '챗봇 하루 한도', '서버 환경변수', 'CHAT_FREE_PER_DAY 30 · CHAT_PER_MINUTE 5 · CHAT_SERVER_PER_DAY 500', '화면 문구엔 숫자 없음'],
  ], { x: 0.5, y: 1.0, w: 9, colW: [0.7, 1.55, 1.55, 3.4, 1.8], size: 10 });
  T(s, '관리자는 서버 환경변수 ADMIN_EMAILS 에 적힌 구글 계정 — 화면은 칸을 보여 주기만, 막는 것은 서버', { x: 0.5, y: 4.6, w: 9, h: 0.3, fontSize: 10, italic: true, color: MUTED });
}

// ---------- 17 화면 명세 ----------
{
  const s = content('10', '화면 명세서', '명세');
  table(s, [
    ['번호', '화면', '경로 (웹) / 앱', '구성 요소', '동작'],
    ['S-01', '홈 · 언어 고르기', '/ · 앱 첫 탭', '언어 카드 4, 관광객 비율, 불편 갈래', '카드 → 그 언어 화면'],
    ['S-02', '여행자 화면', '/foreigner/{lang}', '첫머리 배너 · 바로 가기 칩 · 인기 · 보여 주기 · 낮밤 · 권역 · 음식', '칩 → 그 구역으로 내려감'],
    ['S-03', '명소 자세히', '창 (앱: 아래 창)', '사진 갤러리 · 세 가지 이름 · 요금 · 시간 · 지도 링크', '넘기기 · 작은 사진 · 출처'],
    ['S-04', '음식 사진 창', '창 (앱: 아래 창)', '대표 + 갤러리 · 이름 · 소리 · 재료', '넘기기 · 닫기'],
    ['S-05', '몬딱 물어봅서', '떠 있는 단추 → 창', '로그인 · 동의 카드 · 무료 횟수 · 본인 키 · 대화', '보기 질문 · 이어 묻기'],
    ['S-06', '처리방침', '/foreigner/{lang}/privacy', '수집 항목 · 목적 · 기간 · 위탁 · 문의처', '로그인 없이 보기'],
    ['S-07', '한국어 견본', '/foreigner', '불편 · 아이디어 보드 + 같은 여행자 화면', '갈래 고르기 · 카드 넘기기'],
    ['S-08', '관리자 (웹만)', '/admin · 상단 🔒 관리자', '탭 셋 · AI 도우미 · 검색 · 숨김 거르기 · 더 보기', '추가 · 고치기 · 숨김 · 정지'],
  ], { x: 0.5, y: 1.0, w: 9, colW: [0.65, 1.45, 1.8, 3.3, 1.8], size: 9, headSize: 10 });
}

// ---------- 18~20 화면 캡처 ----------
{
  const s = content('10', '화면 — 웹 (넓은 화면 1280px, 배포 사이트)', '화면');
  const list = [['w_home', 'S-01 여권 홈 · 언어 도장'], ['w_en_hero', 'S-02 여행자 화면 (영어)'], ['w_en_demo', '보여 주기 카드'], ['w_en_zones', '네 권역 명소'], ['w_en_foods', '향토 음식'], ['w_en_chat', 'S-05 몬딱 물어봅서']];
  list.forEach(([n, c], i) => img(s, n, 0.5 + (i % 3) * 3.07, 1.0 + Math.floor(i / 3) * 2.08, 2.86, 1.72, c));
}
{
  const s = content('10', '화면 — 웹 (휴대폰 폭 390px, 배포 사이트)', '화면');
  const list = [['p_zh_hero', '간체 · 첫머리'], ['p_zh_demo', '간체 · 보여 주기'], ['p_zh_zones', '간체 · 네 권역'], ['p_zh_foods', '간체 · 향토 음식'], ['p_zht_chat', '번체 · 몬딱 물어봅서']];
  list.forEach(([n, c], i) => img(s, n, 0.5 + i * 1.84, 1.0, 1.66, 3.75, c));
}
{
  const s = content('10', '화면 — 앱 (안드로이드 에뮬레이터, 배포 서버 빌드)', '화면');
  const list = [['a1', 'S-01 여권 홈'], ['app_en_top', 'S-02 여행자 화면'], ['app_en_zones', '네 권역'], ['app_en_spot', 'S-03 명소 아래 창'], ['app_newfoods2', 'S-04 음식 아래 창']];
  list.forEach(([n, c], i) => img(s, n, 0.5 + i * 1.84, 1.0, 1.66, 3.75, c));
}

{
  const s = content('10', '화면 — 관리자 모드 (배포 사이트 · 이메일 가림)', '화면');
  const list = [['w_admin', 'S-08 외국인 명소 탭 · AI 도우미'], ['w_admin_users', '사용자 탭 — 이메일 검색 · 이용 정지'], ['w_explore_menu', '상단 메뉴 끝 🔒 관리자'], ['w_admin_more', "탐색 관광지 탭 — '더 보기'"]];
  list.forEach(([n, c], i) => img(s, n, 0.5 + (i % 2) * 4.6, 1.0 + Math.floor(i / 2) * 2.08, 4.4, 1.72, c));
}

// ---------- 21 DB 구조도 ----------
{
  const s = content('11', '데이터베이스 구조도 — 내 주제의 표 셋, 보안은 두 겹', 'DB');
  const tbl = (x, y, w, name, cols, hi) => {
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 0.36, fill: { color: hi ? CORAL : NAVY }, line: { color: hi ? CORAL : NAVY } });
    T(s, name, { x: x + 0.1, y, w: w - 0.2, h: 0.36, fontSize: 11, bold: true, color: WHITE, valign: 'middle' });
    s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.36, w, h: cols.length * 0.24 + 0.12, fill: { color: ICE }, line: { color: LINE } });
    T(s, cols.join('\n'), { x: x + 0.1, y: y + 0.42, w: w - 0.2, h: cols.length * 0.24, fontSize: 9.5, fontFace: 'Courier New', color: INK });
  };
  tbl(0.5, 1.05, 2.2, 'auth.users', ['id (uuid)', 'email · 이름', '(Supabase 관리)']);
  tbl(3.2, 1.05, 2.3, 'chat_usage', ['id', 'user_id → users', "key_source 'server'|'user'", 'created_at'], true);
  tbl(3.2, 2.6, 2.3, 'privacy_consents', ['id', 'user_id → users', 'version', 'agreed_at', 'withdrawn_at'], true);
  tbl(0.5, 2.6, 2.2, 'foreigner_spots', ['slug (유일)', 'ko · roman · en', 'zh · zht · ja', 'area · kind · gallery', '…']);
  arrow(s, 2.7, 1.35, 3.2, 1.35, CORAL); arrow(s, 2.7, 1.55, 3.2, 2.95, CORAL);
  T(s, '수업 원본 표 spots · favorites · trips 는 그대로 (관리자용 표는 다음 장)', { x: 0.5, y: 4.55, w: 5, h: 0.3, fontSize: 9.5, color: MUTED });
  card(s, 6.0, 1.05, 3.5, 1.15, 'RLS 로 화면 접근 막기', ['공개 키로는 못 읽음 — 서버(비밀 키)만'], { size: 10.5 });
  card(s, 6.0, 2.35, 3.5, 1.15, '모든 질의에 user_id', ['토큰으로 확인한 사람의 기록만'], { size: 10.5 });
  card(s, 6.0, 3.65, 3.5, 1.15, '지우지 않고 남기는 동의', ['철회는 시각만 적고, 계정 지우면 함께 삭제'], { size: 10.5 });
}

{
  const s = content('11', '데이터베이스 — 관리자 모드 (013_admin.sql)', 'DB');
  const tbl = (x, y, w, name, cols, hi) => {
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 0.36, fill: { color: hi ? CORAL : NAVY }, line: { color: hi ? CORAL : NAVY } });
    T(s, name, { x: x + 0.1, y, w: w - 0.2, h: 0.36, fontSize: 11, bold: true, color: WHITE, valign: 'middle' });
    s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.36, w, h: cols.length * 0.24 + 0.12, fill: { color: ICE }, line: { color: LINE } });
    T(s, cols.join('\n'), { x: x + 0.1, y: y + 0.42, w: w - 0.2, h: cols.length * 0.24, fontSize: 9.5, fontFace: 'Courier New', color: INK });
  };
  tbl(0.5, 1.05, 2.2, 'auth.users', ['id (uuid)', 'email']);
  tbl(3.2, 1.05, 2.5, 'profiles (새 표)', ['no  가입 순서 (커서)', 'id → users (유일)', 'email', 'suspended  이용 정지', 'created_at'], true);
  tbl(3.2, 2.95, 2.5, 'admin_users (보기)', ['profiles 의 칸 +', 'chat_count (chat_usage 수)'], true);
  tbl(0.5, 2.95, 2.2, 'spots · foreigner_spots', ['… 그대로', '+ hidden (bool)']);
  arrow(s, 2.7, 1.4, 3.2, 1.4, CORAL);
  T(s, '가입하면 트리거(handle_new_user)가 profiles 에 한 줄 — 이미 가입한 사람도 한 번에 채움', { x: 0.5, y: 4.2, w: 5.3, h: 0.5, fontSize: 9.5, color: MUTED });
  card(s, 6.0, 1.05, 3.5, 1.15, '숨김 = 지우지 않기', ['공개 주소는 hidden 인 곳을 빼고 줌'], { size: 10.5 });
  card(s, 6.0, 2.35, 3.5, 1.15, '화면은 못 읽는 표', ['RLS · 권한 회수 — 서버(비밀 키)만'], { size: 10.5 });
  card(s, 6.0, 3.65, 3.5, 1.15, '관리자 목록은 DB 밖', ['서버 환경변수 ADMIN_EMAILS'], { size: 10.5 });
}

// ---------- 22 스키마 ----------
{
  const s = content('12', '스키마 — foreigner_spots · 사용 · 동의 기록', 'DB');
  table(s, [
    ['칸', '자료형', '설명'],
    ['slug', 'text 유일', '주소에 쓰는 영문 이름 (seongsan)'],
    ['ko · roman · en', 'text', '한글 · 소리 나는 대로 · 영어 이름'],
    ['zh · zht · ja (+ blurb_*)', 'text', '언어별 이름과 한 줄 소개'],
    ['area · kind', 'text', '네 권역 · 갈래(바다 · 오름 · 폭포 …)'],
    ['lat · lng · map_query', 'double · text', '지도 핀 · 지도 검색어'],
    ['free · indoor · stay_minutes', 'bool · int', '입장료 · 실내 · 머무는 시간 (샘플 값)'],
    ['image_* · gallery', 'text · jsonb', '대표 사진 · 갤러리(저작자 · 원본 포함)'],
    ['hidden (013)', 'bool', '관리자가 숨긴 곳 — 공개 목록에서 빠짐'],
  ], { x: 0.5, y: 1.0, w: 5.25, colW: [1.95, 1.05, 2.25], size: 8.5, headSize: 9.5 });
  table(s, [
    ['표 · 칸', '설명'],
    ['chat_usage.key_source', "'server'(무료 횟수) · 'user'(본인 키)"],
    ['chat_usage.created_at', '1분 5번 · 하루 30번 · 서버 하루 500 을 셈 (색인)'],
    ['privacy_consents.version', '동의서 버전 2026-12-04'],
    ['privacy_consents.withdrawn_at', '비어 있으면 유효한 동의'],
  ], { x: 5.95, y: 1.0, w: 3.55, colW: [2.05, 1.5], size: 8.5, headSize: 9.5 });
  T(s, '마이그레이션 001 ~ 013 을 번호 순서대로 SQL Editor 에서 실행 (003 ~ 013 이 내 주제)', { x: 5.95, y: 3.75, w: 3.55, h: 0.7, fontSize: 10, italic: true, color: MUTED });
}

// ---------- 23 API 명세 ----------
{
  const s = content('12', 'API 명세 ① 웹과 앱이 함께 쓰는 약속', 'DB');
  table(s, [
    ['방법', '주소', '로그인', '설명', '주요 응답'],
    ['GET', '/health', '—', '살아 있는지', '{ status }'],
    ['GET', '/foreigner-spots', '—', '외국인 여행자용 명소 20곳', '{ items, total }'],
    ['GET', '/foreigner-spots/{slug}', '—', '명소 한 곳', 'ForeignerSpot · 404'],
    ['POST', '/chat', '필요 + 동의', '몬딱 물어봅서 (본인 키 머리글)', '{ reply, free_left }'],
    ['GET', '/chat/usage', '필요', '오늘 남은 무료 횟수', '{ free_total, free_left }'],
    ['GET', '/me', '필요', '로그인 · 관리자 · 정지 여부', '{ is_admin, suspended }'],
    ['GET · POST · DEL', '/me/consent', '필요', '동의 확인 · 기록 · 철회', '{ version, agreed }'],
    ['GET', '/meta · /spots · /spots/{id}', '—', '탐색 관광지 (검색 · 커서)', '{ items, next_cursor }'],
  ], { x: 0.5, y: 1.0, w: 9, colW: [1.35, 2.2, 1.1, 2.3, 2.05], size: 9, headSize: 10 });
  T(s, '주소 · 응답 모양을 바꿀 때는 docs/api.md 를 먼저 고치고 웹과 앱을 함께 맞춤', { x: 0.5, y: 4.75, w: 9, h: 0.3, fontSize: 10, italic: true, color: MUTED });
}

{
  const s = content('12', 'API 명세 ② 관리자 /admin — 지우는 주소는 없음', 'DB');
  table(s, [
    ['방법', '주소', '설명', '주요 응답'],
    ['GET', '/admin/spots · /admin/foreigner-spots', '목록 (숨긴 곳 포함, q · hidden · cursor · size)', '{ items, next_cursor }'],
    ['POST', '/admin/spots · /admin/foreigner-spots', '추가 (같은 slug 는 409)', '201 만든 한 곳'],
    ['PATCH', '/admin/spots/{id} · /admin/foreigner-spots/{id}', '고치기 · 숨김 · 되돌리기 (보낸 칸만)', '고친 한 곳 · 없으면 404'],
    ['GET', '/admin/users', '이메일 일부로 검색, 최근 가입 순', '{ items, next_cursor }'],
    ['PATCH', '/admin/users/{id}', '이용 정지 · 해제 { suspended }', '고친 한 명 · 자기 자신 400'],
    ['POST', '/admin/ai/proposals', 'AI 수정안 받기 { kind, instruction } — 저장 안 함', '{ summary, proposals, dropped }'],
  ], { x: 0.5, y: 1.0, w: 9, colW: [0.8, 3.1, 3.0, 2.1], size: 9.5, headSize: 10 });
  bullets(s, ['모두 관리자만: 로그인 안 함 401 · 관리자 아님 403', '커서: 처음엔 cursor 없이, 다음부터 앞 응답의 next_cursor — 쪽 번호와 달리 숨기거나 더하는 사이에도 겹치거나 빠지지 않음'], { x: 0.5, y: 3.95, w: 9, h: 0.9, fontSize: 10.5 });
}

// ---------- 24~33 주요 기능 ----------
feature('13', '주요 기능 ① 어느 언어로 안내할까 — 여권 모양 홈', 1,
  ["여권 표지: 네이비 · 보안 물결 · 금빛 한라산 문장 · 판독 줄", "제주 말 인사 '혼저옵서예!'(어서 오세요) 말풍선", '우표 사진 위 언어별 입국 도장 — 관광객 비율 순서', '간체(중국 본토)와 번체(대만 · 홍콩)를 나눔'],
  '실측: 배포 웹 폭 1280 · 에뮬레이터 앱에서 화면 확인', (s) => { img(s, 'w_home', 3.85, 1.0, 4.0, 3.75, '배포 웹 홈 — 여권 표지'); img(s, 'a1', 8.0, 1.0, 1.5, 3.75, '앱 · 여권 홈'); });
{
  const s = content('13', "이름 바꾸기 — 제주 말 '몬딱 제주' · '몬딱 물어봅서'", '주요 기능');
  table(s, [['', '전', '후', '뜻'],
    ['서비스', '제주 한 바퀴 (수업 샘플 이름)', '몬딱 제주', "제주 말 '몬딱' = 모두 · 전부 — 제주를 몬딱"],
    ['챗봇', '한국어 도우미', '몬딱 물어봅서', "'물어봅서' = 물어보세요 — 모르는 한국어를 몬딱"],
    ['홈 인사', '어느 언어로 안내할까요?', '혼저옵서예!', "'어서 오세요' — 여권 표지 말풍선"]],
    { x: 0.5, y: 1.05, w: 9.0, colW: [1.2, 2.3, 1.9, 3.6] });
  table(s, [['언어', '서비스 이름'], ['한국어', '몬딱 제주'], ['English', 'Monttak Jeju'], ['简体中文', '济州全览'], ['繁體中文', '濟州全覽'], ['日本語', 'モンタク済州']],
    { x: 0.5, y: 2.95, w: 4.2, colW: [1.5, 2.7] });
  card(s, 5.0, 2.95, 4.5, 2.05, '바꾼 곳', ['웹 · 앱 brand 파일 한 곳 → 화면 · 탭 제목', '다섯 언어 문구 · 챗봇 창 제목', '문서 · QR · 발표 자료', "수업 샘플을 가리키는 「제주 한 바퀴」는 원본 이름이라 유지"], { size: 11 });
}
{
  const s = content('13', '여권 모양 홈 — 입국 도장 고르기 (웹 2×2 · 앱 세로)', '주요 기능');
  img(s, 'w_home_stamps', 0.5, 1.0, 5.9, 3.75, '웹 1280 — 우표 사진 4장 위 언어 도장 2×2');
  img(s, 'a1', 6.6, 1.0, 1.5, 3.75, '앱 · 표지');
  img(s, 'a_stamps', 8.15, 1.0, 1.5, 3.75, '앱 · 세로 한 장씩');
}
feature('13', '주요 기능 ② 휴대폰을 내밀기만 — 보여 주기 카드', 2,
  ['목적지 · 문장을 고르면 큰 한글 카드', "'크게 보기'로 화면 가득 — 기사님께 내밀기", '한국어로 소리 내어 읽기', '지도에서 위치 확인, 구글 지도로 열기'],
  '말을 하지 않아도 되도록 — 글자를 크게, 버튼은 셋만', (s) => { img(s, 'w_en_demo', 3.85, 1.0, 4.0, 3.75, '영어 · 넓은 화면'); img(s, 'p_zh_demo', 8.0, 1.0, 1.5, 3.75, '간체 · 휴대폰'); });
feature('13', '주요 기능 ③ 낮과 밤, 시간별로 즐기기', 3,
  ['낮 · 밤을 골라 시간 순서대로', '활동을 누르면 지도가 그곳으로', '앱은 활동마다 Google 지도 버튼', '낮 · 밤에 따라 머리 띠 색이 바뀜'],
  '앱에는 화면 안 지도 대신 구글 지도 앱으로 여는 문장을 따로 둠', (s) => img(s, 'w_en_time', 3.85, 1.0, 5.65, 3.75, '배포 웹 — 낮 활동과 지도'));
feature('13', '주요 기능 ④ 네 권역으로 보는 명소 20', 4,
  ['한라산을 가운데 둔 그림 — 제주시 · 서귀포 · 동부 · 서부', '권역을 누르면 그 권역 명소만', '자세히: 사진 갤러리(넘기기 · 작은 사진 · 사진마다 출처)', '서버 /foreigner-spots, 꺼지면 내장 샘플'],
  '요금 · 머무는 시간은 수업용 샘플 값', (s) => { img(s, 'w_en_zones', 3.85, 1.0, 2.75, 3.75, '권역 그림'); img(s, 'w_en_spot', 6.75, 1.0, 2.75, 3.75, '성산일출봉 자세히 · 1 / 4'); });
feature('13', '주요 기능 ⑤ 이 나라 여행자에게 인기', 5,
  ['언어(나라)마다 다른 추천 체험 · 음식', '그 나라 여행 안내서 · 후기에 자주 나오는 곳', '명소 20곳에 없는 추천은 공개 사진(CC0)', '앱도 같은 데이터(JSON)'],
  null, (s) => { img(s, 'w_en_popular', 3.85, 1.0, 4.0, 3.75, '영어권 인기'); img(s, 'emu_ja', 8.0, 1.0, 1.5, 3.75, '앱 · 일본어'); });
feature('13', '주요 기능 ⑥ 제주 향토 음식 14가지', 6,
  ['언제 먹나 네 줄: 아침 · 한 끼 · 나눠 먹기 · 간식', '줄 안은 쉬운 단계부터 (5 · 5 · 4)', '매움 · 날것 · 돼지고기 · 해산물 빼고 보기 → 흐리게', '소리 나는 대로 적은 이름 + 한글, 누르면 언어별 재료'],
  '12-04 해물뚝배기 · 보말칼국수 · 성게미역국 · 고등어회를 더함', (s) => { img(s, 'w_en_foods', 3.85, 1.0, 4.0, 3.75, '영어 · 넓은 화면'); img(s, 'p_zh_foods', 8.0, 1.0, 1.5, 3.75, '간체 · 휴대폰'); });
feature('13', '주요 기능 ⑦ 음식 사진 갤러리 — 출처까지', 7,
  ['12가지 음식에 대표 + 최대 4장', '한국관광공사 포토코리아 API(공공누리 1유형) · 위키미디어 · TourAPI', '사진마다 저작자 · 라이선스 · 원본 링크', '음식 사진 49장, 출처는 docs/photo-credits.md'],
  '변경 금지(공공누리 3유형) 사진은 받은 그대로', (s) => { img(s, 'w_en_foodphotos', 3.85, 1.0, 4.0, 3.75, '고등어회 사진 창 1 / 5'); img(s, 'p_ja_foodphotos', 8.0, 1.0, 1.5, 3.75, '일본어 · 해물뚝배기'); });
feature('13', '주요 기능 ⑧ 몬딱 물어봅서 챗봇', 8,
  ['글자 그대로 옮기지 않고: 한글 · 로마자 → 뜻 → 실제로 무엇인지 → 보여 줄 한국어 한 문장', '답 언어 en · zh · zht · ja · ko', 'Gemini 는 서버만, 붐비면 가벼운 모델로', '구글 로그인 후 하루 30번 무료(한국 0시에 다시), 그 뒤 본인 키'],
  '실측: 몸국 · 한라산 · 오메기떡 답 3~8초. AI 답은 틀릴 수 있다고 화면에 안내', (s) => { img(s, 'w_en_chat_daily', 3.85, 1.0, 4.0, 3.75, '영어 · 로그인 뒤 — 오늘 남은 무료 30'); img(s, 'p_zht_chat', 8.0, 1.0, 1.5, 3.75, '번체 · 휴대폰 폭'); });
feature('13', '주요 기능 ⑨ 개인정보 처리방침 · 동의', 9,
  ['처리방침 다섯 언어 (로그인 없이)', '첫 로그인 뒤 필수 2칸 동의 — 안 하면 로그아웃', '동의는 버전 · 시각과 함께 DB, 철회해도 기록', '동의가 없으면 403, 이용 정지 계정은 423 으로 막음'],
  '진짜 구글 로그인으로 철회 → 동의 → 질문 흐름 확인 (앱)', (s) => { img(s, 'w_en_privacy', 3.85, 1.0, 4.0, 3.75, '영어 처리방침'); img(s, 'app_en_chat', 8.0, 1.0, 1.5, 3.75, '앱 · 몬딱 물어봅서 창'); });
feature('13', '주요 기능 ⑩ 같은 서버 · 같은 원본을 쓰는 앱', 10,
  ['서버 주소를 그대로 — 서버 코드는 하나', '문구 · 음식 · 권역 그림은 웹 원본 JSON', '정지 계정은 웹과 같은 안내(423), 로그인 때마다 계정 고르기', '상태는 컨트롤러로 나눠 화면 없이 테스트'],
  '배포 서버용으로 빌드해 에뮬레이터에서 확인', (s) => { img(s, 'app_en_top', 3.85, 1.0, 1.75, 3.75, '여행자 화면'); img(s, 'app_en_zones', 5.75, 1.0, 1.75, 3.75, '네 권역'); img(s, 'app_newfoods2', 7.65, 1.0, 1.75, 3.75, '음식 아래 창'); });

feature('13', '주요 기능 ⑪ 관리자 모드 — 여행지와 사용자를 화면에서', 11,
  ['탭 셋: 외국인 명소 · 탐색 관광지 · 사용자', '추가 · 고치기(바뀐 칸만) · 숨김 · 되돌리기 — 지우지 않음', '사용자 이메일 검색 · 이용 정지 / 해제 — 정지는 챗봇만 막음(423)', '관리자는 서버 환경변수 ADMIN_EMAILS (웹만)'],
  '실측: 배포 사이트에 관리자 구글 계정으로 로그인해 캡처, 이메일은 가림', (s) => img(s, 'w_admin', 3.85, 1.0, 5.65, 3.75, '외국인 명소 탭 — 고치기 · 숨기기 · 새 명소'));
feature('13', '주요 기능 ⑫ 관리자 AI 도우미 — 고르는 것은 사람', 12,
  ['글로 지시 → Gemini(서버 키)가 수정안', '서버가 추가 · 고치기와 같은 규칙으로 거름 — 없는 곳 · 틀린 선택지는 뺌', '카드마다 바뀌기 전 → 후, [적용] · [버리기]', "AI 는 저장 안 함 · 사진 칸 못 건드림 · 주소 · 좌표 · 소개는 '확인 필요'"],
  "실측: '만장굴 한 줄 소개를 더 생생하게' → 고치기 안 1개 ([버리기]를 눌러 저장하지 않음)", (s) => img(s, 'w_admin_ai', 3.85, 1.0, 5.65, 3.75, '탐색 관광지 탭 — 수정안 카드'));
feature('13', "주요 기능 ⑬ 커서로 '더 보기' · 상단 관리자 칸", 13,
  ['관리자 목록 · 탐색 목록/검색이 { items, next_cursor }', "20개씩 받고 '더 보기'로 이어 받기 — 끝이면 단추가 사라짐", '검색어 · 테마는 서버가 거름 (전에는 68곳을 다 받아 화면에서)', '넓은 화면 상단 메뉴 끝 🔒 관리자 — 휴대폰 하단 탭 · 외국어 화면엔 없음'],
  '실측: 배포 /explore 총 68곳 중 20 → 40곳, 관리자 탐색 관광지 20곳 + 더 보기', (s) => img(s, 'w_explore_more', 3.85, 1.0, 5.65, 3.75, "배포 /explore — 끝에 '더 보기', 위쪽 메뉴 끝 🔒 관리자"));
{
  const s = content('13', '주요 기능 ⑭ 챗봇 무료 횟수 — 평생 3번에서 하루 30번으로', '주요 기능');
  table(s, [
    ['한도', '전 (12-04)', '지금 (12-07)', '환경변수'],
    ['계정마다 무료', '평생 3번', '하루 30번 · 한국 0시에 다시', 'CHAT_FREE_PER_DAY'],
    ['1분에', '6번', '5번 (본인 키도)', 'CHAT_PER_MINUTE'],
    ['서버 전체', '—', '하루 500번 (비용 안전장치)', 'CHAT_SERVER_PER_DAY'],
  ], { x: 0.5, y: 1.0, w: 5.0, colW: [0.95, 0.75, 1.55, 1.75], size: 8.5, headSize: 9 });
  bullets(s, ['화면 문구에서 숫자를 빼고 서버가 준 남은 횟수만 표시 — 숫자는 서버 설정만으로 바꿈', '다 쓰면 402 → 본인 키 넣기 · 내일 다시 채워진다는 안내', '실측: 배포 사이트 · 앱 에뮬레이터에서 Free questions left today: 30'], { x: 0.5, y: 2.75, w: 5.0, h: 2.0, fontSize: 11 });
  img(s, 'w_en_chat_daily', 5.75, 1.0, 3.75, 3.75, '영어 화면 · 로그인 뒤 도우미 창');
}

// ---------- 시연 영상 (12-07 새 이름 · 여권 홈으로 다시 녹화) ----------
{
  const s = content('13', '시연 영상 — 배포 사이트를 그대로 녹화 (2분 53초)', '주요 기능');
  T(s, '장면 순서', { x: 0.5, y: 1.05, w: 3.1, h: 0.3, fontSize: 12, bold: true, color: CORAL });
  bullets(s, ['여권 표지 · 입국 도장으로 언어 고르기', '영어 화면 → 인기 · 보여 주기 카드 · 낮밤', '네 권역 · 성산일출봉 → 향토 음식 · 사진', '몬딱 물어봅서(하루 30번) → 일본어 → 처리방침', "탐색 '더 보기' → 관리자 화면 → AI 도우미 → 사용자 검색"], { x: 0.5, y: 1.42, w: 3.1, h: 2.8, fontSize: 11 });
  T(s, '해설 음성 · 자막 포함, 관리자 장면은 이메일을 가리고 [버리기]만 누름. PDF 에서는 첫 장면만 보이니 portfolio/jeju_intro.mp4 를 여세요.', { x: 0.5, y: 4.3, w: 3.1, h: 0.75, fontSize: 10, italic: true, color: MUTED });
  const cover = 'data:image/jpeg;base64,' + fs.readFileSync(IMG + 'video_cover.jpg').toString('base64');
  // PDF 용(NOVIDEO=1)은 표지 그림만 — PDF 에 영상 15MB 가 통째로 들어가지 않게
  if (process.env.NOVIDEO) s.addImage({ path: IMG + 'video_cover.jpg', x: 3.85, y: 1.0, w: 5.65, h: 3.18, altText: '시연 영상 첫 장면' });
  else s.addMedia({ type: 'video', path: VIDEO, cover, x: 3.85, y: 1.0, w: 5.65, h: 3.18, objectName: 'intro-video' });
  s.addShape(pres.shapes.RECTANGLE, { x: 3.85, y: 1.0, w: 5.65, h: 3.18, fill: { type: 'none' }, line: { color: PALE, width: 0.75 } });
  T(s, '1280×720 · 배포 웹(jeju-hanbakwi-bay.vercel.app)을 실제 브라우저로 조작', { x: 3.75, y: 4.23, w: 5.85, h: 0.24, fontSize: 9.5, color: MUTED, align: 'center' });
}

// ---------- 34 실측 테스트 ----------
{
  const s = content('14', '실측 테스트 — 배포 서버 · 웹 · 진짜 로그인 · 앱', '품질');
  table(s, [
    ['대상', '방법', '결과'],
    ['배포 서버', '/health · /foreigner-spots · /chat 을 직접 호출', '모두 200, 챗봇 en · ja · zht · zh 답 3~8초, 동의 없으면 403'],
    ['배포 웹', '실제 브라우저 폭 375 · 1280, 다섯 언어 화면', '사진 200, 갤러리 · 음식 · 처리방침 표시, 가로 넘침 없음'],
    ['진짜 로그인', '새 구글 계정으로 웹 · 앱', '무료 3 → 2 → 1, 동의 · 철회 · 다시 동의, 본인 키 질문'],
    ['앱', '배포 서버용 빌드를 에뮬레이터에 설치', '명소 · 음식 갤러리, 몬딱 물어봅서 · 동의 카드 동작'],
    ['관리자 (12-07)', '배포 사이트에 관리자 구글 계정으로', 'AI 수정안 · 적용 · 숨김 · 되돌리기, 정지 계정은 앱에서도 정지 안내, 하루 30번 표시'],
  ], { x: 0.5, y: 1.0, w: 5.8, colW: [1.15, 2.2, 2.45], size: 9, headSize: 10 });
  img(s, 'p_zh_zones', 6.55, 1.0, 1.4, 3.3, '배포 웹 · 간체');
  img(s, 'app_en_spot', 8.1, 1.0, 1.4, 3.3, '앱 · 명소 창');
  T(s, '확인하지 못한 것: 실제 안드로이드 폰, 일부 언어(zh · zht · ko) 화면, 원어민 검토', { x: 0.5, y: 4.4, w: 5.8, h: 0.5, fontSize: 10, italic: true, color: CORAL });
}

// ---------- 35 테스트와 품질 ----------
{
  const s = content('14', '테스트와 품질', '품질');
  [['131', '서버 테스트 (pytest)'], ['219', '웹 테스트 + lint · 타입'], ['152', '앱 테스트 + analyze 오류 0']].forEach(([n, l], i) => stat(s, 0.5 + i * 2.0, 1.0, 1.9, n, l));
  T(s, '기능마다: 단위 테스트 → 로컬 실행 → 화면 확인 → CHECKLIST ✅ / ⏳ → 커밋 · 푸시', { x: 0.5, y: 2.25, w: 5.6, h: 0.5, fontSize: 11, bold: true, color: NAVY });
  table(s, [
    ['실측에서 찾은 문제', '원인과 수정'],
    ['이어 묻기가 422 로 막힘', '지난 답 길이 제한 → 질문 500자 · 지난 답 4000자'],
    ['새 AI Studio 키가 거절됨', '키에 점(.)이 들어감 → 키 규칙에 . 허용 (서버 · 웹)'],
    ['정지 계정에 동의 창이 뜸', '정지를 403 대신 423 으로 나눔 (서버 · 웹 · 앱)'],
    ['관리자 화면 401 이 되풀이됨', "로그인이 풀리면 '다시 로그인' 단추로"],
    ['이메일 검색에서 _ 가 아무 글자로', '_ 를 글자 그대로 찾게 바꿈'],
  ], { x: 0.5, y: 2.8, w: 6.0, colW: [2.5, 3.5], size: 9, headSize: 10 });
  card(s, 6.8, 1.0, 2.7, 3.85, '지킨 규칙', ['비밀 키는 api/.env 에만', '확인 안 한 것은 ✅ 대신 ⏳', '데이터 분류가 틀리면 예외표 한 줄', '새 패키지는 먼저 말하고 설치', '화면은 불러오는 중 · 없음 · 오류를 항상'], { size: 10.5 });
}

// ---------- 36 배포 · 운영 · 수정 ----------
{
  const s = content('15', '배포 · 운영 · 수정', '운영');
  card(s, 0.5, 1.0, 2.9, 2.2, '배포', ['웹 jeju-hanbakwi-bay.vercel.app', '서버 …-api-xi.vercel.app/docs', 'Vercel 서울(icn1) · Supabase 서울', '배포는 확인 뒤 사람이 지시할 때만'], { size: 10 });
  card(s, 3.55, 1.0, 2.9, 2.2, '로컬 운영', ['start.ps1 — 처음이면 설치, 서버 · 웹 켜기', 'stop.ps1 — 끄기 (저장소 폴더에서)', '로그는 .run 폴더 (git 에 안 올림)'], { size: 10 });
  card(s, 6.6, 1.0, 2.9, 2.2, '수정 — 바꾸는 곳', ['이름 · 문구 brand.ts · i18n/', '명소 · 관광지는 관리자 화면 /admin', '관리자 ADMIN_EMAILS · 챗봇 횟수 CHAT_* (서버 환경변수)', '색 globals.css · theme.dart'], { size: 10 });
  T(s, '만든 순서', { x: 0.5, y: 3.45, w: 3, h: 0.3, fontSize: 12, bold: true, color: CORAL });
  const tl = [['11-20', '수업 샘플\nstep-1 ~ 7'], ['11-30', '외국인 여행자\n아이디어 화면'], ['12-01 ~ 02', '다섯 언어 · 권역\n· 향토 음식 · 앱'], ['12-03', '몬딱 물어봅서 챗봇\n· 무료 3번 · 본인 키'], ['12-04', '갤러리 · 음식 14\n· 개인정보 동의'], ['12-07', '관리자 모드 · AI 도우미\n· 챗봇 하루 30번']];
  s.addShape(pres.shapes.LINE, { x: 0.7, y: 4.0, w: 8.6, h: 0.001, line: { color: PALE, width: 2 } });
  tl.forEach(([d, t], i) => {
    const x = 0.5 + i * 1.52;
    s.addShape(pres.shapes.OVAL, { x: x + 0.15, y: 3.88, w: 0.24, h: 0.24, fill: { color: i === 5 ? CORAL : NAVY }, line: { color: WHITE, width: 1.5 } });
    T(s, d, { x, y: 4.17, w: 1.48, h: 0.25, fontSize: 10, bold: true, color: NAVY });
    T(s, t, { x, y: 4.42, w: 1.48, h: 0.55, fontSize: 9, color: MUTED });
  });
}

// ---------- 37 한계와 다음 단계 ----------
{
  const s = content('16', '한계와 다음 단계', '마무리');
  card(s, 0.5, 1.0, 4.4, 1.75, '확인한 것', ['배포 서버 · 웹, 진짜 구글 로그인 · 관리자 화면', '자동 테스트 502건', '다섯 언어 화면 (폭 375 · 1280), 에뮬레이터 앱'], { size: 10.5 });
  card(s, 5.1, 1.0, 4.4, 1.75, '아직 못 한 것', ['원어민 검토 (음식 이름 · 재료 · 안내 문장)', '실제 안드로이드 폰, 일부 언어 화면', '명소 요금 · 시간은 샘플 값, 처리방침 법률 검토'], { fill: 'FFF1EC', titleColor: CORAL, size: 10.5 });
  table(s, [
    ['순서', '다음에 할 일', '기대 효과'],
    ['1', '원어민 검토를 받아 이름 · 재료 · 문장 고치기', '여행자가 믿고 보여 줄 수 있는 표기'],
    ['2', '실제 요금 · 운영 시간 데이터 (TourAPI)', '샘플 값 없이 그대로 쓰는 안내'],
    ['3', '실제 폰 확인 · 앱 배포 (APK)', '여행자 손에서 바로'],
    ['4', '데이터 없이도 보이는 저장 (오프라인)', '공항 · 섬 · 산에서도'],
  ], { x: 0.5, y: 2.95, w: 9, colW: [0.8, 4.4, 3.8], size: 10 });
}

// ---------- 38 감사합니다 ----------
{
  const s = newSlide('END', '마무리');
  T(s, '감사합니다', { x: 0.6, y: 1.35, w: 8.8, h: 0.9, fontSize: 40, bold: true, color: WHITE });
  T(s, '외국인 여행자를 위한 제주 안내, 몬딱 제주', { x: 0.6, y: 2.25, w: 8.8, h: 0.45, fontSize: 18, color: CORAL, bold: true });
  const rows = [['웹', 'jeju-hanbakwi-bay.vercel.app'], ['영상', 'portfolio/jeju_intro.mp4 (2분 53초)'], ['저장소', 'github.com/zeratule777/jeju-hanbakwi'], ['문서', 'docs/architecture.md · api.md · CHECKLIST.md · privacy.md · photo-credits.md']];
  rows.forEach(([k, v], i) => { T(s, k, { x: 0.6, y: 3.1 + i * 0.38, w: 1.0, h: 0.3, fontSize: 11.5, color: SKY }); T(s, v, { x: 1.6, y: 3.1 + i * 0.38, w: 7.8, h: 0.3, fontSize: 11.5, color: WHITE }); });
  T(s, '화면 캡처는 배포 사이트 · 에뮬레이터 실제 실행 결과입니다. 사진은 공개 라이선스(공공누리 · CC) 자료이며 저작자는 각 화면과 docs/photo-credits.md 에 있습니다.',
    { x: 0.6, y: 4.68, w: 8.8, h: 0.5, fontSize: 9.5, color: 'B8C7DA' });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('written', OUT, pres.slides.length);
})();
