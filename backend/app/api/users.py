"""用户 API 路由"""

from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.middleware.auth import get_current_user, CurrentUser

router = APIRouter(prefix="/users", tags=["users"])


class UserResponse(BaseModel):
    """用户信息响应"""

    uid: str
    email: str | None = None
    name: str | None = None
    picture: str | None = None
    email_verified: bool = False


class UserUpdateRequest(BaseModel):
    """用户信息更新请求"""

    name: str | None = None


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
) -> UserResponse:
    """
    获取当前登录用户信息

    需要在请求头中携带 Firebase ID Token:
    Authorization: Bearer <id_token>
    """
    return UserResponse(
        uid=current_user.uid,
        email=current_user.email,
        name=current_user.name,
        picture=current_user.picture,
        email_verified=current_user.email_verified,
    )


@router.patch("/me", response_model=UserResponse)
async def update_current_user(
    current_user: Annotated[CurrentUser, Depends(get_current_user)],
    request: UserUpdateRequest,
) -> UserResponse:
    """
    更新当前用户信息

    目前支持更新：
    - name: 显示名称

    注意：这个接口目前只返回更新后的预期值，
    实际的用户数据持久化需要连接 Firestore 后实现。
    """
    # TODO: 实际更新 Firestore 中的用户数据
    # 目前只返回更新后的预期值

    return UserResponse(
        uid=current_user.uid,
        email=current_user.email,
        name=request.name if request.name else current_user.name,
        picture=current_user.picture,
        email_verified=current_user.email_verified,
    )
