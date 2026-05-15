from __future__ import annotations

import struct
from dataclasses import dataclass


@dataclass(slots=True)
class PacketHeader:
    packet_format: int
    game_year: int
    game_major_version: int
    game_minor_version: int
    packet_version: int
    packet_id: int
    session_uid: int
    session_time: float
    frame_identifier: int
    overall_frame_identifier: int
    player_car_index: int
    secondary_player_car_index: int


def read_packet_header(data: bytes) -> PacketHeader | None:
    if not data or len(data) < 29:
        return None

    packet_format = struct.unpack_from("<H", data, 0)[0]
    if packet_format != 2025:
        return None

    return PacketHeader(
        packet_format=packet_format,
        game_year=struct.unpack_from("<B", data, 2)[0],
        game_major_version=struct.unpack_from("<B", data, 3)[0],
        game_minor_version=struct.unpack_from("<B", data, 4)[0],
        packet_version=struct.unpack_from("<B", data, 5)[0],
        packet_id=struct.unpack_from("<B", data, 6)[0],
        session_uid=struct.unpack_from("<Q", data, 7)[0],
        session_time=struct.unpack_from("<f", data, 15)[0],
        frame_identifier=struct.unpack_from("<I", data, 19)[0],
        overall_frame_identifier=struct.unpack_from("<I", data, 23)[0],
        player_car_index=struct.unpack_from("<B", data, 27)[0],
        secondary_player_car_index=struct.unpack_from("<B", data, 28)[0],
    )
