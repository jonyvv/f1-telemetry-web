from __future__ import annotations

from copy import deepcopy
from datetime import datetime, timezone
from typing import Any

from app.telemetry.f1_real_parser import clamp, format_gap, sanitize_for_json


class TelemetryState:
    def __init__(self):
        self.current_session_uid = None
        self.motion_bounds = {
            "min_x": None,
            "max_x": None,
            "min_z": None,
            "max_z": None,
        }
        self.snapshots = self._default_snapshots()
        self.state = self._default_public_state()

    def _default_snapshots(self) -> dict[str, Any]:
        return {
            "header": {},
            "session": {},
            "participants": [],
            "lap_data": [],
            "car_telemetry": [],
            "car_status": [],
            "car_damage": [],
            "motion": [],
        }

    def _default_public_state(self) -> dict[str, Any]:
        return {
            "session": {},
            "player": {},
            "lap": {},
            "car_status": {},
            "participants": [],
            "drivers": [],
            "track_map": [],
            "events": [],
            "updated_at": None,
        }

    def _reset_motion_bounds(self) -> None:
        self.motion_bounds = {
            "min_x": None,
            "max_x": None,
            "min_z": None,
            "max_z": None,
        }

    def _touch(self) -> None:
        self.state["updated_at"] = datetime.now(timezone.utc).isoformat()

    def _find_by_index(self, items: list[dict[str, Any]], index: int) -> dict[str, Any]:
        return next((item for item in items if item.get("index") == index or item.get("id") == index), {})

    def _merge_player(self, player_index: int) -> None:
        participant = self._find_by_index(self.snapshots["participants"], player_index)
        lap = self._find_by_index(self.snapshots["lap_data"], player_index)
        telemetry = self._find_by_index(self.snapshots["car_telemetry"], player_index)

        self.state["player"] = sanitize_for_json(
            {
                "player_car_index": player_index,
                "name": participant.get("name", f"Driver {player_index}"),
                "team": participant.get("team", "Unknown"),
                "position": lap.get("car_position", 0),
                "lap": lap.get("current_lap_num", 0),
                "speed": telemetry.get("speed", 0),
                "rpm": telemetry.get("rpm", 0),
                "gear": telemetry.get("gear", 0),
                "throttle": telemetry.get("throttle", 0),
                "brake": telemetry.get("brake", 0),
                "drs": telemetry.get("drs", False),
            }
        )

    def _merge_lap(self, player_index: int) -> None:
        lap = self._find_by_index(self.snapshots["lap_data"], player_index)
        self.state["lap"] = sanitize_for_json(
            {
                "lap": lap.get("current_lap_num", 0),
                "position": lap.get("car_position", 0),
                "current_lap_time": lap.get("current_lap_time", 0),
                "last_lap_time": lap.get("last_lap_time", 0),
                "sector_1": lap.get("sector_1", 0),
                "sector_2": lap.get("sector_2", 0),
                "sector_3": lap.get("sector_3", 0),
            }
        )

    def _merge_car_status(self, player_index: int) -> None:
        status = self._find_by_index(self.snapshots["car_status"], player_index)
        damage = self._find_by_index(self.snapshots["car_damage"], player_index)
        self.state["car_status"] = sanitize_for_json(
            {
                "fuel": status.get("fuel_in_tank", 0),
                "fuel_in_tank": status.get("fuel_in_tank", 0),
                "fuel_remaining_laps": status.get("fuel_remaining_laps", 0),
                "ers": status.get("ers_percent", 0),
                "tyre_compound": status.get("tyre_compound", "UNKNOWN"),
                "actual_tyre_compound": status.get("actual_tyre_compound", 0),
                "visual_tyre_compound": status.get("visual_tyre_compound", 0),
                "tyre_wear": damage.get(
                    "tyre_wear",
                    {
                        "front_left": 0,
                        "front_right": 0,
                        "rear_left": 0,
                        "rear_right": 0,
                    },
                ),
            }
        )

    def _rebuild_drivers(self) -> None:
        participants = {item["id"]: item for item in self.snapshots["participants"]}
        lap_data = {item["index"]: item for item in self.snapshots["lap_data"]}
        statuses = {item["index"]: item for item in self.snapshots["car_status"]}
        telemetry = {item["index"]: item for item in self.snapshots["car_telemetry"]}

        drivers = []
        for index, participant in participants.items():
            lap = lap_data.get(index, {})
            status = statuses.get(index, {})
            telem = telemetry.get(index, {})
            position = lap.get("car_position", 0)
            if position <= 0:
                continue

            drivers.append(
                sanitize_for_json(
                    {
                        "id": index,
                        "name": participant.get("name", f"Driver {index}"),
                        "team": participant.get("team", "Unknown"),
                        "position": position,
                        "lap": lap.get("current_lap_num", 0),
                        "lap_time": lap.get("current_lap_time") or lap.get("last_lap_time", 0),
                        "gap": format_gap(lap.get("delta_to_leader", 0)),
                        "tyre": status.get("tyre_compound", "UNKNOWN"),
                        "speed": telem.get("speed", 0),
                    }
                )
            )

        self.state["drivers"] = sorted(drivers, key=lambda item: item.get("position", 999))

    def _update_motion_bounds(self) -> None:
        for point in self.snapshots["motion"]:
            world_x = point.get("world_x")
            world_z = point.get("world_z")
            if world_x is None or world_z is None:
                continue

            self.motion_bounds["min_x"] = world_x if self.motion_bounds["min_x"] is None else min(self.motion_bounds["min_x"], world_x)
            self.motion_bounds["max_x"] = world_x if self.motion_bounds["max_x"] is None else max(self.motion_bounds["max_x"], world_x)
            self.motion_bounds["min_z"] = world_z if self.motion_bounds["min_z"] is None else min(self.motion_bounds["min_z"], world_z)
            self.motion_bounds["max_z"] = world_z if self.motion_bounds["max_z"] is None else max(self.motion_bounds["max_z"], world_z)

    def _normalize(self, value: float, minimum: float | None, maximum: float | None) -> float:
        if minimum is None or maximum is None or maximum <= minimum:
            return 50.0
        return round(clamp(((value - minimum) / (maximum - minimum)) * 100.0, 0.0, 100.0), 2)

    def _rebuild_track_map(self) -> None:
        self._update_motion_bounds()
        participants = {item["id"]: item for item in self.snapshots["participants"]}
        points = []
        for motion in self.snapshots["motion"]:
            index = motion.get("index")
            participant = participants.get(index, {})
            world_x = motion.get("world_x", 0.0)
            world_z = motion.get("world_z", 0.0)
            points.append(
                sanitize_for_json(
                    {
                        "driver_id": index,
                        "name": participant.get("name", f"Car {index}"),
                        "x": self._normalize(world_x, self.motion_bounds["min_x"], self.motion_bounds["max_x"]),
                        "y": self._normalize(world_z, self.motion_bounds["min_z"], self.motion_bounds["max_z"]),
                        "world_x": world_x,
                        "world_z": world_z,
                    }
                )
            )
        self.state["track_map"] = points

    def _refresh_public_state(self) -> None:
        header = self.snapshots.get("header", {})
        player_index = header.get("player_car_index", 0)

        self.state["session"] = sanitize_for_json(
            {
                "track": self.snapshots["session"].get("track", "Unknown"),
                "weather": self.snapshots["session"].get("weather", "UNKNOWN"),
                "session_type": self.snapshots["session"].get("session_type", "Unknown"),
                "total_laps": self.snapshots["session"].get("total_laps", 0),
            }
        )
        self.state["participants"] = deepcopy(self.snapshots["participants"])
        self._merge_player(player_index)
        self._merge_lap(player_index)
        self._merge_car_status(player_index)
        self._rebuild_drivers()
        self._rebuild_track_map()
        self._touch()

    def apply_packet(self, packet_type: str, packet: dict[str, Any]) -> dict[str, Any]:
        packet = sanitize_for_json(packet)
        header = packet.get("header") or {}
        if header:
            session_uid = header.get("session_uid")
            if session_uid != self.current_session_uid:
                self.current_session_uid = session_uid
                self._reset_motion_bounds()
            self.snapshots["header"] = header

        if packet_type == "session":
            self.snapshots["session"] = {
                **self.snapshots["session"],
                **{key: value for key, value in packet.items() if key != "header"},
            }
        elif packet_type == "participants":
            self.snapshots["participants"] = packet.get("participants", [])
        elif packet_type == "lap_data":
            self.snapshots["lap_data"] = packet.get("cars", [])
        elif packet_type == "car_telemetry":
            self.snapshots["car_telemetry"] = packet.get("cars", [])
        elif packet_type == "car_status":
            self.snapshots["car_status"] = packet.get("cars", [])
        elif packet_type == "car_damage":
            self.snapshots["car_damage"] = packet.get("cars", [])
        elif packet_type == "motion":
            self.snapshots["motion"] = packet.get("cars", [])
        elif packet_type == "event":
            self.add_event(
                {
                    "type": packet.get("event_type", "UNKNOWN"),
                    "message": packet.get("event_code", ""),
                    "lap": self.state.get("lap", {}).get("lap", 0),
                }
            )
            return self.get_state()

        self._refresh_public_state()
        return self.get_state()

    def add_event(self, event: dict[str, Any]) -> None:
        self.state["events"].insert(0, sanitize_for_json(event))
        self.state["events"] = self.state["events"][:10]
        self._touch()

    def get_state(self):
        return sanitize_for_json(deepcopy(self.state))


telemetry_state = TelemetryState()
