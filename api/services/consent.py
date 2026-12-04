"""개인정보 수집·이용 동의: 지금 버전에 동의했는지 · 동의하기 · 철회하기. (docs/privacy.md, docs/api.md 의 /me/consent)

챗봇(/chat)은 질문을 Google(Gemini)로 보내므로, 지금 버전의 동의서에 동의한 사람만 쓰게 합니다(require).
동의서 글이 바뀌면 CONSENT_VERSION 을 올립니다. 그러면 예전 버전 동의로는 챗봇을 못 쓰고 화면이 다시 동의를 받습니다.
화면(웹 lib/consent.ts · 앱 foreigner.json)의 버전도 같은 값으로 함께 올립니다.
"""

from fastapi import HTTPException

from schemas import User

CONSENT_VERSION = "2026-12-04"

NEED_CONSENT = "개인정보 수집·이용에 동의해야 도우미를 쓸 수 있습니다."


def status(repo, user: User) -> dict:
    row = repo.get_consent(user.id, CONSENT_VERSION)
    return {"version": CONSENT_VERSION, "agreed": row is not None, "agreed_at": row["agreed_at"] if row else None}


def agree(repo, user: User, version: str) -> dict:
    """화면이 보여 준 버전이 지금 버전일 때만 적습니다. 이미 동의했으면 다시 적지 않습니다."""
    if version != CONSENT_VERSION:
        raise HTTPException(status_code=409, detail="동의서가 바뀌었습니다. 화면을 새로 고친 뒤 다시 동의해 주세요.")
    row = repo.get_consent(user.id, CONSENT_VERSION) or repo.add_consent(user.id, CONSENT_VERSION)
    return {"version": CONSENT_VERSION, "agreed": True, "agreed_at": row["agreed_at"]}


def withdraw(repo, user: User) -> None:
    repo.withdraw_consents(user.id)


def require(repo, user: User) -> None:
    """지금 버전 동의가 없으면 403. 챗봇처럼 개인정보를 쓰는 일 앞에서 부릅니다."""
    if repo.get_consent(user.id, CONSENT_VERSION) is None:
        raise HTTPException(status_code=403, detail=NEED_CONSENT)
