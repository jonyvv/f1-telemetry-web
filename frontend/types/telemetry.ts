export type TelemetryData = {
  updated_at: string;

  session: {
    track: string;
    weather: string;
    session_type: string;
    total_laps: number;
  };

  player: {
    speed: number;
    throttle: number;
    brake: number;
    gear: number;
    rpm: number;
    drs: boolean;
  };

  lap: {
    lap: number;
    position: number;
    current_lap_time: number;
    last_lap_time: number;
    best_lap_time: number;
    sector_1: number;
    sector_2: number;
    sector_3: number;
  };

  car_status: {
    fuel: number;
    ers: number;
    tyre_compound: string;

    tyre_wear: {
      front_left: number;
      front_right: number;
      rear_left: number;
      rear_right: number;
    };

    engine_temperature: number;
  };

  participants: {
    position: number;
    name: string;
    team: string;
  }[];

  events: {
    type: string;
    message: string;
    lap: number;
  }[];

  drivers: {
    id: number;
    name: string;
    team: string;
    position: number;
    lap: number;
    lap_time: number;
    sector_1: number;
    sector_2: number;
    sector_3: number;
    speed: number;
    tyre: string;
    gap: number;
  }[];
  
  track_map: {
    driver_id: number;
    name: string;
    x: number;
    y: number;
  }[];

};