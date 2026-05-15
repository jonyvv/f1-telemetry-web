from __future__ import annotations

import logging
import math
import os
import struct
from dataclasses import asdict, dataclass
from typing import Any

from app.telemetry.f1_packet_header import PacketHeader, read_packet_header

logger = logging.getLogger(__name__)

DEBUG_TELEMETRY = os.getenv("DEBUG_TELEMETRY", "false").lower() in {"1", "true", "yes", "on"}

HEADER_SIZE = 29
MAX_CARS = 22
MAX_PARTICIPANT_NAME_LEN = 32
MAX_ERS_STORE_ENERGY = 4_000_000.0

PACKET_IDS = {
    0: "motion",
    1: "session",
    2: "lap_data",
    3: "event",
    4: "participants",
    6: "car_telemetry",
    7: "car_status",
    10: "car_damage",
    11: "session_history",
    12: "tyre_sets",
    13: "motion_ex",
    15: "lap_positions",
}

# Source of truth for packet sizes:
# - Header: 29 bytes
# - Participants packet: 1284 bytes => 29 + 1 + 22 * 57
# - Lap data packet: 1285 bytes => 29 + 22 * 57 + 2
# - Car telemetry packet: 1352 bytes => 29 + 22 * 60 + 3
# - Car status packet: 1239 bytes => 29 + 22 * 55
# - Car damage packet: 1041 bytes => 29 + 22 * 46
# - Motion packet: 1349 bytes => 29 + 22 * 60
PARTICIPANT_SIZE = 57
LAP_DATA_SIZE = 57
CAR_TELEMETRY_SIZE = 60
CAR_STATUS_SIZE = 55
CAR_DAMAGE_SIZE = 46
MOTION_DATA_SIZE = 60

TEAM_NAMES = {
    0: "Mercedes",
    1: "Ferrari",
    2: "Red Bull Racing",
    3: "Williams",
    4: "Aston Martin",
    5: "Alpine",
    6: "RB",
    7: "Haas",
    8: "McLaren",
    9: "Sauber",
    41: "F1 Generic",
    104: "F1 Custom Team",
    129: "Konnersport",
    142: "APXGP '24",
    154: "APXGP '25",
    155: "Konnersport '24",
    158: "Art GP '24",
    159: "Campos '24",
    160: "Rodin Motorsport '24",
    161: "AIX Racing '24",
    162: "DAMS '24",
    163: "Hitech '24",
    164: "MP Motorsport '24",
    165: "Prema '24",
    166: "Trident '24",
    167: "Van Amersfoort Racing '24",
    168: "Invicta '24",
    185: "Mercedes '24",
    186: "Ferrari '24",
    187: "Red Bull Racing '24",
    188: "Williams '24",
    189: "Aston Martin '24",
    190: "Alpine '24",
    191: "RB '24",
    192: "Haas '24",
    193: "McLaren '24",
    194: "Sauber '24",
}

