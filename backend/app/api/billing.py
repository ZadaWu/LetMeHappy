"""Billing API routes."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Header

from app.core.config import get_settings
from app.middleware.auth import CurrentUser, get_current_user
from app.models.schemas import (
    BillingAdminActivateRequest,
    BillingStatusResponse,
    BillingSubscribeRequest,
    BillingSubscribeResponse,
    BillingUsageResponse,
)
from app.services.billing_service import activate_subscription, create_checkout_link, get_billing_snapshot

router = APIRouter(prefix="/billing", tags=["billing"])


@router.get("/me", response_model=BillingStatusResponse)
async def get_my_billing_status(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
) -> BillingStatusResponse:
    snapshot = await get_billing_snapshot(current_user.uid)
    ads_enabled = not (snapshot.plan in {"premium_monthly", "premium_yearly"} and snapshot.status == "active")
    return BillingStatusResponse(
        plan=snapshot.plan,
        status=snapshot.status,
        provider=snapshot.provider,
        ads_enabled=ads_enabled,
        period_ends_at=snapshot.period_ends_at,
        usage=BillingUsageResponse(
            monthly_used=snapshot.monthly_used,
            daily_used=snapshot.daily_used,
            monthly_limit=snapshot.monthly_limit,
            daily_limit_after_monthly=snapshot.daily_limit_after_monthly,
            remaining_this_month=snapshot.remaining_this_month,
            remaining_today_after_limit=snapshot.remaining_today_after_limit,
            can_chat=snapshot.can_chat,
        ),
        updated_at=snapshot.updated_at,
    )


@router.post("/subscribe", response_model=BillingSubscribeResponse)
async def subscribe(
    request: BillingSubscribeRequest,
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
) -> BillingSubscribeResponse:
    try:
        payload = await create_checkout_link(current_user.uid, request.cycle)  # type: ignore[arg-type]
    except ValueError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return BillingSubscribeResponse(**payload)


@router.post("/admin/activate")
async def admin_activate_subscription(
    request: BillingAdminActivateRequest,
    x_billing_admin_secret: str = Header(default=""),
) -> dict[str, str]:
    settings = get_settings()
    if not settings.billing_admin_secret:
        raise HTTPException(status_code=503, detail="BILLING_ADMIN_SECRET is not configured.")
    if x_billing_admin_secret != settings.billing_admin_secret:
        raise HTTPException(status_code=403, detail="Forbidden")

    await activate_subscription(request.user_id, request.cycle)  # type: ignore[arg-type]
    return {"status": "ok"}
