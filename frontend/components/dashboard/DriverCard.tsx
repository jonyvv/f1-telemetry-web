"use client";

import { motion } from "framer-motion";

import {
  DRIVER_AVATAR_GRADIENTS,
  formatLapTime,
  getDriverInitials,
  getTeamColor,
} from "@/lib/telemetry";
import { LapInfo, Participant, PlayerInfo } from "@/types/telemetry";

import { Panel } from "./Panel";

type DriverCardProps = {
  player?: PlayerInfo;
  participant?: Participant;
  lap?: LapInfo;
  bestKnownLap?: number;
};

export function DriverCard({ player, participant, lap, bestKnownLap = 0 }: DriverCardProps) {
  const displayName = player?.name ?? participant?.name ?? "Piloto";
  const teamName = player?.team ?? participant?.team ?? "Escuderia";
  const teamColor = getTeamColor(teamName);
  const bestLap = bestKnownLap;
  const latestLap = lap?.last_lap_time ?? 0;
  const initials = getDriverInitials(displayName);
  const gradientClass =
    DRIVER_AVATAR_GRADIENTS[(player?.player_car_index ?? 0) % DRIVER_AVATAR_GRADIENTS.length];
  const nameParts = displayName.split(" ").filter(Boolean);
  const firstName = nameParts[0] ?? displayName;
  const lastName = nameParts.slice(1).join(" ") || displayName;

  return (
    <Panel className="min-h-[260px]" title="Piloto" eyebrow="Driver card">
      <div className="relative z-10 grid gap-4">
        <div className="grid gap-4 lg:grid-cols-[140px_1fr_96px]">
          <div className={`relative overflow-hidden rounded-[22px] bg-gradient-to-b ${gradientClass} p-4`}>
            <div
              className="absolute inset-x-4 top-4 h-24 rounded-full blur-3xl"
              style={{ background: `${teamColor}40` }}
            />
            <div className="relative flex h-full min-h-[170px] flex-col justify-between">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/65">
                  Onboard
                </span>
                <span className="text-sm font-semibold text-white/45">
                  #{participant?.race_number ?? "--"}
                </span>
              </div>

              <motion.div
                initial={{ opacity: 0.8, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-auto flex h-24 w-24 items-center justify-center rounded-[24px] border border-white/12 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.28),rgba(255,255,255,0.04)_70%)] px-4 text-3xl font-bold text-white shadow-[0_0_38px_rgba(255,255,255,0.1)]"
              >
                {initials}
              </motion.div>

              <div className="text-center">
                <p className="truncate text-xs uppercase tracking-[0.14em] text-white/40">
                  {teamName}
                </p>
                <div className="mx-auto mt-2 h-1 w-20 rounded-full" style={{ background: teamColor }} />
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-[20px] border border-white/8 bg-[#09131d] p-4">
            <div className="flex items-start gap-4">
              <span className="shrink-0 text-[4.2rem] font-bold leading-none text-[#ff3c30]">
                {lap?.position ?? "--"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium uppercase tracking-[0.12em] text-white/45">
                  {firstName}
                </p>
                <h2 className="truncate text-[2.3rem] font-semibold uppercase leading-none text-white">
                  {lastName}
                </h2>
                <p className="mt-2 truncate text-sm uppercase tracking-[0.12em] text-white/62">
                  {teamName}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <Metric label="Mejor vuelta" value={formatLapTime(bestLap)} accent="#b34dff" />
              <Metric label="Ultima vuelta" value={formatLapTime(latestLap)} accent="#ffffff" />
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <SectorMetric label="S1" value={lap?.sector_1} color="#39ff88" />
              <SectorMetric label="S2" value={lap?.sector_2} color="#4dd8ff" />
              <SectorMetric label="S3" value={lap?.sector_3} color="#bf4dff" />
            </div>
          </div>

          <div className="grid gap-3">
            <MiniStat label="Vuelta" value={String(lap?.lap ?? 0)} />
          </div>
        </div>
      </div>
    </Panel>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="min-w-0 rounded-[18px] border border-white/8 bg-[#0b1824]/95 px-4 py-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/38">
        {label}
      </p>
      <p className="mt-2 truncate text-[1.7rem] font-semibold text-white" style={{ color: accent }}>
        {value}
      </p>
    </div>
  );
}

function MiniStat({
  label,
  value,
  accent = "#ffffff",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-[16px] border border-white/8 bg-[#09131d] px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/38">
        {label}
      </p>
      <p className="mt-2 truncate text-xl font-semibold text-white" style={{ color: accent }}>
        {value}
      </p>
    </div>
  );
}

function SectorMetric({
  label,
  value,
  color,
}: {
  label: string;
  value?: number;
  color: string;
}) {
  return (
    <div className="rounded-[16px] border border-white/8 bg-[#08121c] px-4 py-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-white/48">
          {label}
        </span>
        <span className="text-lg font-semibold text-white">
          {value && value > 0 ? value.toFixed(3) : "--"}
        </span>
      </div>
      <div className="mt-4 h-1.5 rounded-full bg-white/6">
        <div
          className="h-full rounded-full"
          style={{ width: value && value > 0 ? "72%" : "12%", background: color }}
        />
      </div>
    </div>
  );
}
