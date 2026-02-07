"""LLM 服务 - 封装对 DeepSeek/Qwen 的调用"""

import json
from abc import ABC, abstractmethod
from collections.abc import AsyncGenerator
from typing import Any

import httpx

from app.core.config import get_settings
from app.core.prompts import build_chat_prompt


class LLMClient(ABC):
    """LLM 客户端抽象基类"""

    @abstractmethod
    async def chat(
        self,
        user_message: str,
        mood: str | None = None,
        context: list[dict] | None = None,
    ) -> str:
        """非流式聊天"""
        pass

    @abstractmethod
    async def chat_stream(
        self,
        user_message: str,
        mood: str | None = None,
        context: list[dict] | None = None,
    ) -> AsyncGenerator[str, None]:
        """流式聊天"""
        pass


class DeepSeekClient(LLMClient):
    """DeepSeek API 客户端"""

    def __init__(self):
        settings = get_settings()
        self.api_key = settings.deepseek_api_key
        self.base_url = settings.deepseek_base_url
        self.model = settings.deepseek_model

    async def chat(
        self,
        user_message: str,
        mood: str | None = None,
        context: list[dict] | None = None,
    ) -> str:
        messages = build_chat_prompt(user_message, mood, context)

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": self.model,
                    "messages": messages,
                    "temperature": 0.8,
                    "max_tokens": 500,
                },
                timeout=30.0,
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    async def chat_stream(
        self,
        user_message: str,
        mood: str | None = None,
        context: list[dict] | None = None,
    ) -> AsyncGenerator[str, None]:
        messages = build_chat_prompt(user_message, mood, context)

        async with httpx.AsyncClient() as client:
            async with client.stream(
                "POST",
                f"{self.base_url}/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": self.model,
                    "messages": messages,
                    "temperature": 0.8,
                    "max_tokens": 500,
                    "stream": True,
                },
                timeout=60.0,
            ) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data = line[6:]
                        if data == "[DONE]":
                            break
                        try:
                            chunk = json.loads(data)
                            content = chunk["choices"][0]["delta"].get("content", "")
                            if content:
                                yield content
                        except json.JSONDecodeError:
                            continue


class QwenClient(LLMClient):
    """通义千问 API 客户端"""

    def __init__(self):
        settings = get_settings()
        self.api_key = settings.qwen_api_key
        self.base_url = settings.qwen_base_url
        self.model = settings.qwen_model

    async def chat(
        self,
        user_message: str,
        mood: str | None = None,
        context: list[dict] | None = None,
    ) -> str:
        messages = build_chat_prompt(user_message, mood, context)

        async with httpx.AsyncClient() as client:
            response = await client.post(
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": self.model,
                    "messages": messages,
                    "temperature": 0.8,
                    "max_tokens": 500,
                },
                timeout=30.0,
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    async def chat_stream(
        self,
        user_message: str,
        mood: str | None = None,
        context: list[dict] | None = None,
    ) -> AsyncGenerator[str, None]:
        messages = build_chat_prompt(user_message, mood, context)

        async with httpx.AsyncClient() as client:
            async with client.stream(
                "POST",
                f"{self.base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": self.model,
                    "messages": messages,
                    "temperature": 0.8,
                    "max_tokens": 500,
                    "stream": True,
                },
                timeout=60.0,
            ) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if line.startswith("data: "):
                        data = line[6:]
                        if data == "[DONE]":
                            break
                        try:
                            chunk = json.loads(data)
                            content = chunk["choices"][0]["delta"].get("content", "")
                            if content:
                                yield content
                        except json.JSONDecodeError:
                            continue


class MockLLMClient(LLMClient):
    """Mock LLM 客户端 - 用于开发测试"""

    MOCK_RESPONSES = {
        "sad": "唉，听起来你今天过得不太好... 没关系，有什么事就跟我说说吧，我一直都在。",
        "angry": "太过分了！他们怎么能这样对你？别憋着，跟我说说发生了什么，我帮你骂他！",
        "anxious": "我理解你的担心... 要不我们先深呼吸一下？有我在呢，一切都会慢慢好起来的。",
        "default": "我听到了，能感受到你现在的心情。有什么想说的尽管说，我在这里陪着你。",
    }

    async def chat(
        self,
        user_message: str,
        mood: str | None = None,
        context: list[dict] | None = None,
    ) -> str:
        return self.MOCK_RESPONSES.get(mood or "default", self.MOCK_RESPONSES["default"])

    async def chat_stream(
        self,
        user_message: str,
        mood: str | None = None,
        context: list[dict] | None = None,
    ) -> AsyncGenerator[str, None]:
        response = self.MOCK_RESPONSES.get(
            mood or "default", self.MOCK_RESPONSES["default"]
        )
        # 模拟流式输出，每次输出几个字符
        for i in range(0, len(response), 3):
            yield response[i : i + 3]


def get_llm_client() -> LLMClient:
    """获取 LLM 客户端实例"""
    settings = get_settings()

    if settings.debug and not settings.deepseek_api_key and not settings.qwen_api_key:
        return MockLLMClient()

    if settings.llm_provider == "deepseek":
        return DeepSeekClient()
    elif settings.llm_provider == "qwen":
        return QwenClient()
    else:
        return MockLLMClient()
