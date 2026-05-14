export type TelemetryData = {
  timestamp: string;
  driver: string;
  team: string;
  position: number;
  lap: number;
  speed: number;
  rpm: number;
  gear: number;
  throttle: number;
  brake: number;
  drs: boolean;
  tyres: {
    compound: string;
    wear_fl: number;
    wear_fr: number;
    wear_rl: number;
    wear_rr: number;
  };
  temperatures: {
    engine: number;
    brakes_fl: number;
    brakes_fr: number;
    brakes_rl: number;
    brakes_rr: number;
  };
};