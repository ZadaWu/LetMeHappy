"""Firebase Admin SDK 初始化"""

import os
from pathlib import Path

import firebase_admin
from firebase_admin import credentials, auth

# Firebase 应用实例
_firebase_app = None


def get_firebase_app():
    """获取 Firebase 应用实例（单例模式）"""
    global _firebase_app

    if _firebase_app is not None:
        return _firebase_app

    # 优先从环境变量读取凭证路径
    cred_path = os.getenv("FIREBASE_CREDENTIALS_PATH")

    if not cred_path:
        # 默认查找项目根目录的 firebase-credentials.json
        backend_dir = Path(__file__).parent.parent.parent
        cred_path = backend_dir / "firebase-credentials.json"

    if not Path(cred_path).exists():
        raise FileNotFoundError(
            f"Firebase credentials file not found at {cred_path}. "
            "Please set FIREBASE_CREDENTIALS_PATH environment variable "
            "or place firebase-credentials.json in the backend directory."
        )

    cred = credentials.Certificate(str(cred_path))
    _firebase_app = firebase_admin.initialize_app(cred)

    return _firebase_app


def verify_id_token(id_token: str) -> dict:
    """
    验证 Firebase ID Token

    Args:
        id_token: 前端传来的 Firebase ID Token

    Returns:
        解码后的 token payload，包含 uid, email 等信息

    Raises:
        firebase_admin.auth.InvalidIdTokenError: Token 无效
        firebase_admin.auth.ExpiredIdTokenError: Token 已过期
        firebase_admin.auth.RevokedIdTokenError: Token 已被撤销
    """
    # 确保 Firebase 已初始化
    get_firebase_app()

    # 验证 token
    decoded_token = auth.verify_id_token(id_token)
    return decoded_token


def get_user_info(uid: str) -> auth.UserRecord:
    """
    通过 UID 获取用户信息

    Args:
        uid: Firebase Auth 用户 ID

    Returns:
        UserRecord 对象
    """
    get_firebase_app()
    return auth.get_user(uid)