DRIVER_NAMES = {
    0: "SAINZ",
    2: "RICCIARDO",
    3: "ALONSO",
    7: "HAMILTON",
    9: "VERSTAPPEN",
    10: "HULKENBERG",
    11: "MAGNUSSEN",
    14: "PEREZ",
    15: "BOTTAS",
    17: "OCON",
    19: "STROLL",
    20: "ARRON BARNES",
    21: "MARTIN GILES",
    22: "ALEX MURRAY",
    23: "LUCAS ROTH",
    24: "IGOR CORREIA",
    25: "SOPHIE LEVASSEUR",
    26: "JONAS SCHIFFER",
    27: "ALAIN FOREST",
    28: "JAY LETOURNEAU",
    29: "ESTO SAARI",
    30: "YASAR ATIYEH",
    31: "CALLISTO CALABRESI",
    32: "NAOTA IZUMI",
    33: "HOWARD CLARKE",
    34: "LARS KAUFMANN",
    35: "MARIE LAURSEN",
    36: "FLAVIO NIEVES",
    38: "KLIMEK MICHALSKI",
    39: "SANTIAGO MORENO",
    40: "BENJAMIN COPPENS",
    41: "NOAH VISSER",
    50: "RUSSELL",
    54: "NORRIS",
    58: "LECLERC",
    59: "GASLY",
    62: "ALBON",
    77: "SENNA",
    80: "ZHOU",
    83: "JUAN MANUEL CORREA",
    90: "SCHUMACHER",
    94: "TSUNODA",
    102: "AIDAN JACKSON",
    104: "F1 CUSTOM TEAM",
    109: "BUTTON",
    110: "COULTHARD",
    116: "VERSCHOOR",
    123: "ENZO FITTIPALDI",
    125: "WEBBER",
    126: "VILLENEUVE",
    127: "CALLIE MAYER",
    132: "SARGEANT",
    136: "DOOHAN",
    137: "CORDEEL",
    138: "HAUGER",
    145: "MALONEY",
    146: "MARTINS",
    147: "BEARMAN",
    148: "CRAWFORD",
    149: "HADJAR",
    152: "STANEK",
    153: "MAINI",
    154: "APXGP '25",
    156: "BRENDON LEIGH",
    157: "DAVID TONIZZA",
    158: "JARNO OPMEER",
    159: "LUCAS BLAKELEY",
    160: "PAUL ARON",
    161: "BORTOLETO",
    162: "COLAPINTO",
    163: "TAYLOR BARNARD",
    164: "JOSHUA DURKSEN",
    165: "ANTONELLI",
    166: "RITOMO MIYATA",
    167: "RAFAEL VILLAGOMEZ",
    168: "ZAK O'SULLIVAN",
    169: "PEPE MARTI",
}

TRACK_NAMES = {
    -1: "Unknown",
    0: "Melbourne",
    2: "Shanghai",
    3: "Sakhir",
    4: "Catalunya",
    5: "Monaco",
    6: "Montreal",
    7: "Silverstone",
    9: "Hungaroring",
    10: "Spa",
    11: "Monza",
    12: "Singapore",
    13: "Suzuka",
    14: "Abu Dhabi",
    15: "Texas",
    16: "Brazil",
    17: "Austria",
    19: "Mexico",
    20: "Baku",
    26: "Zandvoort",
    27: "Imola",
    29: "Jeddah",
    30: "Miami",
    31: "Las Vegas",
    32: "Losail",
    39: "Silverstone Reverse",
    40: "Austria Reverse",
    41: "Zandvoort Reverse",
}

SESSION_TYPES = {
    0: "Unknown",
    1: "Practice 1",
    2: "Practice 2",
    3: "Practice 3",
    4: "Short Practice",
    5: "Qualifying 1",
    6: "Qualifying 2",
    7: "Qualifying 3",
    8: "Short Qualifying",
    9: "One-Shot Qualifying",
    10: "Sprint Shootout 1",
    11: "Sprint Shootout 2",
    12: "Sprint Shootout 3",
    13: "Short Sprint Shootout",
    14: "One-Shot Sprint Shootout",
    15: "Race",
    16: "Race 2",
    17: "Race 3",
    18: "Time Trial",
}

WEATHER_NAMES = {
    0: "CLEAR",
    1: "LIGHT_CLOUD",
    2: "OVERCAST",
    3: "LIGHT_RAIN",
    4: "HEAVY_RAIN",
    5: "STORM",
}

ACTUAL_TYRE_COMPOUNDS = {
    7: "INTER",
    8: "WET",
    9: "DRY",
    10: "WET",
    11: "SUPERSOFT",
    12: "SOFT",
    13: "MEDIUM",
    14: "HARD",
    15: "WET",
    16: "C5",
    17: "C4",
    18: "C3",
    19: "C2",
    20: "C1",
    21: "C6",
    22: "HARD",
}

VISUAL_TYRE_COMPOUNDS = {
    7: "INTER",
    8: "WET",
    16: "BLANDOS",
    17: "MEDIOS",
    18: "DUROS",
}

