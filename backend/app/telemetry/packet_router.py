from app.telemetry.telemetry_state import telemetry_state


def handle_car_telemetry(packet: dict):
    player_data = {
        "speed": packet.get("speed", 0),
        "throttle": packet.get("throttle", 0),
        "brake": packet.get("brake", 0),
        "gear": packet.get("gear", 0),
        "rpm": packet.get("rpm", 0),
        "drs": packet.get("drs", False),
    }

    return telemetry_state.update("player", player_data)


def handle_lap_data(packet: dict):
    lap_data = {
        "lap": packet.get("lap", 0),
        "position": packet.get("position", 0),
        "current_lap_time": packet.get("current_lap_time", 0),
        "last_lap_time": packet.get("last_lap_time", 0),
        "best_lap_time": packet.get("best_lap_time", 0),
        "sector_1": packet.get("sector_1", 0),
        "sector_2": packet.get("sector_2", 0),
        "sector_3": packet.get("sector_3", 0),
    }

    return telemetry_state.update("lap", lap_data)


def handle_car_status(packet: dict):
    status = {
        "fuel": packet.get("fuel", 0),
        "ers": packet.get("ers", 0),
        "tyre_compound": packet.get("tyre_compound", "UNKNOWN"),
        "tyre_wear": packet.get("tyre_wear", {}),
        "engine_temperature": packet.get("engine_temperature", 0),
    }

    return telemetry_state.update("car_status", status)


def handle_session(packet: dict):
    session = {
        "track": packet.get("track", "UNKNOWN"),
        "weather": packet.get("weather", "UNKNOWN"),
        "session_type": packet.get("session_type", "UNKNOWN"),
        "total_laps": packet.get("total_laps", 0),
    }

    return telemetry_state.update("session", session)


def handle_participants(packet: dict):
    participants = packet.get("participants", [])
    return telemetry_state.update("participants", participants)


def handle_event(packet: dict):
    event = {
        "type": packet.get("event_type", "UNKNOWN"),
        "message": packet.get("message", ""),
        "lap": packet.get("lap", 0),
    }

    return telemetry_state.add_event(event)


PACKET_HANDLERS = {
    "car_telemetry": handle_car_telemetry,
    "lap_data": handle_lap_data,
    "car_status": handle_car_status,
    "session": handle_session,
    "participants": handle_participants,
    "event": handle_event,
}


def route_packet(packet_type: str, packet_data: dict):
    handler = PACKET_HANDLERS.get(packet_type)

    if not handler:
        return telemetry_state.get_state()

    return handler(packet_data)