"""관리자 AI 도우미: 관리자가 글로 시킨 일을 AI(Gemini)가 '수정안'으로 만들고, 서버가 규칙으로 거릅니다. (docs/api.md 의 /admin/ai)

저장은 하지 않습니다. 화면이 수정안을 보여 주고 관리자가 [적용]을 누르면 기존 POST · PATCH /admin 주소로 저장합니다.
AI 가 DB 에 직접 쓰는 길을 만들지 않아, 잘못된 안이 들어가도 사람이 한 번 보고 거를 수 있습니다.

나누어 둔 까닭: 요청 만들기(build_payload) · 답 꺼내기(read_answer) · 거르기(check_proposals)는 순수 함수라 AI 없이 테스트하고,
실제로 부르는 일은 services/chat.py 의 call_gemini 를 함께 씁니다(테스트에서는 가짜로 바꿔 끼움).
"""

import json

from fastapi import HTTPException
from pydantic import ValidationError

from config import settings
from constants import AREAS, CATEGORIES, THEMES
from schemas import ForeignerSpotCreate, ForeignerSpotPatch, SpotCreate, SpotPatch
from services import chat
from services.admin import FOREIGNER_KINDS, check_foreigner_choices, check_spot_choices

MAX_PROPOSALS = 10
# 수정안은 글이 길어(여러 곳 · 여러 칸) 챗봇보다 오래 기다립니다. 둘을 합쳐도 배포 서버의 시간 제한(60초)보다 짧게.
TIMEOUT_S = 25
FALLBACK_TIMEOUT_S = 25
NO_KEY = "AI 키가 없어 AI 도우미를 쓸 수 없습니다. api/.env 의 GEMINI_API_KEY 를 확인해 주세요."

# AI 가 건드리지 않는 칸. 사진은 저작권 · 출처를 사람이 확인해야 하고, 숨김은 hide · restore 로만 바꿉니다.
LOCKED_FIELDS = {"image_url", "image_credit", "image_source_url", "hidden"}

# AI 에게 보여 줄 지금 목록의 칸(소개 글 전체는 길어서 뺌)
CONTEXT_FIELDS = {
    "spots": ["id", "title", "category", "area", "address", "one_liner", "theme_tags", "indoor", "lat", "lng", "hidden", "image_url"],
    "foreigner-spots": ["id", "slug", "ko", "en", "area", "kind", "address", "lat", "lng", "blurb_en", "tip_ko",
                        "free", "indoor", "stay_minutes", "hidden", "image_url"],
}

SPOT_FIELDS_HELP = f"""Table "spots" (Korean travel spots for Korean users). Fields:
- title (required, 1-60 chars, Korean), category (required, one of {CATEGORIES}), area (required, one of {AREAS})
- address (<=120), one_liner (<=120, Korean), overview (<=2000, Korean), theme_tags (<=5, each one of {THEMES})
- indoor (bool), lat (32.5-34.5), lng (125.5-127.5)"""

FOREIGNER_FIELDS_HELP = f"""Table "foreigner-spots" (spots introduced to foreign travelers). Fields:
- slug (required for add only, lowercase a-z 0-9 and -, 2-40 chars, must be new; never change it)
- ko (required, Korean name <=40), roman (required, romanized Korean <=60), en (required, English name <=80)
- zh (Simplified Chinese name <=40), ja (Japanese <=40), zht (Traditional Chinese <=40)
- area (required, one of {AREAS}), kind (required, one of {FOREIGNER_KINDS})
- address (<=120), lat (32.5-34.5), lng (125.5-127.5), map_query (<=80, name to search on a map)
- blurb_en / blurb_zh / blurb_ja / blurb_zht (one-line intro in each language, <=300), tip_ko (Korean tip for the traveler, <=300)
- free (bool), indoor (bool), stay_minutes (10-600), english_sign (bool)"""

