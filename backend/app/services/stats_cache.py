"""User stats cache: Upstash Redis first, in-memory fallback."""

from __future__ import annotations

import copy
import json
import logging
import threading
import time
from typing import Any

from upstash_redis import Redis

from app.core.config import get_settings


_LOCK = threading.RLock()
_CACHE: dict[str, dict[str, Any]] = {}
DEFAULT_TTL_SECONDS = 30
logger = logging.getLogger(__name__)
_REDIS_CLIENT: Redis | None = None
_REDIS_DISABLED = False
_LAST_INVALIDATION_AT: dict[str, float] = {}
INVALIDATION_COOLDOWN_SECONDS = 5


def _cache_key(user_id: str) -> str:
    return f"stats:me:{user_id}"


def _get_redis_client() -> Redis | None:
    global _REDIS_CLIENT, _REDIS_DISABLED

    if _REDIS_DISABLED:
        return None
    if _REDIS_CLIENT is not None:
        return _REDIS_CLIENT

    settings = get_settings()
    if not settings.upstash_redis_rest_url or not settings.upstash_redis_rest_token:
        _REDIS_DISABLED = True
        logger.info("Stats cache Redis disabled: missing UPSTASH_REDIS_REST_URL/TOKEN")
        return None

    try:
        _REDIS_CLIENT = Redis(
            url=settings.upstash_redis_rest_url,
            token=settings.upstash_redis_rest_token,
        )
        logger.info("Stats cache Redis enabled")
    except Exception:
        logger.exception("Failed to initialize Upstash Redis client, fallback to memory cache")
        _REDIS_DISABLED = True
        return None

    return _REDIS_CLIENT


def get_cached_user_stats(user_id: str) -> dict[str, Any] | None:
    """Return cached stats for a user if cache entry is still valid."""
    redis_client = _get_redis_client()
    if redis_client is not None:
        try:
            value = redis_client.get(_cache_key(user_id))
            if value is None:
                return None
            if isinstance(value, (dict, list)):
                return copy.deepcopy(value)  # defensive copy
            if isinstance(value, bytes):
                return json.loads(value.decode("utf-8"))
            if isinstance(value, str):
                return json.loads(value)
        except Exception:
            logger.exception("Redis get cache failed, fallback to memory cache")

    now = time.time()
    with _LOCK:
        entry = _CACHE.get(user_id)
        if not entry:
            return None

        expires_at = float(entry.get("expires_at", 0))
        if expires_at <= now:
            _CACHE.pop(user_id, None)
            return None

        return copy.deepcopy(entry.get("data"))


def set_cached_user_stats(
    user_id: str,
    stats: dict[str, Any],
    ttl_seconds: int = DEFAULT_TTL_SECONDS,
) -> None:
    """Store user stats cache with TTL."""
    redis_client = _get_redis_client()
    if redis_client is not None:
        try:
            redis_client.set(
                _cache_key(user_id),
                json.dumps(stats, default=str),
                ex=max(1, ttl_seconds),
            )
            return
        except Exception:
            logger.exception("Redis set cache failed, fallback to memory cache")

    expires_at = time.time() + max(1, ttl_seconds)
    with _LOCK:
        _CACHE[user_id] = {
            "expires_at": expires_at,
            "data": copy.deepcopy(stats),
        }


def invalidate_user_stats_cache(user_id: str) -> None:
    """Invalidate cache for a specific user."""
    now = time.time()
    should_delete_redis = True
    with _LOCK:
        last_at = _LAST_INVALIDATION_AT.get(user_id)
        if last_at is not None and (now - last_at) < INVALIDATION_COOLDOWN_SECONDS:
            should_delete_redis = False
        else:
            _LAST_INVALIDATION_AT[user_id] = now
        _CACHE.pop(user_id, None)

    if not should_delete_redis:
        logger.debug("Skip Redis cache delete due to cooldown | uid=%s", user_id)
        return

    redis_client = _get_redis_client()
    if redis_client is not None:
        try:
            redis_client.delete(_cache_key(user_id))
        except Exception:
            logger.exception("Redis delete cache failed, continue memory invalidate")
