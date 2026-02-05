"""LetMeHappy Backend - 主应用入口"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import chat, mood, users, goals, journal, meditation, stats, reminders
from app.core.config import get_settings
from app.models.schemas import HealthResponse

settings = get_settings()

# 创建 FastAPI 应用
app = FastAPI(
    title=settings.project_name,
    description="LetMeHappy - 你的情绪治愈助手 API",
    version="0.1.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS 配置 - 允许所有来源以解决预检请求问题
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 开发环境允许所有来源
    allow_credentials=False,  # 使用 * 时必须为 False
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# 注册路由
app.include_router(chat.router, prefix=settings.api_v1_prefix)
app.include_router(mood.router, prefix=settings.api_v1_prefix)
app.include_router(users.router, prefix=settings.api_v1_prefix)
app.include_router(goals.router, prefix=settings.api_v1_prefix)
app.include_router(journal.router, prefix=settings.api_v1_prefix)
app.include_router(meditation.router, prefix=settings.api_v1_prefix)
app.include_router(stats.router, prefix=settings.api_v1_prefix)
app.include_router(reminders.router, prefix=settings.api_v1_prefix)


@app.get("/", response_model=HealthResponse)
async def root():
    """健康检查"""
    return HealthResponse()


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """健康检查端点"""
    return HealthResponse()
