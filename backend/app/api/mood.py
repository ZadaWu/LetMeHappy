"""情绪追踪 API 路由"""

from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.prompts import FIRST_AID_GREETING
from app.middleware.auth import get_current_user, CurrentUser
from app.models.schemas import MoodRecord, MoodTrackRequest, MoodTrackResponse, WarmHugResponse
from app.services import firestore_service

router = APIRouter(prefix="/mood", tags=["Mood"])


@router.post("/track", response_model=MoodTrackResponse)
async def track_mood(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    request: MoodTrackRequest,
):
    """
    情绪打卡

    记录用户当前情绪状态，返回 AI 的关怀回应
    """
    # 持久化到数据库
    mood_data = {
        "mood": request.mood.value,
        "intensity": request.intensity,
        "note": request.note,
    }
    await firestore_service.log_mood(current_user.uid, mood_data)

    # 创建情绪记录响应
    record = MoodRecord(
        mood=request.mood,
        intensity=request.intensity,
        note=request.note,
    )

    # 获取对应情绪的 AI 问候语
    mood_value = request.mood.value
    ai_response = FIRST_AID_GREETING.get(mood_value, FIRST_AID_GREETING["default"])

    return MoodTrackResponse(
        success=True,
        record=record,
        ai_response=ai_response,
    )


@router.get("/history")
async def get_mood_history(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    limit: int = 30,
):
    """
    获取情绪历史记录
    """
    history = await firestore_service.get_mood_history(current_user.uid, limit)
    return {"history": history}


@router.get("/greeting/{mood_type}")
async def get_mood_greeting(mood_type: str):
    """
    获取情绪急救模式的问候语
    """
    greeting = FIRST_AID_GREETING.get(mood_type, FIRST_AID_GREETING["default"])
    return {"mood": mood_type, "greeting": greeting}


@router.post("/hug", response_model=WarmHugResponse)
async def send_warm_hug(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
):
    """
    记录一次暖抱抱行为并返回安抚文案
    """
    mood_data = {
        "mood": "down",
        "intensity": 3,
        "note": "User requested warm hug",
    }
    saved = await firestore_service.log_mood(current_user.uid, mood_data)
    return WarmHugResponse(
        success=True,
        message="抱抱你。你已经很努力了，慢一点也没关系，我会一直在你这边。",
        recorded_at=saved.get("recorded_at"),
    )