EVENT_CODES = {
    b"SSTA": "SESSION_STARTED",
    b"SEND": "SESSION_ENDED",
    b"FTLP": "FASTEST_LAP",
    b"RTMT": "RETIREMENT",
    b"DRSE": "DRS_ENABLED",
    b"DRSD": "DRS_DISABLED",
    b"TMPT": "TEAMMATE_IN_PITS",
    b"CHQF": "CHEQUERED_FLAG",
    b"RCWN": "RACE_WINNER",
    b"PENA": "PENALTY",
    b"SPTP": "SPEED_TRAP",
    b"STLG": "START_LIGHTS",
    b"LGOT": "LIGHTS_OUT",
    b"DTSV": "DRIVE_THROUGH_SERVED",
    b"SGSV": "STOP_GO_SERVED",
    b"FLBK": "FLASHBACK",
    b"BUTN": "BUTTON_STATUS",
    b"RDFL": "RED_FLAG",
    b"OVTK": "OVERTAKE",
    b"SCAR": "SAFETY_CAR",
    b"COLL": "COLLISION",
}


@dataclass(slots=True)
class ParticipantData:
    index: int
    ai_controlled: int
    driver_id: int
    network_id: int
    team_id: int
    my_team: int
    race_number: int
    nationality: int
    name: str
    your_telemetry: int
    show_online_names: int
    tech_level: int
    platform: int
    num_colours: int


@dataclass(slots=True)
class LapData:
    index: int
    last_lap_time: float
    current_lap_time: float
    sector_1: float
    sector_2: float
    sector_3: float
    delta_to_car_in_front: float
    delta_to_leader: float
    lap_distance: float
    total_distance: float
    safety_car_delta: float
    car_position: int
    current_lap_num: int
    sector: int
    current_lap_invalid: int
    penalties: int
    num_pit_stops: int
    driver_status: int
    result_status: int


@dataclass(slots=True)
class CarTelemetryData:
    index: int
    speed: int
    throttle: int
    brake: int
    gear: int
    rpm: int
    drs: bool


@dataclass(slots=True)
class CarStatusData:
    index: int
    fuel_in_tank: float
    fuel_remaining_laps: float
    ers_store_energy: float
    ers_percent: int
    actual_tyre_compound: int
    actual_tyre_compound_name: str
    visual_tyre_compound: int
    visual_tyre_compound_name: str
    tyre_compound: str
    tyres_age_laps: int
    drs_allowed: bool


@dataclass(slots=True)
class CarDamageData:
    index: int
    tyre_wear: dict[str, int]
    tyre_damage: dict[str, int]
    brake_damage: dict[str, int]
    tyre_blisters: dict[str, int]
    front_left_wing_damage: int
    front_right_wing_damage: int
    rear_wing_damage: int
    floor_damage: int
    diffuser_damage: int
    sidepod_damage: int
    drs_fault: bool
    ers_fault: bool
    gearbox_damage: int
    engine_damage: int


@dataclass(slots=True)
class MotionData:
    index: int
    world_x: float
    world_y: float
    world_z: float


@dataclass(slots=True)
class SessionData:
    weather: str
    weather_id: int
    total_laps: int
    track_id: int
    track: str
    session_type_id: int
    session_type: str
    track_length: int
    sector_2_lap_distance_start: float
    sector_3_lap_distance_start: float


def debug_log(message: str, **extra: Any) -> None:
    if DEBUG_TELEMETRY:
        logger.info("%s | %s", message, extra)


def clamp(value: float, minimum: float, maximum: float) -> float:
    return max(minimum, min(maximum, value))


def safe_float(value: Any, default: float = 0.0, minimum: float | None = None, maximum: float | None = None) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        return default

    if not math.isfinite(number):
        return default

    if minimum is not None and number < minimum:
        return default

    if maximum is not None and number > maximum:
        return default

    return number


def safe_int(value: Any, default: int = 0, minimum: int | None = None, maximum: int | None = None) -> int:
    try:
        number = int(value)
    except (TypeError, ValueError):
        return default

    if minimum is not None and number < minimum:
        return default

    if maximum is not None and number > maximum:
        return default

    return number


