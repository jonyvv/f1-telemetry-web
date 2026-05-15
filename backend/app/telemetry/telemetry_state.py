from datetime import datetime


class TelemetryState:
    def __init__(self):
        self.state = {
            "session": {},
            "player": {},
            "lap": {},
            "car_status": {},
            "participants": [],
            "events": [],
            "drivers": [],
            "track_map": [],
            "updated_at": None
        }

    def update(self, key: str, data: dict):
        self.state[key] = data
        self.state["updated_at"] = datetime.utcnow().isoformat()
        return self.state

    def add_event(self, event: dict):
        self.state["events"].insert(0, event)
        self.state["events"] = self.state["events"][:10]
        self.state["updated_at"] = datetime.utcnow().isoformat()
        return self.state

    def get_state(self):
        return self.state


telemetry_state = TelemetryState()