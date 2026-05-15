"use client";

import { motion } from "framer-motion";

import { PlayerInfo } from "@/types/telemetry";

import { Panel } from "./Panel";

type SpeedPanelProps = {
  player?: PlayerInfo;
};

export function SpeedPanel({ player }: SpeedPanelProps) {
  const rpm = player?.rpm ?? 0;
  const speed = player?.speed ?? 0;
  const gear = player?.gear ?? 0;
  const throttle = player?.throttle ?? 0;
  const brake = player?.brake ?? 0;
  const drs = player?.drs ?? false;
  const rpmRatio = Math.max(0, Math.min(1, rpm / 15000));

  return (
    <Panel title="Velocidad" eyebrow="Power unit" className="min-h-[220px]">
      <div className="relative z-10 grid gap-4 xl:grid-cols-[220px_1fr]">
        <div className="rounded-[20px] border border-white/8 bg-[#09131d] px-5 py-4">
          <p className="text-[5rem] font-semibold leading-none tracking-[-0.04em] text-white md:text-[5.6rem]">
            {speed}
          </p>
          <p className="mt-2 text-sm uppercase tracking-[0.22em] text-white/42">
            Km/h
          </p>
        </div>

        <div className="grid gap-3">
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <TelemetryRow label="Marcha" value={String(gear)} emphasize />
            <TelemetryRow label="DRS" value={drs ? "Activo" : "Standby"} accent={drs ? "#39ff88" : "#9aa4b2"} />
            <TelemetryBar label="Acelerador" value={throttle} color="#39ff88" />
            <TelemetryBar label="Freno" value={brake} color="#ffd400" />
          </div>

          <div className="rounded-[18px] border border-white/8 bg-[#0a1622] px-4 py-4">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-white/32">
              <span>RPM band</span>
              <span>{rpm}</span>
            </div>
            <div className="mt-4 grid grid-cols-14 gap-2">
              {Array.from({ length: 14 }).map((_, index) => {
                const active = index / 14 <= rpmRatio;
                const color =
                  index < 5 ? "#39ff88" : index < 9 ? "#ffe100" : index < 12 ? "#ff5f3b" : "#c44dff";
                return (
                  <motion.span
                    key={index}
                    animate={{ opacity: active ? 1 : 0.24, scaleY: active ? [0.9, 1.1, 1] : 0.88 }}
                    transition={{ duration: 0.35 }}
                    className="h-3 rounded-full"
                    style={{ background: color, boxShadow: active ? `0 0 12px ${color}` : "none" }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function TelemetryRow({
  label,
  value,
  accent = "#ffffff",
  emphasize = false,
}: {
  label: string;
  value: string;
  accent?: string;
  emphasize?: boolean;
}) {
  return (
    <div className="rounded-[18px] border border-white/8 bg-[#0a1622] px-4 py-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[10px] uppercase tracking-[0.22em] text-white/38">{label}</p>
        <p
          className={`text-right font-semibold uppercase leading-none ${
            emphasize ? "text-[2.8rem]" : "text-[1.45rem]"
          }`}
          style={{ color: accent }}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function TelemetryBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-[18px] border border-white/8 bg-[#0a1622] px-4 py-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/40">
          {label}
        </p>
        <p className="text-2xl font-semibold text-white">{value}%</p>
      </div>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/6">
        <motion.div
          className="h-full rounded-full"
          animate={{ width: `${value}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          style={{ background: `linear-gradient(90deg, ${color}, rgba(255,255,255,0.95))` }}
        />
      </div>
    </div>
  );
}
