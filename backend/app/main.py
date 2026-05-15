import asyncio
from fastapi import FastAPI

from app.api.ws import router as ws_router
from app.telemetry.f1_udp_worker import start_f1_udp_worker

app = FastAPI(
    title="F1 Telemetry API",
    version="0.1.0"
)

app.include_router(ws_router)


@app.on_event("startup")
async def startup_event():
    asyncio.create_task(start_f1_udp_worker())


@app.get("/")
def root():
    return {
        "message": "F1 Telemetry API running"
    }