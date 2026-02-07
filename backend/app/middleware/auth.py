"""认证中间件 - Firebase Token 验证"""

from typing import Annotated, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel

from app.core.firebase import verify_id_token

# Bearer Token 提取器
security = HTTPBearer(auto_error=False)


class CurrentUser(BaseModel):
    """当前登录用户信息"""

    uid: str
    email: str | None = None
    name: str | None = None
    picture: str | None = None
    email_verified: bool = False

    class Config:
        frozen = True


async def get_current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(security)
    ],
) -> CurrentUser:
    """
    验证 Firebase ID Token 并返回当前用户

    用作 FastAPI 依赖注入，自动从 Authorization header 提取 Bearer token

    Raises:
        HTTPException 401: 未提供 token 或 token 无效
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials

    try:
        decoded_token = verify_id_token(token)

        return CurrentUser(
            uid=decoded_token["uid"],
            email=decoded_token.get("email"),
            name=decoded_token.get("name"),
            picture=decoded_token.get("picture"),
            email_verified=decoded_token.get("email_verified", False),
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid authentication token: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )


async def get_optional_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None, Depends(security)
    ],
) -> CurrentUser | None:
    """
    可选的用户验证 - 如果提供了 token 就验证，没有就返回 None

    用于同时支持登录和未登录用户的 API
    """
    if not credentials:
        return None

    try:
        return await get_current_user(credentials)
    except HTTPException:
        return None
