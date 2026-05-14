from datetime import datetime
from app.storage.mongo_client import database

collection = database["car_telemetry"]


async def save_telemetry(data: dict):
    document = {
        **data,
        "created_at": datetime.utcnow()
    }

    await collection.insert_one(document)