"""
Firestore database service for data persistence.
"""
from datetime import datetime
from typing import Any
from google.cloud import firestore
from firebase_admin import firestore as admin_firestore

from app.core.firebase import get_firebase_app


# Initialize Firestore client
_db: firestore.Client | None = None


def get_db() -> firestore.Client:
    """Get Firestore client instance (singleton)."""
    global _db
    if _db is None:
        get_firebase_app()  # Ensure Firebase is initialized
        _db = admin_firestore.client()
    return _db


# =============================================================================
# Goals Collection
# =============================================================================

GOALS_COLLECTION = "goals"


async def create_goal(user_id: str, goal_data: dict[str, Any]) -> dict[str, Any]:
    """Create a new goal for a user."""
    db = get_db()
    goal_data["user_id"] = user_id
    goal_data["created_at"] = datetime.utcnow()
    goal_data["updated_at"] = datetime.utcnow()
    goal_data["progress"] = goal_data.get("progress", 0)
    goal_data["is_active"] = True

    doc_ref = db.collection(GOALS_COLLECTION).document()
    goal_data["id"] = doc_ref.id
    doc_ref.set(goal_data)

    return goal_data


async def get_user_goals(user_id: str, active_only: bool = True) -> list[dict[str, Any]]:
    """Get all goals for a user."""
    db = get_db()
    query = db.collection(GOALS_COLLECTION).where("user_id", "==", user_id)

    if active_only:
        query = query.where("is_active", "==", True)

    docs = query.order_by("created_at", direction=firestore.Query.DESCENDING).stream()

    return [doc.to_dict() for doc in docs]


async def get_goal(goal_id: str) -> dict[str, Any] | None:
    """Get a goal by ID."""
    db = get_db()
    doc = db.collection(GOALS_COLLECTION).document(goal_id).get()

    if doc.exists:
        return doc.to_dict()
    return None


async def update_goal(goal_id: str, updates: dict[str, Any]) -> dict[str, Any] | None:
    """Update a goal."""
    db = get_db()
    doc_ref = db.collection(GOALS_COLLECTION).document(goal_id)

    updates["updated_at"] = datetime.utcnow()
    doc_ref.update(updates)

    return (await get_goal(goal_id))


async def delete_goal(goal_id: str) -> bool:
    """Soft delete a goal (set is_active to False)."""
    db = get_db()
    doc_ref = db.collection(GOALS_COLLECTION).document(goal_id)
    doc_ref.update({"is_active": False, "updated_at": datetime.utcnow()})
    return True


async def check_in_goal(goal_id: str, progress_increment: int = 5) -> dict[str, Any] | None:
    """Record a check-in for a goal."""
    db = get_db()
    goal = await get_goal(goal_id)

    if not goal:
        return None

    new_progress = min(100, goal.get("progress", 0) + progress_increment)

    # Update goal progress
    updates = {
        "progress": new_progress,
        "last_check_in": datetime.utcnow(),
        "check_in_count": goal.get("check_in_count", 0) + 1,
        "updated_at": datetime.utcnow(),
    }

    if new_progress >= 100:
        updates["completed_at"] = datetime.utcnow()
        updates["is_active"] = False

    doc_ref = db.collection(GOALS_COLLECTION).document(goal_id)
    doc_ref.update(updates)

    return (await get_goal(goal_id))


# =============================================================================
# Milestones Collection (sub-collection of goals)
# =============================================================================

MILESTONES_COLLECTION = "milestones"


async def add_milestone(goal_id: str, milestone_data: dict[str, Any]) -> dict[str, Any]:
    """Add a milestone to a goal."""
    db = get_db()
    milestone_data["created_at"] = datetime.utcnow()
    milestone_data["completed"] = False
    milestone_data["in_progress"] = False

    doc_ref = db.collection(GOALS_COLLECTION).document(goal_id).collection(MILESTONES_COLLECTION).document()
    milestone_data["id"] = doc_ref.id
    doc_ref.set(milestone_data)

    return milestone_data


async def get_milestones(goal_id: str) -> list[dict[str, Any]]:
    """Get all milestones for a goal."""
    db = get_db()
    docs = db.collection(GOALS_COLLECTION).document(goal_id).collection(MILESTONES_COLLECTION).order_by("created_at").stream()
    return [doc.to_dict() for doc in docs]


