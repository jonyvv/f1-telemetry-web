"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { DeltaPoint } from "@/types/telemetry";
import { formatDelta } from "@/lib/telemetry";

import { Panel } from "./Panel";

type DeltaChartProps = {
  deltaHistory: DeltaPoint[];
  currentDelta: number;
};

export function DeltaChart({ deltaHistory, currentDelta }: DeltaChartProps) {
  return (
    <Panel title="Delta vs mejor vuelta" eyebrow="Performance delta" className="min-h-[286px]">
      <div className="relative z-10 grid h-full gap-4">
        <div>
          <p
            className={`text-[3.2rem] font-semibold leading-none ${
              currentDelta <= 0 ? "text-[#39ff88]" : "text-[#ff5858]"
            }`}
          >
            {formatDelta(currentDelta)}
          </p>
          <p className="mt-2 text-sm uppercase tracking-[0.18em] text-white/42">
            Delta actual
          </p>
        </div>

        <div className="h-[170px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={deltaHistory}>
              <defs>
                <linearGradient id="deltaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#39ff88" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#39ff88" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
              <XAxis
                dataKey="index"
                tick={false}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                width={30}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  background: "rgba(5,11,18,0.95)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 16,
                }}
                formatter={(value) =>
                  formatDelta(typeof value === "number" ? value : Number(value ?? 0))
                }
              />
              <ReferenceLine y={0} stroke="rgba(255,255,255,0.16)" />
              <Area
                type="monotone"
                dataKey="delta"
                stroke="#39ff88"
                strokeWidth={2.5}
                fill="url(#deltaFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="flex items-center justify-center gap-8 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/38">
          <span className="text-[#39ff88]">S1</span>
          <span className="text-[#4dd8ff]">S2</span>
          <span className="text-[#b34dff]">S3</span>
        </div>
      </div>
    </Panel>
  );
}
