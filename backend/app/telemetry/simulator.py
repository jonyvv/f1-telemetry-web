import random
from datetime import datetime


def generate_fake_telemetry():
    return {
        "timestamp": datetime.utcnow().isoformat(),
        "driver": "Max Verstappen",
        "team": "Red Bull Racing",
        "position": 1,
        "lap": random.randint(1, 25),
        "speed": random.randint(120, 340),
        "rpm": random.randint(8000, 12000),
        "gear": random.randint(1, 8),
        "throttle": random.randint(0, 100),
        "brake": random.randint(0, 100),
        "drs": random.choice([True, False]),
        "tyres": {
            "compound": "Soft",
            "wear_fl": random.randint(5, 40),
            "wear_fr": random.randint(5, 40),
            "wear_rl": random.randint(5, 40),
            "wear_rr": random.randint(5, 40)
        },
        "temperatures": {
            "engine": random.randint(85, 110),
            "brakes_fl": random.randint(300, 900),
            "brakes_fr": random.randint(300, 900),
            "brakes_rl": random.randint(300, 900),
            "brakes_rr": random.randint(300, 900)
        }
    }