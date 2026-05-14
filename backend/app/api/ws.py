import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.realtime.websocket_manager import manager
from app.telemetry.telemetry_service import get_telemetry
from app.storage.redis_client import redis_client
from app.storage.telemetry_repository import save_telemetry

router = APIRouter()


@router.websocket("/ws/telemetry")
async def telemetry_websocket(websocket: WebSocket):
    await manager.connect(websocket)

    try:
        while True:
            telemetry = get_telemetry()

            if telemetry:
                redis_client.set("latest_telemetry", json.dumps(telemetry))
                await save_telemetry(telemetry)
                await websocket.send_json(telemetry)

    except WebSocketDisconnect:
        manager.disconnect(websocket)