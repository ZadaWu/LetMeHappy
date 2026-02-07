"""Pydantic 模型 - 请求/响应 Schema"""

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


class MoodType(str, Enum):
    """情绪类型"""

    # 正面情绪
    PEACEFUL = "peaceful"
    HAPPY = "happy"
    EXCITED = "excited"
    # 负面情绪
    SAD = "sad"
    ANGRY = "angry"
    DOWN = "down"
    # 兼容旧值
    CALM = "calm"
    ANXIOUS = "anxious"


class MessageRole(str, Enum):
    """消息角色"""

    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


# =====================================================
# Chat 相关模型
# =====================================================


class ChatMessage(BaseModel):
    """聊天消息"""

    role: MessageRole
    content: str
    timestamp: datetime | None = None
    sentiment_label: str | None = None


class ChatRequest(BaseModel):
    """聊天请求"""

    message: str = Field(..., min_length=1, max_length=2000)
    mood: MoodType | None = None
    context: list[ChatMessage] | None = Field(default=None, max_length=10)
    stream: bool = True


class ChatResponse(BaseModel):
    """聊天响应 (非流式)"""

    message: str
    sentiment_label: str | None = None
    created_at: datetime = Field(default_factory=datetime.now)


class BillingUsageResponse(BaseModel):
    """Billing usage snapshot."""

    monthly_used: int
    daily_used: int
    monthly_limit: int
    daily_limit_after_monthly: int
    remaining_this_month: int
    remaining_today_after_limit: int
    can_chat: bool


class BillingStatusResponse(BaseModel):
    """Billing status."""

    plan: str
    status: str
    provider: str
    ads_enabled: bool
    period_ends_at: datetime | None = None
    usage: BillingUsageResponse
    updated_at: datetime


class BillingSubscribeRequest(BaseModel):
    """Create checkout link request."""

    cycle: str = Field(..., pattern="^(monthly|yearly)$")


class BillingSubscribeResponse(BaseModel):
    """Checkout link response."""

    plan: str
    provider: str
    checkout_url: str


class BillingAdminActivateRequest(BaseModel):
    """Admin activation request."""

    user_id: str = Field(..., min_length=1)
    cycle: str = Field(..., pattern="^(monthly|yearly)$")


# =====================================================
# Mood 相关模型
# =====================================================


class MoodRecord(BaseModel):
    """情绪记录"""

    mood: MoodType
    intensity: int = Field(..., ge=1, le=10)
    note: str | None = None
    recorded_at: datetime = Field(default_factory=datetime.now)


class MoodTrackRequest(BaseModel):
    """情绪打卡请求"""

    mood: MoodType
    intensity: int = Field(default=5, ge=1, le=10)
    note: str | None = Field(default=None, max_length=500)


class MoodTrackResponse(BaseModel):
    """情绪打卡响应"""

    success: bool
    record: MoodRecord
    ai_response: str | None = None


# =====================================================
# 通用模型
# =====================================================


class HealthResponse(BaseModel):
    """健康检查响应"""

    status: str = "ok"
    version: str = "0.1.0"
    timestamp: datetime = Field(default_factory=datetime.now)


# =====================================================
# Goals 相关模型
# =====================================================


