"""Reminders API 路由"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.middleware.auth import get_current_user, CurrentUser
from app.models.schemas import (
    ReminderCreate,
    ReminderResponse,
    ReminderUpdate,
)
from app.services import firestore_service

router = APIRouter(prefix="/reminders", tags=["reminders"])


@router.post("", response_model=ReminderResponse)
async def create_reminder(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    request: ReminderCreate,
) -> ReminderResponse:
    """创建提醒"""
    # Verify the goal belongs to the user
    goal = await firestore_service.get_goal(request.goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to create reminder for this goal")

    reminder_data = request.model_dump(exclude_none=True)
    result = await firestore_service.create_reminder(current_user.uid, reminder_data)
    return ReminderResponse(**result)


@router.get("", response_model=list[ReminderResponse])
async def get_reminders(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    goal_id: str | None = None,
) -> list[ReminderResponse]:
    """获取用户提醒列表"""
    reminders = await firestore_service.get_reminders(current_user.uid, goal_id)
    return [ReminderResponse(**r) for r in reminders]


@router.patch("/{reminder_id}", response_model=ReminderResponse)
async def update_reminder(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    reminder_id: str,
    request: ReminderUpdate,
) -> ReminderResponse:
    """更新提醒"""
    # Get all reminders and find the one to update
    reminders = await firestore_service.get_reminders(current_user.uid)
    reminder = next((r for r in reminders if r.get("id") == reminder_id), None)

    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")

    updates = request.model_dump(exclude_none=True)
    result = await firestore_service.update_reminder(reminder_id, updates)
    return ReminderResponse(**result)


@router.delete("/{reminder_id}")
async def delete_reminder(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    reminder_id: str,
) -> dict:
    """删除提醒"""
    # Get all reminders and find the one to delete
    reminders = await firestore_service.get_reminders(current_user.uid)
    reminder = next((r for r in reminders if r.get("id") == reminder_id), None)

    if not reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")

    await firestore_service.delete_reminder(reminder_id)
    return {"success": True, "message": "Reminder deleted"}