SYSTEM_PROMPT = """You help the administrator of a Jeju travel site edit one table of places.
The administrator writes an instruction (usually in Korean). Turn it into concrete change proposals for that table.

{fields_help}

Rules:
- Only use the field names above. Never set image_url, image_credit, image_source_url or hidden.
- "add" makes a new place. Only add real places in Jeju that are not already in the list. Fill the required fields.
- "update" changes fields of an existing place. Put only the fields that change. "target" is that place's id.
- "hide" hides an existing place, "restore" shows a hidden one again. Leave "fields" empty for these.
- Use ids only from the current list. Do not touch places the instruction is not about.
- If you are not sure about a fact (address, coordinates), leave that field out rather than guess.
- At most {max_proposals} proposals. If the instruction is unclear or asks for nothing doable, return no proposals and explain in summary.
- Write "summary" and each "reason" in Korean, short.

Answer with JSON only, in this shape:
{{"summary": "...", "proposals": [{{"op": "add|update|hide|restore", "target": 12 or null, "fields": {{...}}, "reason": "..."}}]}}

Current list (JSON lines):
{rows}"""


def context_rows(kind: str, rows: list[dict]) -> str:
    """AI 에게 보여 줄 지금 목록. 사진은 있는지만(has_photo) 알려 줍니다(주소를 AI 가 베끼지 않게)."""
    lines = []
    for row in rows:
        item = {key: row.get(key) for key in CONTEXT_FIELDS[kind] if key != "image_url"}
        item["has_photo"] = bool(row.get("image_url"))
        lines.append(json.dumps(item, ensure_ascii=False))
    return "\n".join(lines)


def build_payload(kind: str, instruction: str, rows: list[dict]) -> dict:
    fields_help = SPOT_FIELDS_HELP if kind == "spots" else FOREIGNER_FIELDS_HELP
    system = SYSTEM_PROMPT.format(fields_help=fields_help, max_proposals=MAX_PROPOSALS, rows=context_rows(kind, rows))
    return {
        "systemInstruction": {"parts": [{"text": system}]},
        "contents": [{"role": "user", "parts": [{"text": instruction}]}],
        # 정해진 모양의 JSON 만 받고, 사실을 다루는 일이라 온도를 낮춥니다.
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 8192, "responseMimeType": "application/json"},
    }


def read_answer(data: dict) -> dict:
    """Gemini 응답에서 JSON 을 꺼냅니다. 모양이 틀리면 ChatUnavailable(→ 502)."""
    text = chat.read_reply(data)
    if text.startswith("```"):   # JSON 으로 달라고 해도 코드 울타리를 씌우는 때가 있음
        text = text.strip("`").removeprefix("json").strip()
    try:
        answer = json.loads(text)
    except json.JSONDecodeError as error:
        raise chat.ChatUnavailable("AI 답이 JSON 모양이 아닙니다.") from error
    if not isinstance(answer, dict) or not isinstance(answer.get("proposals", []), list):
        raise chat.ChatUnavailable("AI 답의 모양이 정해 둔 것과 다릅니다.")
    return answer


def _name(kind: str, row: dict) -> str:
    return row.get("title" if kind == "spots" else "ko") or "(이름 없음)"


def _check_choices(kind: str, fields: dict) -> None:
    if kind == "spots":
        check_spot_choices(fields.get("category"), fields.get("area"), fields.get("theme_tags"))
    else:
        check_foreigner_choices(fields.get("area"), fields.get("kind"))


def _first_error(error: ValidationError) -> str:
    first = error.errors()[0]
    where = ".".join(str(part) for part in first.get("loc", ())) or "값"
    return f"{where} 칸이 규칙에 맞지 않음"


