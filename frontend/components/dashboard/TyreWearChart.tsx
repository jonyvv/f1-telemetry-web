"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getCompoundColor } from "@/lib/telemetry";
import { CarStatusInfo } from "@/types/telemetry";

import { Panel } from "./Panel";

type TyreWearChartProps = {
  carStatus?: CarStatusInfo;
};

export function TyreWearChart({ carStatus }: TyreWearChartProps) {
  const compound = carStatus?.tyre_compound ?? "UNKNOWN";
  const compoundColor = getCompoundColor(compound);
  const wear = carStatus?.tyre_wear;
  const data = [
    { tyre: "FL", label: "Del. izq.", value: wear?.front_left ?? 0, color: "#39ff88" },
    { tyre: "FR", label: "Del. der.", value: wear?.front_right ?? 0, color: "#4dd8ff" },
    { tyre: "RL", label: "Tras. izq.", value: wear?.rear_left ?? 0, color: "#ffd400" },
    { tyre: "RR", label: "Tras. der.", value: wear?.rear_right ?? 0, color: "#ff4d4d" },
  ];

  return (
    <Panel title="Grafico de desgaste" eyebrow="Tyre degradation" className="min-h-[286px]">
      <div className="relative z-10 flex h-full flex-col">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-[2rem] font-semibold leading-none text-white">
              {Math.round(data.reduce((sum, item) => sum + item.value, 0) / data.length)}%
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/45">
              Desgaste medio
            </p>
          </div>
          <span
            className="rounded-full border px-4 py-1.5 text-sm font-semibold uppercase"
            style={{
              color: compoundColor,
              borderColor: `${compoundColor}66`,
              background: `${compoundColor}12`,
            }}
          >
            {compound}
          </span>
        </div>

        <div className="min-h-[190px] flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis
                dataKey="tyre"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "rgba(255,255,255,0.72)", fontSize: 13, fontWeight: 700 }}
              />
              <YAxis
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "rgba(255,255,255,0.34)", fontSize: 11 }}
              />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                contentStyle={{
                  background: "rgba(5,11,18,0.96)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 12,
                  color: "#fff",
                }}
                formatter={(value) => [`${Number(value).toFixed(0)}%`, "Desgaste"]}
                labelFormatter={(label) => data.find((item) => item.tyre === label)?.label ?? label}
              />
              <Bar dataKey="value" radius={[8, 8, 4, 4]} barSize={38}>
                {data.map((item) => (
                  <Cell key={item.tyre} fill={item.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Panel>
  );
}