def safe_percent(value: Any, default: int = 0) -> int:
    number = safe_float(value, default=float(default))
    return safe_int(round(clamp(number, 0.0, 100.0)), default=default, minimum=0, maximum=100)


def decode_string(raw: bytes) -> str:
    if not raw:
        return ""

    value = raw.split(b"\x00", 1)[0].decode("utf-8", errors="ignore").strip()
    return value.replace("\u2026", "...").strip()


def sanitize_for_json(value: Any) -> Any:
    if isinstance(value, dict):
        return {key: sanitize_for_json(item) for key, item in value.items()}

    if isinstance(value, list):
        return [sanitize_for_json(item) for item in value]

    if isinstance(value, tuple):
        return [sanitize_for_json(item) for item in value]

    if hasattr(value, "__dataclass_fields__"):
        return sanitize_for_json(asdict(value))

    if isinstance(value, float):
        return safe_float(value)

    if isinstance(value, int):
        return value

    return value


def read_u8(data: bytes, offset: int) -> int:
    return struct.unpack_from("<B", data, offset)[0]


def read_i8(data: bytes, offset: int) -> int:
    return struct.unpack_from("<b", data, offset)[0]


def read_u16(data: bytes, offset: int) -> int:
    return struct.unpack_from("<H", data, offset)[0]


def read_u32(data: bytes, offset: int) -> int:
    return struct.unpack_from("<I", data, offset)[0]


def read_float(data: bytes, offset: int) -> float:
    return struct.unpack_from("<f", data, offset)[0]


def read_ms_with_minutes(ms_part: int, minutes_part: int) -> float:
    return round((minutes_part * 60.0) + (ms_part / 1000.0), 3)


def format_gap(seconds: float) -> str:
    seconds = safe_float(seconds, minimum=0.0)
    return f"+{seconds:.3f}"


def map_wheel_array(rear_left: Any, rear_right: Any, front_left: Any, front_right: Any) -> dict[str, int]:
    return {
        "front_left": safe_percent(front_left),
        "front_right": safe_percent(front_right),
        "rear_left": safe_percent(rear_left),
        "rear_right": safe_percent(rear_right),
    }


def packet_base_offset(index: int, item_size: int, start_offset: int = HEADER_SIZE) -> int:
    return start_offset + (index * item_size)


def parse_f1_packet(data: bytes):
    header = read_packet_header(data)
    if not header:
        return None, None

    packet_type = PACKET_IDS.get(header.packet_id, "unknown")
    packet_len = len(data)
    debug_log(
        "packet_received",
        packet_len=packet_len,
        packet_id=header.packet_id,
        packet_type=packet_type,
        player_car_index=header.player_car_index,
    )

    parsers = {
        "motion": parse_motion,
        "session": parse_session,
        "lap_data": parse_lap_data,
        "event": parse_event,
        "participants": parse_participants,
        "car_telemetry": parse_car_telemetry,
        "car_status": parse_car_status,
        "car_damage": parse_car_damage,
    }
    parser = parsers.get(packet_type)
    if not parser:
        return packet_type, {"header": sanitize_for_json(header)}

    try:
        return packet_type, parser(data, header)
    except Exception:
        logger.exception(
            "Failed to parse packet",
            extra={
                "packet_id": header.packet_id,
                "packet_type": packet_type,
                "packet_len": packet_len,
                "player_car_index": header.player_car_index,
            },
        )
        return packet_type, {"header": sanitize_for_json(header), "parse_error": True}


