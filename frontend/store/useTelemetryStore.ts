"use client";

import { create } from "zustand";

import { DeltaPoint, TelemetryData, TrackTracePoint } from "@/types/telemetry";
import { buildDeltaPoint, getBestKnownLap, upsertPlayerTrace } from "@/lib/telemetry";

type TelemetryStore = {
  connected: boolean;
  reconnecting: boolean;
  lastMessageAt: string | null;
  packetsReceived: number;
  telemetry: TelemetryData | null;
  bestLapHistory: number[];
  deltaHistory: DeltaPoint[];
  playerTrace: TrackTracePoint[];
  setConnectionState: (payload: {
    connected: boolean;
    reconnecting?: boolean;
  }) => void;
  ingestTelemetry: (telemetry: TelemetryData) => void;
};

export const useTelemetryStore = create<TelemetryStore>((set, get) => ({
  connected: false,
  reconnecting: false,
  lastMessageAt: null,
  packetsReceived: 0,
  telemetry: null,
  bestLapHistory: [],
  deltaHistory: [],
  playerTrace: [],
  setConnectionState: ({ connected, reconnecting = false }) =>
    set({ connected, reconnecting }),
  ingestTelemetry: (telemetry) => {
    const state = get();
    const lastLap = telemetry.lap?.last_lap_time ?? 0;
    const bestLapHistory =
      lastLap > 0 && !state.bestLapHistory.includes(lastLap)
        ? [...state.bestLapHistory.slice(-23), lastLap]
        : state.bestLapHistory;
    const bestLap = getBestKnownLap(telemetry, bestLapHistory);
    const deltaHistory = [
      ...state.deltaHistory.slice(-59),
      buildDeltaPoint(telemetry, bestLap, state.deltaHistory.length),
    ];
    const playerTrace = upsertPlayerTrace(
      state.playerTrace,
      telemetry.track_map ?? [],
      telemetry.player?.player_car_index ?? 0,
    );

    set({
      connected: true,
      reconnecting: false,
      lastMessageAt: telemetry.updated_at ?? new Date().toISOString(),
      packetsReceived: state.packetsReceived + 1,
      telemetry,
      bestLapHistory,
      deltaHistory,
      playerTrace,
    });
  },
}));
