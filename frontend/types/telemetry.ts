export type SessionInfo = {
  track: string;
  weather: string;
  session_type: string;
  total_laps: number;
};

export type PlayerInfo = {
  player_car_index: number;
  name: string;
  team: string;
  position: number;
  lap: number;
  speed: number;
  throttle: number;
  brake: number;
  gear: number;
  rpm: number;
  drs: boolean;
};

export type LapInfo = {
  lap: number;
  position: number;
  current_lap_time: number;
  last_lap_time: number;
  sector_1: number;
  sector_2: number;
  sector_3: number;
};

export type TyreWear = {
  front_left: number;
  front_right: number;
  rear_left: number;
  rear_right: number;
};

export type CarStatusInfo = {
  fuel: number;
  fuel_in_tank?: number;
  fuel_remaining_laps?: number;
  ers: number;
  tyre_compound: string;
  actual_tyre_compound?: number;
  actual_tyre_compound_name?: string;
  visual_tyre_compound?: number;
  visual_tyre_compound_name?: string;
  tyre_wear: TyreWear;
  tyre_damage?: TyreWear;
  brake_damage?: TyreWear;
  tyre_blisters?: TyreWear;
  front_left_wing_damage?: number;
  front_right_wing_damage?: number;
  rear_wing_damage?: number;
  floor_damage?: number;
  diffuser_damage?: number;
  sidepod_damage?: number;
  drs_fault?: boolean;
  ers_fault?: boolean;
  gearbox_damage?: number;
  engine_damage?: number;
  engine_temperature?: number;
  brake_temperature_front_left?: number;
  brake_temperature_front_right?: number;
  brake_temperature_rear_left?: number;
  brake_temperature_rear_right?: number;
  gearbox_temperature?: number;
};

export type Participant = {
  id: number;
  driver_id?: number;
  name: string;
  team: string;
  team_id?: number;
  race_number?: number;
  nationality?: number;
};

export type EventItem = {
  type: string;
  message: string;
  lap: number;
};

export type DriverStanding = {
  id: number;
  name: string;
  team: string;
  position: number;
  lap: number;
  lap_time: number;
  current_lap_time?: number;
  last_lap_time?: number;
  sector_1?: number;
  sector_2?: number;
  sector_3?: number;
  speed: number;
  tyre: string;
  gap: string;
};

export type TrackMapDriver = {
  driver_id: number;
  name: string;
  x: number;
  y: number;
  world_x?: number;
  world_z?: number;
};

export type TelemetryData = {
  updated_at: string;
  session: SessionInfo;
  player: PlayerInfo;
  lap: LapInfo;
  car_status: CarStatusInfo;
  participants: Participant[];
  events: EventItem[];
  drivers: DriverStanding[];
  track_map: TrackMapDriver[];
  track_outline?: TrackOutlinePoint[];
};

export type DeltaPoint = {
  index: number;
  delta: number;
  zone: "S1" | "S2" | "S3";
};

export type TrackTracePoint = {
  x: number;
  y: number;
  world_x?: number;
  world_z?: number;
};

export type TrackOutlinePoint = TrackTracePoint;
