import {
  DeltaPoint,
  DriverStanding,
  EventItem,
  Participant,
  TelemetryData,
  TrackMapDriver,
  TrackTracePoint,
  TyreWear,
} from "@/types/telemetry";

export const TEAM_COLORS: Record<string, string> = {
  Mercedes: "#00d2be",
  Ferrari: "#ff2b2b",
  "Red Bull Racing": "#2f6bff",
  Williams: "#51a9ff",
  "Aston Martin": "#00a87f",
  Alpine: "#ff5ed9",
  RB: "#4bb6ff",
  Haas: "#ff5050",
  McLaren: "#ff8a1c",
  Sauber: "#9af336",
  Unknown: "#7b8799",
};

export const COMPOUND_COLORS: Record<string, string> = {
  BLANDOS: "#ff4d4d",
  MEDIOS: "#ffd400",
  DUROS: "#f4f5f7",
  SOFT: "#ff4d4d",
  MEDIUM: "#ffd400",
  HARD: "#f4f5f7",
  C1: "#f4f5f7",
  C2: "#ffd83a",
  C3: "#ffb100",
  C4: "#ff6a00",
  C5: "#ff2b2b",
  C6: "#c928ff",
  INTER: "#40ff74",
  WET: "#41a7ff",
  LLUVIA: "#41a7ff",
  UNKNOWN: "#64748b",
};

export const EVENT_COLORS: Record<string, string> = {
  DRS_ENABLED: "#39ff88",
  DRS_DISABLED: "#64748b",
  FASTEST_LAP: "#b34dff",
  SAFETY_CAR: "#ffd400",
  OVERTAKE: "#2f8dff",
  PIT_STOP: "#ff6a00",
  SESSION_STARTED: "#ff4141",
  SESSION_ENDED: "#ff4141",
  UNKNOWN: "#64748b",
};

export const DRIVER_AVATAR_GRADIENTS = [
  "from-[#071f31] via-[#0b2940] to-[#06111a]",
  "from-[#1b1728] via-[#0b2940] to-[#05111a]",
  "from-[#192915] via-[#0a2035] to-[#07111c]",
];

export function formatLapTime(value?: number): string {
  if (!value || value <= 0) {
    return "--:--.---";
  }

  const minutes = Math.floor(value / 60);
  const seconds = value - minutes * 60;
  return `${minutes}:${seconds.toFixed(3).padStart(6, "0")}`;
}