def check_one(kind: str, raw: dict, by_id: dict[int, dict], new_slugs: set[str]) -> dict:
    """수정안 한 개를 규칙으로 확인해 화면에 보낼 모양으로. 맞지 않으면 ValueError(까닭)."""
    op = raw.get("op")
    if op not in ("add", "update", "hide", "restore"):
        raise ValueError(f"알 수 없는 작업({op})")
    fields = raw.get("fields") or {}
    if not isinstance(fields, dict):
        raise ValueError("fields 모양이 틀림")
    fields = {key: value for key, value in fields.items() if key not in LOCKED_FIELDS}
    reason = str(raw.get("reason") or "")[:200]

    if op == "add":
        model = SpotCreate if kind == "spots" else ForeignerSpotCreate
        try:
            body = model.model_validate(fields)
        except ValidationError as error:
            raise ValueError(_first_error(error)) from error
        clean = body.model_dump(exclude_none=True, exclude_defaults=False)
        clean = {key: value for key, value in clean.items() if key in fields}   # AI 가 보낸 칸만(기본값은 서버가 채움)
        try:
            _check_choices(kind, clean)
        except HTTPException as error:
            raise ValueError(str(error.detail)) from error
        if kind == "foreigner-spots":
            if clean["slug"] in new_slugs or any(row.get("slug") == clean["slug"] for row in by_id.values()):
                raise ValueError(f"slug {clean['slug']} 가 이미 있음")
            new_slugs.add(clean["slug"])
        name = clean.get("title") or clean.get("ko")
        if any(_name(kind, row) == name for row in by_id.values()):
            raise ValueError(f"'{name}' 은(는) 이미 목록에 있음")
        return {"op": op, "target": None, "name": name, "fields": clean, "before": None, "reason": reason}

    target = raw.get("target")
    if not isinstance(target, int) or target not in by_id:
        raise ValueError(f"id {target} 는 없는 곳")
    row = by_id[target]
    if op in ("hide", "restore"):
        hidden = op == "hide"
        if bool(row.get("hidden")) == hidden:
            raise ValueError(f"'{_name(kind, row)}' 은(는) 이미 {'숨겨져' if hidden else '보이고'} 있음")
        return {"op": op, "target": target, "name": _name(kind, row), "fields": {"hidden": hidden},
                "before": {"hidden": bool(row.get("hidden"))}, "reason": reason}

    fields.pop("slug", None)   # slug 는 주소에 쓰여 바꾸지 않음
    model = SpotPatch if kind == "spots" else ForeignerSpotPatch
    try:
        body = model.model_validate(fields)
    except ValidationError as error:
        raise ValueError(_first_error(error)) from error
    clean = {key: value for key, value in body.model_dump(exclude_unset=True).items() if value is not None}
    clean = {key: value for key, value in clean.items() if row.get(key) != value}   # 바뀌는 칸만
    if not clean:
        raise ValueError(f"'{_name(kind, row)}' 에서 바뀌는 것이 없음")
    try:
        _check_choices(kind, clean)
    except HTTPException as error:
        raise ValueError(str(error.detail)) from error
    return {"op": op, "target": target, "name": _name(kind, row), "fields": clean,
            "before": {key: row.get(key) for key in clean}, "reason": reason}


def check_proposals(kind: str, answer: dict, rows: list[dict]) -> dict:
    """AI 답 → { summary, proposals, dropped }. 규칙에 맞는 것만 남기고, 뺀 것은 까닭을 적습니다."""
    by_id = {row["id"]: row for row in rows}
    new_slugs: set[str] = set()
    proposals, dropped = [], []
    for raw in answer.get("proposals") or []:
        if len(proposals) >= MAX_PROPOSALS:
            dropped.append(f"한 번에 {MAX_PROPOSALS}개까지라 나머지는 뺐습니다.")
            break
        try:
            if not isinstance(raw, dict):
                raise ValueError("수정안 모양이 틀림")
            proposals.append(check_one(kind, raw, by_id, new_slugs))
        except ValueError as error:
            dropped.append(f"{error} — 뺐습니다.")
    return {"summary": str(answer.get("summary") or "")[:500], "proposals": proposals, "dropped": dropped}


def load_rows(repo, kind: str) -> list[dict]:
    """숨긴 곳까지 전부. 여행지는 수십 곳이라 한 번에 받습니다."""
    if kind == "spots":
        rows, _ = repo.list_spots(hidden=None, limit=1000)
        return rows
    return repo.admin_list_foreigner_spots(hidden=None, limit=1000)


def ask(payload: dict) -> dict:
    """서버 키로 Gemini 에게 묻습니다. 정한 모델이 붐비면 가벼운 모델로 한 번 더."""
    key = settings.gemini_api_key
    try:
        return read_answer(chat.call_gemini(payload, settings.gemini_model, key, TIMEOUT_S))
    except chat.ChatUnavailable as error:
        if not error.busy or settings.gemini_model == chat.FALLBACK_MODEL:
            raise
    return read_answer(chat.call_gemini(payload, chat.FALLBACK_MODEL, key, FALLBACK_TIMEOUT_S))


def propose(repo, kind: str, instruction: str) -> dict:
    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail=NO_KEY)
    rows = load_rows(repo, kind)
    try:
        answer = ask(build_payload(kind, instruction, rows))
    except chat.ChatUnavailable as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
    return check_proposals(kind, answer, rows)
