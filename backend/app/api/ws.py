import asyncio
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.realtime.websocket_manager import manager
from app.telemetry.telemetry_state import telemetry_state

router = APIRouter()
logger = logging.getLogger(__name__)


@router.websocket("/ws/telemetry")
async def telemetry_websocket(websocket: WebSocket):
    await manager.connect(websocket)

    try:
        while True:
            current_state = telemetry_state.get_state()
            await websocket.send_json(current_state)

            # ~30 FPS. The UDP worker updates the shared state independently.
            await asyncio.sleep(0.033)

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
        logger.exception("Telemetry websocket loop failed")
