"""Meditation API 路由"""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_user, CurrentUser
from app.models.schemas import (
    MeditationSessionCreate,
    MeditationSessionResponse,
    MeditationStatsResponse,
)
from app.services import firestore_service

router = APIRouter(prefix="/meditation", tags=["meditation"])


@router.post("/sessions", response_model=MeditationSessionResponse)
async def log_meditation_session(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    request: MeditationSessionCreate,
) -> MeditationSessionResponse:
    """记录冥想会话"""
    session_data = request.model_dump(exclude_none=True)
    result = await firestore_service.log_meditation_session(current_user.uid, session_data)
    return MeditationSessionResponse(**result)


@router.get("/sessions", response_model=list[MeditationSessionResponse])
async def get_meditation_history(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    limit: int = 30,
) -> list[MeditationSessionResponse]:
    """获取冥想历史"""
    sessions = await firestore_service.get_meditation_history(current_user.uid, limit)
    return [MeditationSessionResponse(**session) for session in sessions]


@router.get("/stats", response_model=MeditationStatsResponse)
async def get_meditation_stats(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
) -> MeditationStatsResponse:
    """获取冥想统计"""
    stats = await firestore_service.get_meditation_stats(current_user.uid)
    return MeditationStatsResponse(**stats)
