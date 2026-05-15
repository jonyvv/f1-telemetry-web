"use client";

import { CloudSun, Flag, Fuel, TimerReset, Trophy, Waves } from "lucide-react";

import { CarStatusInfo, LapInfo, SessionInfo } from "@/types/telemetry";

import { Panel } from "./Panel";

type RaceOverviewPanelProps = {
  session?: SessionInfo;
  lap?: LapInfo;
  carStatus?: CarStatusInfo;
  driverCount: number;
};

export function RaceOverviewPanel({
  session,
  lap,
  carStatus,
  driverCount,
}: RaceOverviewPanelProps) {
  return (
    <Panel title="Resumen de carrera" eyebrow="Race overview" className="min-h-[220px]">
      <div className="relative z-10 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <RaceStat icon={Waves} label="Sesion" value={session?.session_type ?? "Carrera"} />
        <RaceStat
          icon={TimerReset}
          label="Vuelta"
          value={`${lap?.lap ?? 0} / ${session?.total_laps ?? 0}`}
        />
        <RaceStat icon={Flag} label="Circuito" value={session?.track ?? "Circuito"} />
        <RaceStat icon={CloudSun} label="Clima" value={session?.weather ?? "Sin dato"} />
        <RaceStat icon={Trophy} label="Posicion" value={`P${lap?.position ?? "--"}`} />
        <RaceStat icon={Fuel} label="Combustible" value={`${carStatus?.fuel_in_tank ?? carStatus?.fuel ?? 0} kg`} />
        <RaceStat icon={Trophy} label="Pilotos" value={`${driverCount}`} />
        <RaceStat
          icon={CloudSun}
          label="ERS"
          value={`${carStatus?.ers ?? 0}%`}
        />
      </div>
    </Panel>
  );
}

function RaceStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Flag;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[18px] border border-white/8 bg-[#09131d] p-4">
      <div className="flex items-center gap-2 text-white/40">
        <Icon className="h-4 w-4" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">
          {label}
        </span>
      </div>
      <p className="mt-3 text-xl font-semibold uppercase text-white">{value}</p>
    </div>
  );
}
