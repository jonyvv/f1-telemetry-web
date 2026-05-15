import random

DRIVERS = [
    {"id": 1, "name": "Verstappen", "team": "Red Bull"},
    {"id": 2, "name": "Leclerc", "team": "Ferrari"},
    {"id": 3, "name": "Norris", "team": "McLaren"},
    {"id": 4, "name": "Russell", "team": "Mercedes"},
    {"id": 5, "name": "Hamilton", "team": "Ferrari"},
]
TRACK_POINTS = [
    (10, 50),
    (20, 40),
    (35, 35),
    (50, 40),
    (70, 55),
    (80, 70),
    (75, 85),
    (55, 90),
    (35, 80),
    (20, 65),
]

track_index = 0

def generate_track_positions():

    global track_index

    positions = []

    current_point = TRACK_POINTS[track_index]

    for index, driver in enumerate(DRIVERS):

        x = current_point[0] + (index * 2)
        y = current_point[1] + (index * 2)

        positions.append({
            "driver_id": driver["id"],
            "name": driver["name"],
            "x": x,
            "y": y,
        })

    track_index += 1

    if track_index >= len(TRACK_POINTS):
        track_index = 0

    return positions

def generate_multi_driver_data():

    drivers = []

    position = 1

    for driver in DRIVERS:

        lap_time = round(random.uniform(72, 90), 3)

        drivers.append({
            "id": driver["id"],
            "name": driver["name"],
            "team": driver["team"],
            "position": position,
            "lap": random.randint(1, 25),
            "lap_time": lap_time,
            "sector_1": round(random.uniform(18, 30), 3),
            "sector_2": round(random.uniform(25, 40), 3),
            "sector_3": round(random.uniform(20, 35), 3),
            "speed": random.randint(120, 340),
            "tyre": random.choice(["S", "M", "H"]),
            "gap": round(random.uniform(0.000, 15.000), 3)
        })

        position += 1

    return sorted(drivers, key=lambda x: x["position"])
def generate_fake_packet():
    packet_type = random.choice([
        "car_telemetry",
        "lap_data",
        "car_status",
        "session",
        "participants",
        "event"
    ])

    if packet_type == "car_telemetry":
        return packet_type, {
            "speed": random.randint(120, 340),
            "rpm": random.randint(8000, 12000),
            "gear": random.randint(1, 8),
            "throttle": random.randint(0, 100),
            "brake": random.randint(0, 100),
            "drs": random.choice([True, False]),
        }

    if packet_type == "lap_data":
        return packet_type, {
            "lap": random.randint(1, 25),
            "position": random.randint(1, 20),
            "current_lap_time": round(random.uniform(72, 95), 3),
            "last_lap_time": round(random.uniform(72, 95), 3),
            "best_lap_time": round(random.uniform(70, 92), 3),
            "sector_1": round(random.uniform(18, 30), 3),
            "sector_2": round(random.uniform(25, 40), 3),
            "sector_3": round(random.uniform(20, 35), 3),
        }

    if packet_type == "car_status":
        return packet_type, {
            "fuel": round(random.uniform(5, 80), 2),
            "ers": random.randint(0, 100),
            "tyre_compound": random.choice(["SOFT", "MEDIUM", "HARD", "INTER", "WET"]),
            "tyre_wear": {
                "front_left": random.randint(0, 70),
                "front_right": random.randint(0, 70),
                "rear_left": random.randint(0, 70),
                "rear_right": random.randint(0, 70),
            },
            "engine_temperature": random.randint(85, 115),
        }

    if packet_type == "session":
        return packet_type, {
            "track": "MONACO",
            "weather": random.choice(["CLEAR", "LIGHT_CLOUD", "RAIN"]),
            "session_type": "RACE",
            "total_laps": 25,
        }

    if packet_type == "participants":
        return packet_type, {
            "participants": [
                {"position": 1, "name": "Verstappen", "team": "Red Bull Racing"},
                {"position": 2, "name": "Leclerc", "team": "Ferrari"},
                {"position": 3, "name": "Norris", "team": "McLaren"},
                {"position": 4, "name": "Russell", "team": "Mercedes"},
                {"position": 5, "name": "Hamilton", "team": "Ferrari"},
            ]
        }

    return packet_type, {
        "event_type": random.choice(["DRS", "PIT", "OVERTAKE", "SAFETY_CAR"]),
        "message": "Evento detectado",
        "lap": random.randint(1, 25),
    }