"""Stats API 路由"""

import asyncio
import logging
import time
from typing import Annotated

from fastapi import APIRouter, Depends

from app.middleware.auth import get_current_user, CurrentUser
from app.models.schemas import UserStatsResponse, MeditationStatsResponse
from app.services import firestore_service
from app.services.stats_cache import (
    DEFAULT_TTL_SECONDS,
    get_cached_user_stats,
    set_cached_user_stats,
)

router = APIRouter(prefix="/stats", tags=["stats"])
logger = logging.getLogger(__name__)
_USER_STATS_LOCKS: dict[str, asyncio.Lock] = {}


@router.get("/me", response_model=UserStatsResponse)
async def get_user_stats(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
) -> UserStatsResponse:
    """获取用户综合统计数据"""
    start = time.perf_counter()
    stats = get_cached_user_stats(current_user.uid)
    if stats is None:
        lock = _USER_STATS_LOCKS.setdefault(current_user.uid, asyncio.Lock())
        async with lock:
            stats = get_cached_user_stats(current_user.uid)
            if stats is None:
                logger.info("stats cache miss | uid=%s", current_user.uid)
                stats = await firestore_service.get_user_stats(current_user.uid)
                set_cached_user_stats(current_user.uid, stats, ttl_seconds=DEFAULT_TTL_SECONDS)
            else:
                logger.info("stats cache hit-after-lock | uid=%s", current_user.uid)
    else:
        logger.info("stats cache hit | uid=%s", current_user.uid)

    logger.info("stats request completed | uid=%s | elapsed_ms=%.1f", current_user.uid, (time.perf_counter() - start) * 1000)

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
