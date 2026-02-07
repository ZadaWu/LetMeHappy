"""Billing and message quota service."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
from datetime import datetime, timezone, timedelta
from typing import Any, Literal

from google.cloud import firestore

from app.core.config import get_settings
from app.services.firestore_service import get_db

BILLING_COLLECTION = "billing_profiles"
USAGE_COLLECTION = "usage_chat"

PlanType = Literal["free", "premium_monthly", "premium_yearly"]
StatusType = Literal["active", "pending", "canceled", "expired"]


@dataclass
class BillingSnapshot:
    plan: PlanType
    status: StatusType
    provider: str
    monthly_used: int
    daily_used: int
    monthly_limit: int
    daily_limit_after_monthly: int
    can_chat: bool
    remaining_this_month: int
    remaining_today_after_limit: int
    period_ends_at: datetime | None
    updated_at: datetime


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


def _month_key(dt: datetime) -> str:
    return dt.strftime("%Y-%m")


def _day_key(dt: datetime) -> str:
    return dt.strftime("%Y-%m-%d")


def _is_premium_active(profile: dict[str, Any], now: datetime) -> bool:
    plan = str(profile.get("plan", "free"))
    status = str(profile.get("status", "active"))
    if plan not in {"premium_monthly", "premium_yearly"}:
        return False
    if status != "active":
        return False
    period_ends_at = profile.get("period_ends_at")
    if isinstance(period_ends_at, datetime):
        if period_ends_at.tzinfo is None:
            period_ends_at = period_ends_at.replace(tzinfo=timezone.utc)
        return period_ends_at >= now
    return True


def _normalize_profile(uid: str, profile: dict[str, Any], now: datetime) -> dict[str, Any]:
    plan = str(profile.get("plan", "free"))
    status = str(profile.get("status", "active"))
    provider = str(profile.get("provider", "none"))
    period_ends_at = profile.get("period_ends_at")
    if not isinstance(period_ends_at, datetime):
        period_ends_at = None
    if period_ends_at and period_ends_at.tzinfo is None:
        period_ends_at = period_ends_at.replace(tzinfo=timezone.utc)
    return {
        "user_id": uid,
        "plan": plan if plan in {"free", "premium_monthly", "premium_yearly"} else "free",
        "status": status if status in {"active", "pending", "canceled", "expired"} else "active",
        "provider": provider,
        "period_ends_at": period_ends_at,
        "updated_at": now,
    }


def _build_snapshot(uid: str, profile: dict[str, Any], usage: dict[str, Any], now: datetime) -> BillingSnapshot:
    settings = get_settings()
    monthly_limit = settings.billing_monthly_limit
    daily_limit = settings.billing_daily_limit_after_monthly

    normalized = _normalize_profile(uid, profile, now)
    premium = _is_premium_active(normalized, now)

    month_key = _month_key(now)
    day_key = _day_key(now)
    monthly_used = int(usage.get("monthly_used", 0)) if usage.get("month_key") == month_key else 0
    daily_used = int(usage.get("daily_used", 0)) if usage.get("day_key") == day_key else 0

    if premium:
        can_chat = True
        remaining_month = 1_000_000_000
        remaining_day = 1_000_000_000
    else:
        if monthly_used < monthly_limit:
            can_chat = True
            remaining_month = max(0, monthly_limit - monthly_used)
            remaining_day = daily_limit
        else:
            can_chat = daily_used < daily_limit
            remaining_month = 0
            remaining_day = max(0, daily_limit - daily_used)

    return BillingSnapshot(
        plan=normalized["plan"],  # type: ignore[arg-type]
        status=normalized["status"],  # type: ignore[arg-type]
        provider=normalized["provider"],
        monthly_used=monthly_used,
        daily_used=daily_used,
        monthly_limit=monthly_limit,
        daily_limit_after_monthly=daily_limit,
        can_chat=can_chat,
        remaining_this_month=remaining_month,
        remaining_today_after_limit=remaining_day,
        period_ends_at=normalized["period_ends_at"],
        updated_at=normalized["updated_at"],
    )


def _load_billing_and_usage_sync(uid: str, now: datetime) -> BillingSnapshot:
    db = get_db()
    profile_doc = db.collection(BILLING_COLLECTION).document(uid).get()
    usage_doc = db.collection(USAGE_COLLECTION).document(uid).get()

    profile_data = profile_doc.to_dict() if profile_doc.exists else {"plan": "free", "status": "active"}
    usage_data = usage_doc.to_dict() if usage_doc.exists else {}
    return _build_snapshot(uid, profile_data or {}, usage_data or {}, now)


async def get_billing_snapshot(uid: str) -> BillingSnapshot:
    now = _utc_now()
    return await asyncio.to_thread(_load_billing_and_usage_sync, uid, now)


def _increment_chat_usage_sync(uid: str, now: datetime) -> BillingSnapshot:
    db = get_db()
    usage_ref = db.collection(USAGE_COLLECTION).document(uid)
    profile_ref = db.collection(BILLING_COLLECTION).document(uid)

    @firestore.transactional
    def _txn(transaction: firestore.Transaction) -> BillingSnapshot:
        profile_doc = profile_ref.get(transaction=transaction)
        usage_doc = usage_ref.get(transaction=transaction)

        profile = profile_doc.to_dict() if profile_doc.exists else {"plan": "free", "status": "active"}
        usage = usage_doc.to_dict() if usage_doc.exists else {}

        snapshot_before = _build_snapshot(uid, profile or {}, usage or {}, now)
        if not snapshot_before.can_chat:
            return snapshot_before

        month_key = _month_key(now)
        day_key = _day_key(now)
        current_monthly = int(usage.get("monthly_used", 0)) if usage.get("month_key") == month_key else 0
        current_daily = int(usage.get("daily_used", 0)) if usage.get("day_key") == day_key else 0

        write_data = {
            "user_id": uid,
            "month_key": month_key,
            "monthly_used": current_monthly + 1,
            "day_key": day_key,
            "daily_used": current_daily + 1,
            "updated_at": now,
        }
        transaction.set(usage_ref, write_data, merge=True)

        return _build_snapshot(uid, profile or {}, write_data, now)

    return _txn(db.transaction())


async def check_and_increment_chat_usage(uid: str) -> BillingSnapshot:
    now = _utc_now()
    return await asyncio.to_thread(_increment_chat_usage_sync, uid, now)


def _mark_pending_checkout_sync(uid: str, plan: PlanType, provider: str) -> None:
    db = get_db()
    now = _utc_now()
    profile_ref = db.collection(BILLING_COLLECTION).document(uid)
    profile_ref.set(
        {
            "user_id": uid,
            "plan": plan,
            "status": "pending",
            "provider": provider,
            "updated_at": now,
        },
        merge=True,
    )


async def create_checkout_link(uid: str, cycle: Literal["monthly", "yearly"]) -> dict[str, str]:
    settings = get_settings()
    if cycle == "monthly":
        link = settings.wise_monthly_checkout_url.strip()
        plan: PlanType = "premium_monthly"
    else:
        link = settings.wise_yearly_checkout_url.strip()
        plan = "premium_yearly"

    if not link:
        raise ValueError("Checkout URL is not configured.")

    await asyncio.to_thread(_mark_pending_checkout_sync, uid, plan, "wise")
    return {
        "plan": plan,
        "provider": "wise",
        "checkout_url": link,
    }


def _activate_subscription_sync(uid: str, plan: PlanType) -> None:
    db = get_db()
    now = _utc_now()
    if plan == "premium_yearly":
        period_end = now + timedelta(days=365)
    else:
        period_end = now + timedelta(days=30)

    db.collection(BILLING_COLLECTION).document(uid).set(
        {
            "user_id": uid,
            "plan": plan,
            "status": "active",
            "provider": "wise",
            "period_ends_at": period_end,
            "updated_at": now,
        },
        merge=True,
    )


async def activate_subscription(uid: str, cycle: Literal["monthly", "yearly"]) -> None:
    plan: PlanType = "premium_yearly" if cycle == "yearly" else "premium_monthly"
    await asyncio.to_thread(_activate_subscription_sync, uid, plan)