export function formatDelta(value?: number): string {
  if (value === undefined || Number.isNaN(value)) {
    return "--";
  }
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(3)}`;
}

export function formatGap(value?: string): string {
  return value && value !== "+0.000" ? value : "LEADER";
}

export function getTeamColor(team?: string): string {
  if (!team) {
    return TEAM_COLORS.Unknown;
  }
  return TEAM_COLORS[team] ?? TEAM_COLORS.Unknown;
}

export function getCompoundColor(compound?: string): string {
  if (!compound) {
    return COMPOUND_COLORS.UNKNOWN;
  }
  return COMPOUND_COLORS[compound] ?? COMPOUND_COLORS.UNKNOWN;
}

export function getDriverInitials(name?: string): string {
  if (!name) {
    return "DRV";
  }

  const tokens = name.split(" ").filter(Boolean);
  if (tokens.length === 1) {
    return tokens[0].slice(0, 3).toUpperCase();
  }

  return `${tokens[0][0] ?? ""}${tokens.at(-1)?.[0] ?? ""}`.toUpperCase();
}

export function buildDeltaPoint(
  telemetry: TelemetryData,
  bestLap: number,
  index: number,
): DeltaPoint {
  const currentLap = telemetry.lap?.current_lap_time ?? 0;
  const rawDelta = currentLap > 0 && bestLap > 0 ? currentLap - bestLap : 0;
  const sectorZone: DeltaPoint["zone"] =
    telemetry.lap?.sector_3 && telemetry.lap.sector_3 > 0
      ? "S3"
      : telemetry.lap?.sector_2 && telemetry.lap.sector_2 > 0
        ? "S2"
        : "S1";

  return {
    index,
    delta: Number(rawDelta.toFixed(3)),
    zone: sectorZone,
  };
}

export function clampTrace(trace: TrackTracePoint[], limit = 220): TrackTracePoint[] {
  return trace.slice(-limit);
}

export function upsertPlayerTrace(
  currentTrace: TrackTracePoint[],
  map: TrackMapDriver[],
  playerIndex: number,
): TrackTracePoint[] {
  const currentPoint = map.find((entry) => entry.driver_id === playerIndex);
  if (!currentPoint) {
    return currentTrace;
  }

  const nextPoint = { x: currentPoint.x, y: currentPoint.y };
  const lastPoint = currentTrace.at(-1);
  if (lastPoint && lastPoint.x === nextPoint.x && lastPoint.y === nextPoint.y) {
    return currentTrace;
  }

  return clampTrace([...currentTrace, nextPoint]);
}

export function averageTyreWear(tyreWear?: TyreWear): number {
  if (!tyreWear) {
    return 0;
  }

  return Math.round(
    (tyreWear.front_left +
      tyreWear.front_right +
      tyreWear.rear_left +
      tyreWear.rear_right) /
      4,
  );
}

export function getBestKnownLap(telemetry: TelemetryData | null, history: number[]): number {
  const values = [...history];
  const lastLap = telemetry?.lap?.last_lap_time ?? 0;
  if (lastLap > 0) {
    values.push(lastLap);
  }

  const valid = values.filter((value) => value > 0);
  if (!valid.length) {
    return 0;
  }

  return Math.min(...valid);
}

export function inferTemperatureMetrics(telemetry: TelemetryData | null) {
  const speed = telemetry?.player?.speed ?? 0;
  const rpm = telemetry?.player?.rpm ?? 0;
  const throttle = telemetry?.player?.throttle ?? 0;
  const brake = telemetry?.player?.brake ?? 0;
  const fuel = telemetry?.car_status?.fuel_in_tank ?? telemetry?.car_status?.fuel ?? 0;

  const engine = telemetry?.car_status?.engine_temperature ?? (rpm > 0 ? Math.round(88 + rpm / 420) : undefined);
  const brakeFront = telemetry?.car_status?.brake_temperature_front_left ?? (brake > 0 ? Math.round(320 + brake * 3.1) : undefined);
  const brakeRear = telemetry?.car_status?.brake_temperature_rear_left ?? (brake > 0 ? Math.round(300 + brake * 2.9) : undefined);
  const gearbox = telemetry?.car_status?.gearbox_temperature ?? (speed > 0 ? Math.round(78 + throttle * 0.28 + Math.max(0, fuel / 4)) : undefined);

  return { engine, brakeFront, brakeRear, gearbox };
}

export function buildDisplayEvents(events: EventItem[]): EventItem[] {
  if (events.length > 0) {
    return events;
  }

  return [
    { type: "SESSION_STARTED", message: "SEÑAL DE TELEMETRÍA ACTIVA", lap: 0 },
    { type: "UNKNOWN", message: "ESPERANDO EVENTOS DEL BACKEND", lap: 0 },
  ];
}

export function sortDrivers(drivers: DriverStanding[]): DriverStanding[] {
  return [...drivers].sort((a, b) => a.position - b.position);
}

export function getPlayerParticipant(
  participants: Participant[],
  playerIndex?: number,
): Participant | undefined {
  return participants.find((participant) => participant.id === playerIndex);
}

export function buildTrackPath(trace: TrackTracePoint[]): string {
  if (trace.length < 2) {
    return "";
  }

  const [first, second, ...rest] = trace;
  const startX = (first.x + second.x) / 2;
  const startY = (first.y + second.y) / 2;
  let path = `M ${startX} ${startY} Q ${first.x} ${first.y} ${(first.x + second.x) / 2} ${(first.y + second.y) / 2}`;
  let previous = second;

  for (const point of rest) {
    const controlX = previous.x;
    const controlY = previous.y;
    const midX = (previous.x + point.x) / 2;
    const midY = (previous.y + point.y) / 2;
    path += ` Q ${controlX} ${controlY} ${midX} ${midY}`;
    previous = point;
  }

  path += ` T ${previous.x} ${previous.y}`;
  return path;
}
