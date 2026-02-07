"""Journal API 路由"""

import logging
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.middleware.auth import get_current_user, CurrentUser
from app.models.schemas import (
    JournalEntryCreate,
    JournalPolishRequest,
    JournalPolishResponse,
    JournalEntryResponse,
    JournalEntryUpdate,
)
from app.services import firestore_service
from app.services.llm_service import get_llm_client

router = APIRouter(prefix="/journal", tags=["journal"])
logger = logging.getLogger(__name__)


@router.post("", response_model=JournalEntryResponse)
async def create_journal_entry(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    request: JournalEntryCreate,
) -> JournalEntryResponse:
    """创建日记条目"""
    entry_data = request.model_dump(exclude_none=True)
    logger.info(
        "Journal create request received | uid=%s | title_len=%s | content_len=%s | mood=%s",
        current_user.uid,
        len(entry_data.get("title", "")),
        len(entry_data.get("content", "")),
        entry_data.get("mood"),
    )
    try:
        result = await firestore_service.create_journal_entry(current_user.uid, entry_data)
        logger.info(
            "Journal create succeeded | uid=%s | entry_id=%s | word_count=%s",
            current_user.uid,
            result.get("id"),
            result.get("word_count"),
        )
        return JournalEntryResponse(**result)
    except Exception:
        logger.exception(
            "Journal create failed | uid=%s | title=%r",
            current_user.uid,
            entry_data.get("title"),
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create journal entry",
        )


@router.get("", response_model=list[JournalEntryResponse])
async def get_journal_entries(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    limit: int = 50,
) -> list[JournalEntryResponse]:
    """获取用户日记列表"""
    entries = await firestore_service.get_journal_entries(current_user.uid, limit)
    return [JournalEntryResponse(**entry) for entry in entries]


@router.get("/{entry_id}", response_model=JournalEntryResponse)
async def get_journal_entry(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    entry_id: str,
) -> JournalEntryResponse:
    """获取单个日记详情"""
    entry = await firestore_service.get_journal_entry(entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    if entry.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to access this entry")
    return JournalEntryResponse(**entry)


@router.patch("/{entry_id}", response_model=JournalEntryResponse)
async def update_journal_entry(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    entry_id: str,
    request: JournalEntryUpdate,
) -> JournalEntryResponse:
    """更新日记条目"""
    entry = await firestore_service.get_journal_entry(entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    if entry.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to update this entry")

    updates = request.model_dump(exclude_none=True)
    result = await firestore_service.update_journal_entry(entry_id, updates)
    return JournalEntryResponse(**result)


@router.delete("/{entry_id}")
async def delete_journal_entry(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    entry_id: str,
) -> dict:
    """删除日记条目"""
    entry = await firestore_service.get_journal_entry(entry_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Journal entry not found")
    if entry.get("user_id") != current_user.uid:
        raise HTTPException(status_code=403, detail="Not authorized to delete this entry")

    await firestore_service.delete_journal_entry(entry_id)
    return {"success": True, "message": "Journal entry deleted"}


@router.post("/polish", response_model=JournalPolishResponse)
async def polish_journal_entry(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    request: JournalPolishRequest,
) -> JournalPolishResponse:
    """AI 润色日记内容"""
    logger.info(
        "Journal polish request received | uid=%s | title_len=%s | content_len=%s",
        current_user.uid,
        len(request.title or ""),
        len(request.content),
    )
    try:
        llm = get_llm_client()
        user_prompt = (
            "请润色下面的日记内容，要求：\n"
            "1) 保留原意，不要编造事实；\n"
            "2) 更自然、更有条理；\n"
            "3) 不要输出解释，只返回润色后的正文。\n\n"
            f"标题：{request.title or '（无）'}\n"
            f"正文：{request.content}"
        )
        polished = await llm.chat(user_message=user_prompt, mood=None, context=None)
        logger.info(
            "Journal polish succeeded | uid=%s | output_len=%s",
            current_user.uid,
            len(polished),
        )
        return JournalPolishResponse(polished_content=polished.strip())
    except Exception:
        logger.exception("Journal polish failed | uid=%s", current_user.uid)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to polish journal content",
        )
