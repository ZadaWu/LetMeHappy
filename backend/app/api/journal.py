"""Journal API 路由"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException

from app.middleware.auth import get_current_user, CurrentUser
from app.models.schemas import (
    JournalEntryCreate,
    JournalEntryResponse,
    JournalEntryUpdate,
)
from app.services import firestore_service

router = APIRouter(prefix="/journal", tags=["journal"])


@router.post("", response_model=JournalEntryResponse)
async def create_journal_entry(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    request: JournalEntryCreate,
) -> JournalEntryResponse:
    """创建日记条目"""
    entry_data = request.model_dump(exclude_none=True)
    result = await firestore_service.create_journal_entry(current_user.uid, entry_data)
    return JournalEntryResponse(**result)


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
