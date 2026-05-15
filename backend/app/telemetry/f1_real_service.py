from app.telemetry.f1_udp_listener import F1UDPListener
from app.telemetry.f1_real_parser import parse_f1_packet

listener = F1UDPListener()


def get_real_f1_packet():
    data = listener.receive()

    if not data:
        return None, None

    return parse_f1_packet(data)