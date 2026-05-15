import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.realtime.websocket_manager import manager
from app.telemetry.simulator import generate_fake_packet
from app.telemetry.packet_router import route_packet
from app.storage.redis_client import redis_client
from app.storage.telemetry_repository import save_telemetry
from app.telemetry.simulator import generate_multi_driver_data
from app.telemetry.simulator import generate_track_positions

router = APIRouter()


@router.websocket("/ws/telemetry")
async def telemetry_websocket(websocket: WebSocket):
    await manager.connect(websocket)

    try:
        while True:
            packet_type, packet_data = generate_fake_packet()

            current_state = route_packet(packet_type, packet_data)

            redis_client.set("latest_telemetry", json.dumps(current_state))
            await save_telemetry({
                "packet_type": packet_type,
                "data": packet_data,
                "state": current_state
            })
            current_state["drivers"] = generate_multi_driver_data()
            current_state["track_map"] = generate_track_positions()
            await websocket.send_json(current_state)

            await asyncio.sleep(0.4)

    except WebSocketDisconnect:
        manager.disconnect(websocket)