async def update_milestone(goal_id: str, milestone_id: str, updates: dict[str, Any]) -> dict[str, Any] | None:
    """Update a milestone."""
    db = get_db()
    doc_ref = db.collection(GOALS_COLLECTION).document(goal_id).collection(MILESTONES_COLLECTION).document(milestone_id)
    doc_ref.update(updates)

    doc = doc_ref.get()
    return doc.to_dict() if doc.exists else None


# =============================================================================
# Reminders Collection
# =============================================================================

REMINDERS_COLLECTION = "reminders"


async def create_reminder(user_id: str, reminder_data: dict[str, Any]) -> dict[str, Any]:
    """Create a reminder for a goal."""
    db = get_db()
    reminder_data["user_id"] = user_id
    reminder_data["created_at"] = datetime.utcnow()
    reminder_data["is_active"] = True

    doc_ref = db.collection(REMINDERS_COLLECTION).document()
    reminder_data["id"] = doc_ref.id
    doc_ref.set(reminder_data)

    return reminder_data


async def get_reminders(user_id: str, goal_id: str | None = None) -> list[dict[str, Any]]:
    """Get reminders for a user, optionally filtered by goal."""
    db = get_db()
    query = db.collection(REMINDERS_COLLECTION).where("user_id", "==", user_id).where("is_active", "==", True)

    if goal_id:
        query = query.where("goal_id", "==", goal_id)

    docs = query.stream()
    return [doc.to_dict() for doc in docs]


async def update_reminder(reminder_id: str, updates: dict[str, Any]) -> dict[str, Any] | None:
    """Update a reminder."""
    db = get_db()
    doc_ref = db.collection(REMINDERS_COLLECTION).document(reminder_id)
    doc_ref.update(updates)

    doc = doc_ref.get()
    return doc.to_dict() if doc.exists else None


async def delete_reminder(reminder_id: str) -> bool:
    """Delete a reminder."""
    db = get_db()
    db.collection(REMINDERS_COLLECTION).document(reminder_id).update({"is_active": False})
    return True


# =============================================================================
# Journal Collection
# =============================================================================

JOURNAL_COLLECTION = "journal_entries"


async def create_journal_entry(user_id: str, entry_data: dict[str, Any]) -> dict[str, Any]:
    """Create a new journal entry."""
    db = get_db()
    entry_data["user_id"] = user_id
    entry_data["created_at"] = datetime.utcnow()
    entry_data["updated_at"] = datetime.utcnow()
    entry_data["word_count"] = len(entry_data.get("content", "").split())

    doc_ref = db.collection(JOURNAL_COLLECTION).document()
    entry_data["id"] = doc_ref.id
    doc_ref.set(entry_data)

    return entry_data


async def get_journal_entries(user_id: str, limit: int = 50) -> list[dict[str, Any]]:
    """Get journal entries for a user."""
    db = get_db()
    docs = (
        db.collection(JOURNAL_COLLECTION)
        .where("user_id", "==", user_id)
        .order_by("created_at", direction=firestore.Query.DESCENDING)
        .limit(limit)
        .stream()
    )
    return [doc.to_dict() for doc in docs]


async def get_journal_entry(entry_id: str) -> dict[str, Any] | None:
    """Get a journal entry by ID."""
    db = get_db()
    doc = db.collection(JOURNAL_COLLECTION).document(entry_id).get()
    return doc.to_dict() if doc.exists else None


async def update_journal_entry(entry_id: str, updates: dict[str, Any]) -> dict[str, Any] | None:
    """Update a journal entry."""
    db = get_db()
    updates["updated_at"] = datetime.utcnow()
    if "content" in updates:
        updates["word_count"] = len(updates["content"].split())

    doc_ref = db.collection(JOURNAL_COLLECTION).document(entry_id)
    doc_ref.update(updates)

    return (await get_journal_entry(entry_id))


async def delete_journal_entry(entry_id: str) -> bool:
    """Delete a journal entry."""
    db = get_db()
    db.collection(JOURNAL_COLLECTION).document(entry_id).delete()
    return True


# =============================================================================
# Meditation Sessions Collection
# =============================================================================

MEDITATION_COLLECTION = "meditation_sessions"


async def log_meditation_session(user_id: str, session_data: dict[str, Any]) -> dict[str, Any]:
    """Log a completed meditation session."""
    db = get_db()
    session_data["user_id"] = user_id
    session_data["completed_at"] = datetime.utcnow()

    doc_ref = db.collection(MEDITATION_COLLECTION).document()
    session_data["id"] = doc_ref.id
    doc_ref.set(session_data)

    return session_data


