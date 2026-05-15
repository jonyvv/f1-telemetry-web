from app.telemetry.telemetry_state import telemetry_state


def route_packet(packet_type: str, packet_data: dict):
    return telemetry_state.apply_packet(packet_type, packet_data)
