"use client";

import { motion } from "framer-motion";

import { averageTyreWear, getCompoundColor } from "@/lib/telemetry";
import { CarStatusInfo } from "@/types/telemetry";

import { Panel } from "./Panel";

type TyresPanelProps = {
  carStatus?: CarStatusInfo;
};

export function TyresPanel({ carStatus }: TyresPanelProps) {
  const wear = carStatus?.tyre_wear;
  const compound = carStatus?.tyre_compound ?? "UNKNOWN";
  const averageWear = averageTyreWear(wear);
  const compoundColor = getCompoundColor(compound);

  return (
    <Panel title="Neumaticos" eyebrow="Tyre strategy" className="min-h-[286px]">
      <div className="relative z-10 grid gap-5 xl:grid-cols-[1fr_220px]">
        <div className="grid gap-5 md:grid-cols-2">
          <TyreCell label="Del. izq." value={wear?.front_left ?? 0} color={compoundColor} />
          <TyreCell label="Del. der." value={wear?.front_right ?? 0} color="#ff3b30" />
          <TyreCell label="Tras. izq." value={wear?.rear_left ?? 0} color="#39ff88" />
          <TyreCell label="Tras. der." value={wear?.rear_right ?? 0} color="#ffd400" />
        </div>

        <div className="rounded-[28px] border border-white/8 bg-[#081420] p-4">
          <div className="relative mx-auto flex h-[180px] w-[120px] items-center justify-center">
            <div className="absolute inset-x-4 top-2 h-10 rounded-[18px] border border-white/10 bg-white/6" />
            <div className="absolute inset-x-1 top-12 h-16 rounded-[20px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.18),rgba(255,255,255,0.05))]" />
            <div className="absolute inset-x-3 bottom-2 h-16 rounded-[22px] border border-white/10 bg-white/6" />
            <div className="absolute left-0 top-8 h-14 w-6 rounded-full border border-white/10 bg-[#0b1724]" />
            <div className="absolute right-0 top-8 h-14 w-6 rounded-full border border-white/10 bg-[#0b1724]" />
            <div className="absolute left-0 bottom-8 h-14 w-6 rounded-full border border-white/10 bg-[#0b1724]" />
            <div className="absolute right-0 bottom-8 h-14 w-6 rounded-full border border-white/10 bg-[#0b1724]" />
            <div
              className="absolute inset-x-9 top-[68px] h-12 rounded-full blur-2xl"
              style={{ background: `${compoundColor}55` }}
            />
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/38">
                Compuesto
              </p>
              <p className="text-xl font-semibold uppercase" style={{ color: compoundColor }}>
                {compound}
              </p>
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-white/36">
                <span>Desgaste medio</span>
                <span>{averageWear}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/6">
                <motion.div
                  animate={{ width: `${averageWear}%` }}
                  transition={{ type: "spring", stiffness: 120, damping: 18 }}
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, #39ff88, ${compoundColor})` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function TyreCell({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-[24px] border border-white/8 bg-[#09141f] p-4">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/40">
          {label}
        </p>
        <span className="text-xl font-semibold text-white">{value}%</span>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div className="relative h-16 w-16">
          <div className="absolute inset-0 rounded-full border-4 border-white/8" />
          <div
            className="absolute inset-0 rounded-full border-4 border-transparent"
            style={{
              borderTopColor: color,
              transform: `rotate(${Math.min(270, value * 2.7)}deg)`,
            }}
          />
          <div className="absolute inset-4 rounded-full bg-[#050b12]" />
        </div>
        <div className="flex-1">
          <div className="h-2 rounded-full bg-white/6">
            <motion.div
              animate={{ width: `${value}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
              className="h-full rounded-full"
              style={{ background: color }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