async def get_meditation_history(user_id: str, limit: int = 30) -> list[dict[str, Any]]:
    """Get meditation history for a user."""
    db = get_db()
    docs = (
        db.collection(MEDITATION_COLLECTION)
        .where("user_id", "==", user_id)
        .order_by("completed_at", direction=firestore.Query.DESCENDING)
        .limit(limit)
        .stream()
    )
    return [doc.to_dict() for doc in docs]


async def get_meditation_stats(user_id: str) -> dict[str, Any]:
    """Get meditation statistics for a user."""
    db = get_db()
    docs = list(
        db.collection(MEDITATION_COLLECTION)
        .where("user_id", "==", user_id)
        .stream()
    )

    total_sessions = len(docs)
    total_duration = sum(doc.to_dict().get("duration_seconds", 0) for doc in docs)

    return {
        "total_sessions": total_sessions,
        "total_duration_seconds": total_duration,
        "total_duration_formatted": f"{total_duration // 3600}h {(total_duration % 3600) // 60}m",
    }


# =============================================================================
# Mood History Collection
# =============================================================================

MOOD_HISTORY_COLLECTION = "mood_history"


async def log_mood(user_id: str, mood_data: dict[str, Any]) -> dict[str, Any]:
    """Log a mood check-in."""
    db = get_db()
    mood_data["user_id"] = user_id
    mood_data["recorded_at"] = datetime.utcnow()

    doc_ref = db.collection(MOOD_HISTORY_COLLECTION).document()
    mood_data["id"] = doc_ref.id
    doc_ref.set(mood_data)

    return mood_data


async def get_mood_history(user_id: str, limit: int = 30) -> list[dict[str, Any]]:
    """Get mood history for a user."""
    db = get_db()
    docs = (
        db.collection(MOOD_HISTORY_COLLECTION)
        .where("user_id", "==", user_id)
        .order_by("recorded_at", direction=firestore.Query.DESCENDING)
        .limit(limit)
        .stream()
    )
    return [doc.to_dict() for doc in docs]


# =============================================================================
# User Stats
# =============================================================================

async def get_user_stats(user_id: str) -> dict[str, Any]:
    """Get comprehensive stats for a user."""
    db = get_db()

    # Count mood check-ins
    mood_docs = list(
        db.collection(MOOD_HISTORY_COLLECTION)
        .where("user_id", "==", user_id)
        .stream()
    )

    # Count journal entries
    journal_docs = list(
        db.collection(JOURNAL_COLLECTION)
        .where("user_id", "==", user_id)
        .stream()
    )

    # Count active goals
    active_goals = list(
        db.collection(GOALS_COLLECTION)
        .where("user_id", "==", user_id)
        .where("is_active", "==", True)
        .stream()
    )

    # Count completed goals
    completed_goals = list(
        db.collection(GOALS_COLLECTION)
        .where("user_id", "==", user_id)
        .where("is_active", "==", False)
        .stream()
    )

    # Get meditation stats
    meditation_stats = await get_meditation_stats(user_id)

    # Calculate streak (simplified - consecutive days with mood check-ins)
    streak = calculate_streak(mood_docs)

    # Find most common mood
    top_mood = find_top_mood(mood_docs)

    return {
        "check_ins": len(mood_docs),
        "day_streak": streak,
        "top_mood": top_mood,
        "journal_entries": len(journal_docs),
        "active_goals": len(active_goals),
        "completed_goals": len(completed_goals),
        "meditation": meditation_stats,
    }


def calculate_streak(mood_docs: list) -> int:
    """Calculate consecutive days with mood check-ins."""
    if not mood_docs:
        return 0

    dates = set()
    for doc in mood_docs:
        data = doc.to_dict()
        if "recorded_at" in data:
            recorded_at = data["recorded_at"]
            if hasattr(recorded_at, "date"):
                dates.add(recorded_at.date())

    if not dates:
        return 0

    sorted_dates = sorted(dates, reverse=True)
    streak = 1

    for i in range(1, len(sorted_dates)):
        diff = (sorted_dates[i - 1] - sorted_dates[i]).days
        if diff == 1:
            streak += 1
        else:
            break

    return streak


def find_top_mood(mood_docs: list) -> str | None:
    """Find the most common mood."""
    if not mood_docs:
        return None

    mood_counts: dict[str, int] = {}
    for doc in mood_docs:
        data = doc.to_dict()
        mood = data.get("mood")
        if mood:
            mood_counts[mood] = mood_counts.get(mood, 0) + 1

    if not mood_counts:
        return None

    return max(mood_counts, key=mood_counts.get)
