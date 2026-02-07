"""Goals API 路由"""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.middleware.auth import get_current_user, CurrentUser
from app.models.schemas import (
    GoalCreate,
    GoalResponse,
    GoalUpdate,
    GoalCheckInRequest,
    GoalCheckInResponse,
    MilestoneCreate,
    MilestoneResponse,
    MilestoneUpdate,
)
from app.services import firestore_service

router = APIRouter(prefix="/goals", tags=["goals"])
logger = logging.getLogger(__name__)


# =====================================================
# Goals CRUD
# =====================================================


@router.post("", response_model=GoalResponse)
async def create_goal(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    request: GoalCreate,
) -> GoalResponse:
    """创建新目标"""
    logger.info("create_goal request received | uid=%s", current_user.uid)
    goal_data = request.model_dump(exclude_none=True)
    result = await firestore_service.create_goal(current_user.uid, goal_data)
    logger.info("create_goal success | uid=%s | goal_id=%s", current_user.uid, result.get("id"))
    return GoalResponse(**result)


@router.get("", response_model=list[GoalResponse])
async def get_goals(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    active_only: bool = True,
) -> list[GoalResponse]:
    """获取用户所有目标"""
    goals = await firestore_service.get_user_goals(current_user.uid, active_only)
    return [GoalResponse(**goal) for goal in goals]


@router.get("/{goal_id}", response_model=GoalResponse)
async def get_goal(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    goal_id: str,
) -> GoalResponse:
    """获取单个目标详情"""
    goal = await firestore_service.get_goal(goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to access this goal")
    return GoalResponse(**goal)


@router.patch("/{goal_id}", response_model=GoalResponse)
async def update_goal(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    goal_id: str,
    request: GoalUpdate,
) -> GoalResponse:
    """更新目标"""
    goal = await firestore_service.get_goal(goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to update this goal")

    updates = request.model_dump(exclude_none=True)
    result = await firestore_service.update_goal(goal_id, updates)
    return GoalResponse(**result)


@router.delete("/{goal_id}")
async def delete_goal(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    goal_id: str,
) -> dict:
    """删除目标（软删除）"""
    goal = await firestore_service.get_goal(goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to delete this goal")

    await firestore_service.delete_goal(goal_id)
    return {"success": True, "message": "Goal deleted"}


@router.post("/{goal_id}/check-in", response_model=GoalCheckInResponse)
async def check_in_goal(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    goal_id: str,
    request: GoalCheckInRequest,
) -> GoalCheckInResponse:
    """目标打卡"""
    goal = await firestore_service.get_goal(goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to check in this goal")

    progress_before = goal.get("progress", 0)
    result = await firestore_service.check_in_goal(goal_id, request.progress_increment)

    return GoalCheckInResponse(
        success=True,
        goal=GoalResponse(**result),
        progress_before=progress_before,
        progress_after=result.get("progress", 0),
    )


# =====================================================
# Milestones CRUD
# =====================================================


@router.post("/{goal_id}/milestones", response_model=MilestoneResponse)
async def add_milestone(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    goal_id: str,
    request: MilestoneCreate,
) -> MilestoneResponse:
    """添加里程碑"""
    goal = await firestore_service.get_goal(goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to add milestone to this goal")

    milestone_data = request.model_dump(exclude_none=True)
    result = await firestore_service.add_milestone(goal_id, milestone_data)
    return MilestoneResponse(**result)


@router.get("/{goal_id}/milestones", response_model=list[MilestoneResponse])
async def get_milestones(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    goal_id: str,
) -> list[MilestoneResponse]:
    """获取目标的所有里程碑"""
    goal = await firestore_service.get_goal(goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to view milestones")

    milestones = await firestore_service.get_milestones(goal_id)
    return [MilestoneResponse(**m) for m in milestones]


@router.patch("/{goal_id}/milestones/{milestone_id}", response_model=MilestoneResponse)
async def update_milestone(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    goal_id: str,
    milestone_id: str,
    request: MilestoneUpdate,
) -> MilestoneResponse:
    """更新里程碑"""
    goal = await firestore_service.get_goal(goal_id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to update milestone")

    updates = request.model_dump(exclude_none=True)
    result = await firestore_service.update_milestone(goal_id, milestone_id, updates)
    if not result:
        raise HTTPException(status_code=404, detail="Milestone not found")
    return MilestoneResponse(**result)
