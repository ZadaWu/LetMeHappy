"""History timeline API routes."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Annotated, Any, Literal

from fastapi import APIRouter, Depends, Query

from app.middleware.auth import CurrentUser, get_current_user
from app.services import firestore_service

router = APIRouter(prefix="/history", tags=["history"])

HistoryType = Literal["mood", "journal", "goal", "meditation"]


def _to_epoch_ms(value: Any) -> int:
    if value is None:
        return 0
    if isinstance(value, datetime):
        dt = value if value.tzinfo else value.replace(tzinfo=timezone.utc)
        return int(dt.timestamp() * 1000)
    if hasattr(value, "timestamp"):
        try:
            return int(float(value.timestamp()) * 1000)
        except Exception:
            return 0
    if isinstance(value, str):
        try:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return int(dt.timestamp() * 1000)
        except ValueError:
            return 0
    return 0


def _paginate(items: list[dict[str, Any]], limit: int, cursor: int | None) -> dict[str, Any]:
    sorted_items = sorted(
        items,
        key=lambda x: (x.get("timestamp_ms", 0), x.get("id", "")),
        reverse=True,
    )
    if cursor is not None:
        sorted_items = [item for item in sorted_items if item.get("timestamp_ms", 0) < cursor]

    page = sorted_items[:limit]
    has_more = len(sorted_items) > limit
    next_cursor = page[-1]["timestamp_ms"] if has_more and page else None
    return {
        "items": page,
        "next_cursor": next_cursor,
        "has_more": has_more,
    }


def _build_mood_items(mood_docs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for mood in mood_docs:
        ts = _to_epoch_ms(mood.get("recorded_at"))
        note = mood.get("note")
        intensity = int(mood.get("intensity", 0) or 0)
        subtitle = note if note else (f"Intensity {intensity}/10" if intensity and intensity != 5 else "Quick check-in")
        items.append(
            {
                "id": f"mood-{mood.get('id', ts)}",
                "type": "mood",
                "title": f"Mood check-in: {mood.get('mood', 'unknown')}",
                "subtitle": subtitle,
                "timestamp_ms": ts,
            }
        )
    return items


def _build_journal_items(journal_docs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for entry in journal_docs:
        ts = _to_epoch_ms(entry.get("created_at"))
        items.append(
            {
                "id": f"journal-{entry.get('id', ts)}",
                "type": "journal",
                "title": entry.get("title") or "Journal entry",
                "subtitle": f"{entry.get('word_count', 0)} words",
                "timestamp_ms": ts,
            }
        )
    return items


def _build_meditation_items(meditation_docs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for session in meditation_docs:
        ts = _to_epoch_ms(session.get("completed_at"))
        duration = max(1, int(session.get("duration_seconds", 0) // 60))
        items.append(
            {
                "id": f"meditation-{session.get('id', ts)}",
                "type": "meditation",
                "title": "Meditation completed",
                "subtitle": f"{duration} min",
                "timestamp_ms": ts,
            }
        )
    return items


def _build_goal_items(goal_docs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for goal in goal_docs:
        goal_id = goal.get("id", "")
        created_ts = _to_epoch_ms(goal.get("created_at"))
        items.append(
            {
                "id": f"goal-created-{goal_id or created_ts}",
                "type": "goal",
                "title": f"Goal created: {goal.get('title', 'Goal')}",
                "subtitle": f"Reminder {goal.get('reminder_frequency')}" if goal.get("reminder_frequency") else None,
                "timestamp_ms": created_ts,
                "goal_id": goal_id,
            }
        )
        if goal.get("last_check_in"):
            checkin_ts = _to_epoch_ms(goal.get("last_check_in"))
            items.append(
                {
                    "id": f"goal-checkin-{goal_id or checkin_ts}",
                    "type": "goal",
                    "title": f"Goal check-in: {goal.get('title', 'Goal')}",
                    "subtitle": f"Progress {goal.get('progress', 0)}%",
                    "timestamp_ms": checkin_ts,
                    "goal_id": goal_id,
                }
            )
        if goal.get("completed_at"):
            completed_ts = _to_epoch_ms(goal.get("completed_at"))
            items.append(
                {
                    "id": f"goal-completed-{goal_id or completed_ts}",
                    "type": "goal",
                    "title": f"Goal completed: {goal.get('title', 'Goal')}",
                    "subtitle": "Great job",
                    "timestamp_ms": completed_ts,
                    "goal_id": goal_id,
                }
            )
    return items


async def _load_docs_by_type(user_id: str, item_type: HistoryType) -> list[dict[str, Any]]:
    db = firestore_service.get_db()
    if item_type == "mood":
        docs = db.collection(firestore_service.MOOD_HISTORY_COLLECTION).where("user_id", "==", user_id).stream()
        return [doc.to_dict() for doc in docs]
    if item_type == "journal":
        docs = db.collection(firestore_service.JOURNAL_COLLECTION).where("user_id", "==", user_id).stream()
        return [doc.to_dict() for doc in docs]
    if item_type == "meditation":
        docs = db.collection(firestore_service.MEDITATION_COLLECTION).where("user_id", "==", user_id).stream()
        return [doc.to_dict() for doc in docs]
    docs = db.collection(firestore_service.GOALS_COLLECTION).where("user_id", "==", user_id).stream()
    return [doc.to_dict() for doc in docs]


def _build_items_by_type(item_type: HistoryType, docs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    if item_type == "mood":
        return _build_mood_items(docs)
    if item_type == "journal":
        return _build_journal_items(docs)
    if item_type == "meditation":
        return _build_meditation_items(docs)
    return _build_goal_items(docs)


@router.get("/timeline")
async def get_history_timeline(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    cursor: Annotated[int | None, Query(ge=0)] = None,
) -> dict[str, Any]:
    """Get unified timeline for all history types."""
    mood_docs = await _load_docs_by_type(current_user.uid, "mood")
    journal_docs = await _load_docs_by_type(current_user.uid, "journal")
    meditation_docs = await _load_docs_by_type(current_user.uid, "meditation")
    goal_docs = await _load_docs_by_type(current_user.uid, "goal")

    all_items = [
        *_build_mood_items(mood_docs),
        *_build_journal_items(journal_docs),
        *_build_meditation_items(meditation_docs),
        *_build_goal_items(goal_docs),
    ]
    return _paginate(all_items, limit, cursor)


@router.get("/{history_type}")
async def get_history_by_type(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    history_type: HistoryType,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    cursor: Annotated[int | None, Query(ge=0)] = None,
) -> dict[str, Any]:
    """Get timeline for a specific type with pagination."""
    docs = await _load_docs_by_type(current_user.uid, history_type)
    items = _build_items_by_type(history_type, docs)
    return _paginate(items, limit, cursor)
