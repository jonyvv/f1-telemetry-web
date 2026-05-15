import asyncio
import json
import logging
import os

from app.telemetry.f1_real_service import get_real_f1_packet
from app.telemetry.packet_router import route_packet
from app.storage.redis_client import redis_client

logger = logging.getLogger(__name__)
DEBUG_TELEMETRY = os.getenv("DEBUG_TELEMETRY", "false").lower() in {"1", "true", "yes", "on"}


async def start_f1_udp_worker():
    logger.info("F1 UDP worker started on port 20777")

    while True:
        try:
            packet_type, packet_data = await asyncio.to_thread(get_real_f1_packet)
            if not packet_type or not packet_data:
                await asyncio.sleep(0.001)
                continue

            current_state = route_packet(packet_type, packet_data)

            try:
                redis_client.set("latest_telemetry", json.dumps(current_state))
            except Exception:
                logger.exception("Failed to write latest_telemetry to Redis")

        except Exception:
            logger.exception("Unhandled error in UDP worker loop")

        if DEBUG_TELEMETRY:
            await asyncio.sleep(0.001)
