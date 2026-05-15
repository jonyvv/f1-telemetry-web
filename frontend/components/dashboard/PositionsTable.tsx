"use client";

import { motion } from "framer-motion";

import { formatGap, formatLapTime, getCompoundColor, getTeamColor, sortDrivers } from "@/lib/telemetry";
import { DriverStanding } from "@/types/telemetry";

import { Panel } from "./Panel";

type PositionsTableProps = {
  drivers: DriverStanding[];
  playerIndex?: number;
};

export function PositionsTable({ drivers, playerIndex }: PositionsTableProps) {
  const standings = sortDrivers(drivers);

  return (
    <Panel title="Posiciones" eyebrow="Live timing" className="min-h-[360px]">
      <div className="relative z-10 overflow-hidden rounded-[24px] border border-white/8 bg-[#08131d]/85">
        <div className="grid grid-cols-[60px_1.4fr_1.1fr_1fr_1fr_100px_80px] gap-3 border-b border-white/8 px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-white/34">
          <span>Pos</span>
          <span>Piloto</span>
          <span>Equipo</span>
          <span>Diferencia</span>
          <span>Ultima vuelta</span>
          <span>Neum.</span>
          <span>Vel.</span>
        </div>

        <div className="max-h-[420px] overflow-auto">
          {standings.map((driver) => {
            const teamColor = getTeamColor(driver.team);
            const isPlayer = driver.id === playerIndex;
            const compoundColor = getCompoundColor(driver.tyre);
            return (
              <motion.div
                key={driver.id}
                layout
                className={`grid grid-cols-[60px_1.4fr_1.1fr_1fr_1fr_100px_80px] gap-3 border-b border-white/6 px-5 py-4 text-sm transition hover:bg-white/4 ${
                  isPlayer ? "bg-white/4" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-white">{driver.position}</span>
                  <span className="h-8 w-1 rounded-full" style={{ background: teamColor }} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold uppercase tracking-[0.08em] text-white">
                    {driver.name}
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/35">
                    Vuelta {driver.lap}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: teamColor }} />
                  <span className="truncate text-white/72">{driver.team}</span>
                </div>

                <span className="text-white/74">{formatGap(driver.gap)}</span>
                <span className="text-white/92">{formatLapTime(driver.last_lap_time ?? driver.lap_time)}</span>
                <span
                  className="inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase"
                  style={{
                    color: compoundColor,
                    borderColor: `${compoundColor}55`,
                    background: `${compoundColor}10`,
                  }}
                >
                  {driver.tyre}
                </span>
                <span className="text-white/92">{driver.speed}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
