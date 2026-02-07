"""应用配置"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """应用设置"""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
    )

    # API 配置
    api_v1_prefix: str = "/api/v1"
    project_name: str = "LetMeHappy"
    debug: bool = True

    # CORS (支持逗号分隔的字符串或 JSON 数组)
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    # LLM 配置
    llm_provider: str = "deepseek"  # deepseek 或 qwen
    deepseek_api_key: str = ""
    deepseek_base_url: str = "https://api.deepseek.com"
    deepseek_model: str = "deepseek-chat"

    qwen_api_key: str = ""
    qwen_base_url: str = "https://dashscope.aliyuncs.com/compatible-mode/v1"
    qwen_model: str = "qwen-turbo"

    # 上下文配置
    max_context_messages: int = 5

    # Cache / Redis
    upstash_redis_rest_url: str = ""
    upstash_redis_rest_token: str = ""

    # Billing
    billing_monthly_limit: int = 300
    billing_daily_limit_after_monthly: int = 10
    wise_monthly_checkout_url: str = ""
    wise_yearly_checkout_url: str = ""
    billing_admin_secret: str = ""

    @property
    def cors_origins_list(self) -> list[str]:
        """获取 CORS origins 列表"""
        return [origin.strip() for origin in self.cors_origins.split(",")]


@lru_cache
def get_settings() -> Settings:
    """获取缓存的设置实例"""
    return Settings()