def parse_car_telemetry(data: bytes, header: PacketHeader) -> dict[str, Any]:
    entries: list[dict[str, Any]] = []
    for index in range(MAX_CARS):
        offset = packet_base_offset(index, CAR_TELEMETRY_SIZE)
        if len(data) < offset + CAR_TELEMETRY_SIZE:
            break

        entry = CarTelemetryData(
            index=index,
            speed=read_u16(data, offset),
            throttle=safe_percent(read_float(data, offset + 2) * 100.0),
            brake=safe_percent(read_float(data, offset + 10) * 100.0),
            gear=read_i8(data, offset + 15),
            rpm=read_u16(data, offset + 16),
            drs=bool(read_u8(data, offset + 18)),
        )
        entries.append(sanitize_for_json(entry))

    return {
        "header": sanitize_for_json(header),
        "player_car_index": header.player_car_index,
        "player": next((entry for entry in entries if entry["index"] == header.player_car_index), {}),
        "cars": entries,
    }


def parse_lap_data(data: bytes, header: PacketHeader) -> dict[str, Any]:
    entries: list[dict[str, Any]] = []
    for index in range(MAX_CARS):
        offset = packet_base_offset(index, LAP_DATA_SIZE)
        if len(data) < offset + LAP_DATA_SIZE:
            break

        current_lap_time = round(read_u32(data, offset + 4) / 1000.0, 3)
        sector_1 = read_ms_with_minutes(read_u16(data, offset + 8), read_u8(data, offset + 10))
        sector_2 = read_ms_with_minutes(read_u16(data, offset + 11), read_u8(data, offset + 13))
        sector = read_u8(data, offset + 36)
        sector_3 = 0.0
        if sector == 2 and current_lap_time > (sector_1 + sector_2):
            sector_3 = round(current_lap_time - sector_1 - sector_2, 3)

        entry = LapData(
            index=index,
            last_lap_time=round(read_u32(data, offset) / 1000.0, 3),
            current_lap_time=current_lap_time,
            sector_1=sector_1,
            sector_2=sector_2,
            sector_3=sector_3,
            delta_to_car_in_front=read_ms_with_minutes(read_u16(data, offset + 14), read_u8(data, offset + 16)),
            delta_to_leader=read_ms_with_minutes(read_u16(data, offset + 17), read_u8(data, offset + 19)),
            lap_distance=round(safe_float(read_float(data, offset + 20)), 3),
            total_distance=round(safe_float(read_float(data, offset + 24)), 3),
            safety_car_delta=round(safe_float(read_float(data, offset + 28)), 3),
            car_position=read_u8(data, offset + 32),
            current_lap_num=read_u8(data, offset + 33),
            sector=sector,
            current_lap_invalid=read_u8(data, offset + 37),
            penalties=read_u8(data, offset + 38),
            num_pit_stops=read_u8(data, offset + 35),
            driver_status=read_u8(data, offset + 44),
            result_status=read_u8(data, offset + 45),
        )
        entries.append(sanitize_for_json(entry))

    player = next((entry for entry in entries if entry["index"] == header.player_car_index), {})
    return {
        "header": sanitize_for_json(header),
        "player_car_index": header.player_car_index,
        "player": player,
        "cars": entries,
    }


def parse_car_status(data: bytes, header: PacketHeader) -> dict[str, Any]:
    entries: list[dict[str, Any]] = []
    for index in range(MAX_CARS):
        offset = packet_base_offset(index, CAR_STATUS_SIZE)
        if len(data) < offset + CAR_STATUS_SIZE:
            break

        actual_compound = read_u8(data, offset + 25)
        visual_compound = read_u8(data, offset + 26)
        actual_compound_name = ACTUAL_TYRE_COMPOUNDS.get(actual_compound, f"ID {actual_compound}")
        visual_compound_name = VISUAL_TYRE_COMPOUNDS.get(visual_compound, f"ID {visual_compound}")
        tyre_compound = VISUAL_TYRE_COMPOUNDS.get(visual_compound, actual_compound_name)
        ers_store = safe_float(read_float(data, offset + 37), minimum=0.0, maximum=MAX_ERS_STORE_ENERGY)

        entry = CarStatusData(
            index=index,
            fuel_in_tank=round(safe_float(read_float(data, offset + 5), minimum=0.0), 2),
            fuel_remaining_laps=round(safe_float(read_float(data, offset + 13), minimum=0.0), 2),
            ers_store_energy=round(ers_store, 2),
            ers_percent=safe_percent((ers_store / MAX_ERS_STORE_ENERGY) * 100.0),
            actual_tyre_compound=actual_compound,
            actual_tyre_compound_name=actual_compound_name,
            visual_tyre_compound=visual_compound,
            visual_tyre_compound_name=visual_compound_name,
            tyre_compound=tyre_compound,
            tyres_age_laps=read_u8(data, offset + 27),
            drs_allowed=bool(read_u8(data, offset + 22)),
        )
        entries.append(sanitize_for_json(entry))

    return {
        "header": sanitize_for_json(header),
        "player_car_index": header.player_car_index,
        "player": next((entry for entry in entries if entry["index"] == header.player_car_index), {}),
        "cars": entries,
    }