class GoalCreate(BaseModel):
    """创建目标请求"""

    title: str = Field(..., min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    deadline: datetime | None = None
    reminder_frequency: str | None = Field(default=None, pattern="^(daily|weekly|none)$")


class GoalResponse(BaseModel):
    """目标响应"""

    id: str
    user_id: str
    title: str
    description: str | None = None
    deadline: datetime | None = None
    reminder_frequency: str | None = None
    progress: int = 0
    is_active: bool = True
    check_in_count: int = 0
    last_check_in: datetime | None = None
    completed_at: datetime | None = None
    created_at: datetime
    updated_at: datetime


class GoalUpdate(BaseModel):
    """更新目标请求"""

    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    deadline: datetime | None = None
    reminder_frequency: str | None = None
    progress: int | None = Field(default=None, ge=0, le=100)


class GoalCheckInRequest(BaseModel):
    """目标打卡请求"""

    progress_increment: int = Field(default=5, ge=1, le=100)


class GoalCheckInResponse(BaseModel):
    """目标打卡响应"""

    success: bool
    goal: GoalResponse
    progress_before: int
    progress_after: int


# =====================================================
# Milestones 相关模型
# =====================================================


class MilestoneCreate(BaseModel):
    """创建里程碑请求"""

    title: str = Field(..., min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=500)


class MilestoneResponse(BaseModel):
    """里程碑响应"""

    id: str
    title: str
    description: str | None = None
    completed: bool = False
    in_progress: bool = False
    created_at: datetime


class MilestoneUpdate(BaseModel):
    """更新里程碑请求"""

    title: str | None = None
    description: str | None = None
    completed: bool | None = None
    in_progress: bool | None = None


# =====================================================
# Reminders 相关模型
# =====================================================


class ReminderCreate(BaseModel):
    """创建提醒请求"""

    goal_id: str
    frequency: str = Field(..., pattern="^(daily|weekly|custom)$")
    time: str = Field(..., pattern="^([01]?[0-9]|2[0-3]):[0-5][0-9]$")  # HH:MM format
    push_notification: bool = True
    email_reminder: bool = False
    sound_alert: bool = True


class ReminderResponse(BaseModel):
    """提醒响应"""

    id: str
    user_id: str
    goal_id: str
    frequency: str
    time: str
    push_notification: bool
    email_reminder: bool
    sound_alert: bool
    is_active: bool
    created_at: datetime


class ReminderUpdate(BaseModel):
    """更新提醒请求"""

    frequency: str | None = None
    time: str | None = None
    push_notification: bool | None = None
    email_reminder: bool | None = None
    sound_alert: bool | None = None
    is_active: bool | None = None


# =====================================================
# Journal 相关模型
# =====================================================


class JournalEntryCreate(BaseModel):
    """创建日记请求"""

    title: str | None = Field(default=None, max_length=200)
    content: str = Field(..., min_length=1, max_length=10000)
    mood: MoodType | None = None
    tags: list[str] | None = None


class JournalEntryResponse(BaseModel):
    """日记响应"""

    id: str
    user_id: str
    title: str | None = None
    content: str
    mood: MoodType | None = None
    tags: list[str] | None = None
    word_count: int
    created_at: datetime
    updated_at: datetime


class JournalEntryUpdate(BaseModel):
    """更新日记请求"""

    title: str | None = None
    content: str | None = None
    mood: MoodType | None = None
    tags: list[str] | None = None


class JournalPolishRequest(BaseModel):
    """日记润色请求"""

    title: str | None = Field(default=None, max_length=200)
    content: str = Field(..., min_length=1, max_length=10000)


class JournalPolishResponse(BaseModel):
    """日记润色响应"""

    polished_content: str


# =====================================================
# Meditation 相关模型
# =====================================================


class MeditationSessionCreate(BaseModel):
    """记录冥想会话请求"""

    duration_seconds: int = Field(..., ge=1)
    session_type: str = Field(default="breathing", pattern="^(breathing|guided|silent)$")
    completed: bool = True


class MeditationSessionResponse(BaseModel):
    """冥想会话响应"""

    id: str
    user_id: str
    duration_seconds: int
    session_type: str
    completed: bool
    completed_at: datetime


class MeditationStatsResponse(BaseModel):
    """冥想统计响应"""

    total_sessions: int
    total_duration_seconds: int
    total_duration_formatted: str


# =====================================================
# User Stats 相关模型
# =====================================================


class UserStatsResponse(BaseModel):
    """用户统计响应"""

    check_ins: int
    day_streak: int
    top_mood: str | None
    journal_entries: int
    active_goals: int
    completed_goals: int
    meditation: MeditationStatsResponse


class WarmHugResponse(BaseModel):
    """暖抱抱响应"""

    success: bool
    message: str
    recorded_at: datetime = Field(default_factory=datetime.now)
