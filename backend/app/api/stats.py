"""Stats API 路由"""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_user, CurrentUser
from app.models.schemas import UserStatsResponse, MeditationStatsResponse
from app.services import firestore_service

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/me", response_model=UserStatsResponse)
async def get_user_stats(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
) -> UserStatsResponse:
    """获取用户综合统计数据"""
    stats = await firestore_service.get_user_stats(current_user.uid)
    return UserStatsResponse(
        check_ins=stats.get("check_ins", 0),
        day_streak=stats.get("day_streak", 0),
        top_mood=stats.get("top_mood"),
        journal_entries=stats.get("journal_entries", 0),
        active_goals=stats.get("active_goals", 0),
        completed_goals=stats.get("completed_goals", 0),
        meditation=MeditationStatsResponse(**stats.get("meditation", {
            "total_sessions": 0,
            "total_duration_seconds": 0,
            "total_duration_formatted": "0h 0m",
        })),
    )