def parse_car_damage(data: bytes, header: PacketHeader) -> dict[str, Any]:
    entries: list[dict[str, Any]] = []
    for index in range(MAX_CARS):
        offset = packet_base_offset(index, CAR_DAMAGE_SIZE)
        if len(data) < offset + CAR_DAMAGE_SIZE:
            break

        # Official wheel-array order is [RL, RR, FL, FR]. F1 25 added tyreBlisters
        # before aero damage, so wing damage starts at byte 28 within CarDamageData.
        rear_left, rear_right, front_left, front_right = struct.unpack_from("<ffff", data, offset)
        tyre_damage = struct.unpack_from("<BBBB", data, offset + 16)
        brake_damage = struct.unpack_from("<BBBB", data, offset + 20)
        tyre_blisters = struct.unpack_from("<BBBB", data, offset + 24)
        entry = CarDamageData(
            index=index,
            tyre_wear=map_wheel_array(rear_left, rear_right, front_left, front_right),
            tyre_damage=map_wheel_array(*tyre_damage),
            brake_damage=map_wheel_array(*brake_damage),
            tyre_blisters=map_wheel_array(*tyre_blisters),
            front_left_wing_damage=safe_percent(read_u8(data, offset + 28)),
            front_right_wing_damage=safe_percent(read_u8(data, offset + 29)),
            rear_wing_damage=safe_percent(read_u8(data, offset + 30)),
            floor_damage=safe_percent(read_u8(data, offset + 31)),
            diffuser_damage=safe_percent(read_u8(data, offset + 32)),
            sidepod_damage=safe_percent(read_u8(data, offset + 33)),
            drs_fault=bool(read_u8(data, offset + 34)),
            ers_fault=bool(read_u8(data, offset + 35)),
            gearbox_damage=safe_percent(read_u8(data, offset + 36)),
            engine_damage=safe_percent(read_u8(data, offset + 37)),
        )
        entries.append(sanitize_for_json(entry))

    return {
        "header": sanitize_for_json(header),
        "player_car_index": header.player_car_index,
        "player": next((entry for entry in entries if entry["index"] == header.player_car_index), {}),
        "cars": entries,
    }


