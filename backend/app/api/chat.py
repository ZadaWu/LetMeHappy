"""聊天 API 路由"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sse_starlette.sse import EventSourceResponse

from app.middleware.auth import get_optional_user, CurrentUser
from app.models.schemas import ChatRequest, ChatResponse
from app.services.billing_service import check_and_increment_chat_usage, get_billing_snapshot
from app.services.llm_service import get_llm_client

router = APIRouter(prefix="/chat", tags=["Chat"])


@router.post("/completions", response_model=ChatResponse)
async def chat_completions(
    request: ChatRequest,
    current_user: Annotated[CurrentUser | None, Depends(get_optional_user)] = None,
):
    """
    聊天接口 (非流式)

    发送消息给 AI，获取完整回复
    """
    # current_user 可能为 None（未登录）或 CurrentUser（已登录）
    try:
        if current_user is not None:
            usage = await get_billing_snapshot(current_user.uid)
            if not usage.can_chat:
                raise HTTPException(
                    status_code=402,
                    detail={
                        "code": "CHAT_LIMIT_REACHED",
                        "message": "Free plan limit reached. Upgrade to continue unlimited chat.",
                        "usage": {
                            "monthly_used": usage.monthly_used,
                            "monthly_limit": usage.monthly_limit,
                            "daily_used": usage.daily_used,
                            "daily_limit_after_monthly": usage.daily_limit_after_monthly,
                        },
                    },
                )
            await check_and_increment_chat_usage(current_user.uid)

        llm = get_llm_client()

        # 转换 context 格式
        context = None
        if request.context:
            context = [
                {"role": msg.role.value, "content": msg.content}
                for msg in request.context
            ]

        # 获取 AI 回复
        response = await llm.chat(
            user_message=request.message,
            mood=request.mood.value if request.mood else None,
            context=context,
        )

        return ChatResponse(message=response)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI 服务暂时不可用: {str(e)}")


@router.post("/completions/stream")
async def chat_completions_stream(
    request: ChatRequest,
    current_user: Annotated[CurrentUser | None, Depends(get_optional_user)] = None,
):
    """
    聊天接口 (流式 SSE)

    发送消息给 AI，通过 Server-Sent Events 获取流式回复
    """
    # current_user 可能为 None（未登录）或 CurrentUser（已登录）

    async def generate():
        try:
            if current_user is not None:
                usage = await get_billing_snapshot(current_user.uid)
                if not usage.can_chat:
                    yield {
                        "event": "error",
                        "data": "CHAT_LIMIT_REACHED: Free plan limit reached. Upgrade to continue unlimited chat.",
                    }
                    return
                await check_and_increment_chat_usage(current_user.uid)

            llm = get_llm_client()

            # 转换 context 格式
            context = None
            if request.context:
                context = [
                    {"role": msg.role.value, "content": msg.content}
                    for msg in request.context
                ]

            async for chunk in llm.chat_stream(
                user_message=request.message,
                mood=request.mood.value if request.mood else None,
                context=context,
            ):
                yield {"event": "message", "data": chunk}

            yield {"event": "done", "data": "[DONE]"}

        except Exception as e:
            yield {"event": "error", "data": str(e)}

    return EventSourceResponse(generate())
