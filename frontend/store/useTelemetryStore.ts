"use client";

import { create } from "zustand";

import { DeltaPoint, TelemetryData, TrackTracePoint } from "@/types/telemetry";
import { buildDeltaPoint, getBestKnownLap, upsertPlayerTrace } from "@/lib/telemetry";

type TelemetryStore = {
  connected: boolean;
  telemetry: TelemetryData | null;
  bestLapHistory: number[];
  deltaHistory: DeltaPoint[];
  playerTrace: TrackTracePoint[];
  setConnected: (connected: boolean) => void;
  ingestTelemetry: (telemetry: TelemetryData) => void;
};

export const useTelemetryStore = create<TelemetryStore>((set, get) => ({
  connected: false,
  telemetry: null,
  bestLapHistory: [],
  deltaHistory: [],
  playerTrace: [],
  setConnected: (connected) => set({ connected }),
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
      telemetry,
      bestLapHistory,
      deltaHistory,
      playerTrace,
    });
  },
}));