def parse_participants(data: bytes, header: PacketHeader) -> dict[str, Any]:
    if len(data) < HEADER_SIZE + 1:
        return {"header": sanitize_for_json(header), "participants": [], "player_car_index": header.player_car_index}

    num_active_cars = read_u8(data, HEADER_SIZE)
    remaining = len(data) - (HEADER_SIZE + 1)
    inferred_size = remaining // MAX_CARS if remaining >= MAX_CARS else 0

    if inferred_size != PARTICIPANT_SIZE:
        debug_log(
            "participants_size_mismatch",
            packet_len=len(data),
            inferred_size=inferred_size,
            expected_size=PARTICIPANT_SIZE,
            num_active_cars=num_active_cars,
        )

    participants: list[dict[str, Any]] = []
    base_offset = HEADER_SIZE + 1
    for index in range(min(num_active_cars, MAX_CARS)):
        offset = packet_base_offset(index, PARTICIPANT_SIZE, start_offset=base_offset)
        if len(data) < offset + PARTICIPANT_SIZE:
            debug_log(
                "participants_truncated",
                packet_len=len(data),
                participant_index=index,
                offset=offset,
                expected_end=offset + PARTICIPANT_SIZE,
            )
            break

        driver_id = read_u8(data, offset + 1)
        team_id = read_u8(data, offset + 3)
        parsed_name = decode_string(data[offset + 7: offset + 7 + MAX_PARTICIPANT_NAME_LEN])
        fallback_name = DRIVER_NAMES.get(driver_id, f"Driver {index}")
        name = parsed_name or fallback_name
        participant = ParticipantData(
            index=index,
            ai_controlled=read_u8(data, offset),
            driver_id=driver_id,
            network_id=read_u8(data, offset + 2),
            team_id=team_id,
            my_team=read_u8(data, offset + 4),
            race_number=read_u8(data, offset + 5),
            nationality=read_u8(data, offset + 6),
            name=name,
            your_telemetry=read_u8(data, offset + 39),
            show_online_names=read_u8(data, offset + 40),
            tech_level=read_u16(data, offset + 41),
            platform=read_u8(data, offset + 43),
            num_colours=read_u8(data, offset + 44),
        )
        payload = sanitize_for_json(participant)
        payload["team"] = TEAM_NAMES.get(team_id, f"Team {team_id}")
        payload["id"] = payload.pop("index")
        participants.append(payload)

    player = next((item for item in participants if item["id"] == header.player_car_index), None)
    debug_log(
        "participants_parsed",
        packet_len=len(data),
        player_car_index=header.player_car_index,
        num_active_cars=num_active_cars,
        player_name=(player or {}).get("name"),
        player_team=(player or {}).get("team"),
    )
    return {
        "header": sanitize_for_json(header),
        "num_active_cars": num_active_cars,
        "player_car_index": header.player_car_index,
        "player": player or {},
        "participants": participants,
    }


def parse_motion(data: bytes, header: PacketHeader) -> dict[str, Any]:
    positions: list[dict[str, Any]] = []
    for index in range(MAX_CARS):
        offset = packet_base_offset(index, MOTION_DATA_SIZE)
        if len(data) < offset + 12:
            break

        entry = MotionData(
            index=index,
            world_x=round(safe_float(read_float(data, offset)), 3),
            world_y=round(safe_float(read_float(data, offset + 4)), 3),
            world_z=round(safe_float(read_float(data, offset + 8)), 3),
        )
        positions.append(sanitize_for_json(entry))

    return {
        "header": sanitize_for_json(header),
        "player_car_index": header.player_car_index,
        "cars": positions,
    }


def parse_session(data: bytes, header: PacketHeader) -> dict[str, Any]:
    if len(data) < 47:
        return {"header": sanitize_for_json(header)}

    session = SessionData(
        weather=WEATHER_NAMES.get(read_u8(data, HEADER_SIZE), "UNKNOWN"),
        weather_id=read_u8(data, HEADER_SIZE),
        total_laps=read_u8(data, HEADER_SIZE + 3),
        track_id=read_i8(data, HEADER_SIZE + 7),
        track=TRACK_NAMES.get(read_i8(data, HEADER_SIZE + 7), "Unknown"),
        session_type_id=read_u8(data, HEADER_SIZE + 6),
        session_type=SESSION_TYPES.get(read_u8(data, HEADER_SIZE + 6), "Unknown"),
        track_length=read_u16(data, HEADER_SIZE + 4),
        sector_2_lap_distance_start=0.0,
        sector_3_lap_distance_start=0.0,
    )
    return {"header": sanitize_for_json(header), **sanitize_for_json(session)}


def parse_event(data: bytes, header: PacketHeader) -> dict[str, Any]:
    if len(data) < HEADER_SIZE + 4:
        return {"header": sanitize_for_json(header), "event_type": "UNKNOWN"}

    code = data[HEADER_SIZE: HEADER_SIZE + 4]
    return {
        "header": sanitize_for_json(header),
        "event_code": code.decode("ascii", errors="ignore"),
        "event_type": EVENT_CODES.get(code, "UNKNOWN"),
    }
