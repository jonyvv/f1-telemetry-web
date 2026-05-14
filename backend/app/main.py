from fastapi import FastAPI
from app.api.ws import router as ws_router

app = FastAPI(
    title="F1 Telemetry API",
    version="0.1.0"
)

app.include_router(ws_router)

@app.get("/")
def root():
    return {
        "message": "F1 Telemetry API running"
    }