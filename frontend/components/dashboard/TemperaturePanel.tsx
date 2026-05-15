"use client";

import { Flame, Fuel, GaugeCircle, ThermometerSun } from "lucide-react";

import { CarStatusInfo, TelemetryData } from "@/types/telemetry";
import { inferTemperatureMetrics } from "@/lib/telemetry";

import { Panel } from "./Panel";

type TemperaturePanelProps = {
  telemetry: TelemetryData | null;
  carStatus?: CarStatusInfo;
};

export function TemperaturePanel({ telemetry, carStatus }: TemperaturePanelProps) {
  const metrics = inferTemperatureMetrics(telemetry);

  return (
    <Panel title="Temperaturas" eyebrow="Systems health" className="min-h-[286px]">
      <div className="relative z-10 grid gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <TechMetric
            icon={ThermometerSun}
            label="Motor"
            value={metrics.engine}
            unit="C"
            color="#39ff88"
          />
          <TechMetric
            icon={Flame}
            label="Frenos del."
            value={metrics.brakeFront}
            unit="C"
            color="#ff3b30"
          />
          <TechMetric
            icon={Flame}
            label="Frenos tras."
            value={metrics.brakeRear}
            unit="C"
            color="#ff7a1c"
          />
          <TechMetric
            icon={GaugeCircle}
            label="Caja"
            value={metrics.gearbox}
            unit="C"
            color="#3ab6ff"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <SmallStatus
            icon={Fuel}
            label="Combustible"
            value={carStatus?.fuel_in_tank ?? carStatus?.fuel}
            suffix="kg"
          />
          <SmallStatus
            icon={GaugeCircle}
            label="ERS"
            value={carStatus?.ers}
            suffix="%"
          />
        </div>
      </div>
    </Panel>
  );
}

function TechMetric({
  icon: Icon,
  label,
  value,
  unit,
  color,
}: {
  icon: typeof ThermometerSun;
  label: string;
  value?: number;
  unit: string;
  color: string;
}) {
  return (
    <div className="rounded-[24px] border border-white/8 bg-[#09131d] p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl p-2.5" style={{ background: `${color}14`, color }}>
          <Icon className="h-5 w-5" />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/40">
          {label}
        </p>
      </div>
      <p className="mt-4 text-[2rem] font-semibold text-white">
        {value ? value : "--"}
        <span className="ml-1 text-base text-white/45">{value ? unit : ""}</span>
      </p>
    </div>
  );
}

function SmallStatus({
  icon: Icon,
  label,
  value,
  suffix,
}: {
  icon: typeof ThermometerSun;
  label: string;
  value?: number;
  suffix: string;
}) {
  return (
    <div className="rounded-[22px] border border-white/8 bg-[#09131d] p-4">
      <div className="flex items-center gap-3 text-white/42">
        <Icon className="h-4 w-4" />
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em]">{label}</p>
      </div>
      <p className="mt-3 text-[1.9rem] font-semibold text-white">
        {value !== undefined ? value.toFixed(1) : "--"}
        {value !== undefined ? <span className="ml-1 text-sm text-white/45">{suffix}</span> : null}
      </p>
    </div>
  );
}
