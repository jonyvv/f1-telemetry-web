import asyncio
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.realtime.websocket_manager import manager
from app.telemetry.simulator import generate_fake_telemetry

router = APIRouter()


@router.websocket("/ws/telemetry")
async def telemetry_websocket(websocket: WebSocket):
    await manager.connect(websocket)

    try:
        while True:
            data = generate_fake_telemetry()
            await websocket.send_json(data)
            await asyncio.sleep(0.5)

    except WebSocketDisconnect:
        manager.disconnect(websocket)