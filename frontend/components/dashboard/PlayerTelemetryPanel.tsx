"use client";

import { Activity, Fuel, GaugeCircle, TimerReset, Trophy } from "lucide-react";

import { formatLapTime, getCompoundColor } from "@/lib/telemetry";
import { CarStatusInfo, LapInfo, PlayerInfo } from "@/types/telemetry";

import { Panel } from "./Panel";

const EMPTY_TYRE_WEAR = {
  front_left: 0,
  front_right: 0,
  rear_left: 0,
  rear_right: 0,
};

type PlayerTelemetryPanelProps = {
  player?: PlayerInfo;
  lap?: LapInfo;
  carStatus?: CarStatusInfo;
  bestKnownLap?: number;
};

export function PlayerTelemetryPanel({
  player,
  lap,
  carStatus,
  bestKnownLap = 0,
}: PlayerTelemetryPanelProps) {
  const compoundColor = getCompoundColor(carStatus?.tyre_compound);
  const tyreWear = carStatus?.tyre_wear ?? EMPTY_TYRE_WEAR;
  const averageWear = Math.round(
    (
      tyreWear.front_left +
      tyreWear.front_right +
      tyreWear.rear_left +
      tyreWear.rear_right
    ) / 4,
  );

  return (
    <Panel title="Telemetria del jugador" eyebrow="Player telemetry" className="min-h-[320px]">
      <div className="relative z-10 grid gap-5">
        <div className="grid gap-3">
          <InfoMetric icon={Trophy} label="Posicion" value={`P${lap?.position ?? "--"}`} highlight />
          <InfoMetric icon={TimerReset} label="Tiempo actual" value={formatLapTime(lap?.current_lap_time)} />
          <InfoMetric icon={GaugeCircle} label="Ultima vuelta" value={formatLapTime(lap?.last_lap_time)} />
          <InfoMetric icon={Fuel} label="Mejor vuelta" value={formatLapTime(bestKnownLap)} />
        </div>

        <div className="rounded-[20px] border border-white/8 bg-[#09131d] p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                Estado del auto
              </p>
              <p className="mt-1 text-lg font-semibold uppercase text-white">
                {player?.name ?? "--"} - {player?.team ?? "--"}
              </p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm font-semibold uppercase text-white/80">
              Vuelta {player?.lap ?? 0}
            </span>
          </div>

          <div className="grid gap-3">
            <PlayerField label="Velocidad" value={`${player?.speed ?? 0}`} unit="km/h" />
            <PlayerField label="Marcha" value={String(player?.gear ?? 0)} />
            <PlayerField label="RPM" value={String(player?.rpm ?? 0)} />
            <PlayerField label="Acelerador" value={`${player?.throttle ?? 0}`} unit="%" />
            <PlayerField label="Freno" value={`${player?.brake ?? 0}`} unit="%" />
            <PlayerField label="DRS" value={player?.drs ? "Activo" : "Inactivo"} tone={player?.drs ? "green" : "muted"} />
          </div>
        </div>

        <div className="rounded-[20px] border border-white/8 bg-[#09131d] p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Activity className="h-4 w-4 text-[#39ff88]" />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/45">
                Cubiertas
              </p>
            </div>
            <span
              className="rounded-full border px-3 py-1 text-sm font-semibold uppercase"
              style={{
                color: compoundColor,
                borderColor: `${compoundColor}66`,
                background: `${compoundColor}12`,
              }}
            >
              {carStatus?.tyre_compound ?? "UNKNOWN"}
            </span>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <TyreWearRow label="Del. izquierda" value={tyreWear.front_left} />
            <TyreWearRow label="Del. derecha" value={tyreWear.front_right} />
            <TyreWearRow label="Tras. izquierda" value={tyreWear.rear_left} />
            <TyreWearRow label="Tras. derecha" value={tyreWear.rear_right} />
          </div>

          <div className="mt-4 border-t border-white/8 pt-4">
            <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.14em] text-white/42">
              <span>Desgaste medio</span>
              <span>{averageWear}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/6">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${averageWear}%`,
                  background: `linear-gradient(90deg,#39ff88,${compoundColor},#ff4d4d)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function InfoMetric({
  icon: Icon,
  label,
  value,
  highlight = false,
}: {
  icon: typeof Trophy;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-[18px] border border-white/8 bg-[#09131d] px-4 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2 text-white/42">
          <Icon className="h-4 w-4 shrink-0" />
          <span className="truncate text-xs font-semibold uppercase tracking-[0.14em]">
            {label}
          </span>
        </div>
        <p
          className={`truncate text-right font-semibold leading-none ${
            highlight ? "text-[2.4rem] text-[#ff4d4d]" : "text-[1.65rem] text-white"
          }`}
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function PlayerField({
  label,
  value,
  unit,
  tone = "default",
}: {
  label: string;
  value: string;
  unit?: string;
  tone?: "default" | "green" | "muted";
}) {
  const color =
    tone === "green" ? "text-[#39ff88]" : tone === "muted" ? "text-white/60" : "text-white";

  return (
    <div className="min-w-0 rounded-[16px] border border-white/6 bg-white/4 px-4 py-4">
      <div className="flex items-center justify-between gap-4">
        <p className="truncate text-xs font-semibold uppercase tracking-[0.12em] text-white/38">
          {label}
        </p>
        <p className={`truncate text-right text-[1.35rem] font-semibold uppercase leading-none ${color}`} title={value}>
          {value}
          {unit ? <span className="ml-1 text-xs text-white/42">{unit}</span> : null}
        </p>
      </div>
    </div>
  );
}

function TyreWearRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-center justify-between gap-3 text-sm text-white/82">
        <span className="truncate uppercase tracking-[0.06em]">{label}</span>
        <span className="shrink-0 font-semibold">{value}%</span>
      </div>
      <div className="h-2.5 rounded-full bg-white/6">
        <div
          className="h-full rounded-full bg-[linear-gradient(90deg,#39ff88,#ffd400,#ff4d4d)]"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
