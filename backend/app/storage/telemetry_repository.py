from __future__ import annotations

import asyncio
import logging
import math
from datetime import datetime, timezone
from typing import Any

from app.storage.mongo_client import database

logger = logging.getLogger(__name__)
collection = database["car_telemetry"]

_buffer: list[dict[str, Any]] = []
_buffer_lock = asyncio.Lock()


def sanitize_for_mongo(value: Any):
    if isinstance(value, dict):
        return {key: sanitize_for_mongo(item) for key, item in value.items()}

    if isinstance(value, list):
        return [sanitize_for_mongo(item) for item in value]

    if isinstance(value, float):
        if not math.isfinite(value):
            return 0.0
        return value

    if isinstance(value, int):
        if value > 9223372036854775807 or value < -9223372036854775808:
            return str(value)
        return value

    return value


async def queue_telemetry(data: dict):
    document = sanitize_for_mongo(
        {
            **data,
            "created_at": datetime.now(timezone.utc),
        }
    )
    async with _buffer_lock:
        _buffer.append(document)


async def flush_telemetry_batch():
    async with _buffer_lock:
        if not _buffer:
            return
        batch = list(_buffer)
        _buffer.clear()

    try:
        await collection.insert_many(batch, ordered=False)
    except Exception:
        logger.exception("Failed to flush telemetry batch to MongoDB")


async def telemetry_batch_loop(interval_seconds: float = 1.0):
    while True:
        try:
            await flush_telemetry_batch()
        except Exception:
            logger.exception("Mongo telemetry batch loop failed")
        await asyncio.sleep(interval_seconds)


async def save_telemetry(data: dict):
    await queue_telemetry(data)
