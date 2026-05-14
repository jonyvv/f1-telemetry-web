from f1_25_telemetry.packets import PacketCarTelemetryData


def parse_packet(data: bytes):

    try:
        packet = PacketCarTelemetryData.unpack(data)

        player = packet.carTelemetryData[0]

        return {
            "speed": player.speed,
            "throttle": round(player.throttle * 100),
            "brake": round(player.brake * 100),
            "gear": player.gear,
            "rpm": player.engineRPM,
            "drs": bool(player.drs),
        }

    except Exception:
        return None