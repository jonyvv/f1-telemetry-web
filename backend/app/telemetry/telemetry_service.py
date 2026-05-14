from app.telemetry.udp_listener import UDPListener
from app.telemetry.packet_parser import parse_packet

listener = UDPListener()


def get_telemetry():

    while True:

        data = listener.receive()

        telemetry = parse_packet(data)

        if telemetry:
            return telemetry