"use client";

import { Flag, GaugeCircle, Orbit } from "lucide-react";

import { buildTrackPath } from "@/lib/telemetry";
import { SessionInfo, TrackMapDriver, TrackOutlinePoint } from "@/types/telemetry";

import { Panel } from "./Panel";

type TrackMapPanelProps = {
  session?: SessionInfo;
  drivers: TrackMapDriver[];
  trackOutline: TrackOutlinePoint[];
  playerIndex?: number;
};

export function TrackMapPanel({ session, drivers, trackOutline, playerIndex }: TrackMapPanelProps) {
  const path = buildTrackPath(trackOutline);

  return (
    <Panel title="Circuito" eyebrow="Track map" className="min-h-[320px]">
      <div className="relative z-10 flex h-full flex-col">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-[1.55rem] font-semibold uppercase tracking-[0.08em] text-white">
              {session?.track ?? "Circuito"}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/42">
              Mapa vivo reconstruido desde telemetria real
            </p>
          </div>
          <div className="rounded-2xl border border-white/8 bg-white/5 p-3">
            <Orbit className="h-5 w-5 text-[#39ff88]" />
          </div>
        </div>

        <div className="relative min-h-[180px] flex-1 overflow-hidden rounded-[28px] border border-white/8 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.08),rgba(7,17,28,0.72)_58%)]">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id="trackPath" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#39ff88" />
                <stop offset="50%" stopColor="#b34dff" />
                <stop offset="100%" stopColor="#ffd400" />
              </linearGradient>
              <filter id="trackGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="1.6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {path ? (
              <>
                <path d={path} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
                <path d={path} fill="none" stroke="rgba(255,255,255,0.96)" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d={path} fill="none" stroke="url(#trackPath)" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round" filter="url(#trackGlow)" />
              </>
            ) : (
              <path
                d="M15 52 C15 28, 35 12, 58 18 S88 42, 80 66 48 88, 28 74 15 60, 15 52"
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="4"
                strokeLinecap="round"
              />
            )}

            {drivers.map((driver, index) => (
              <g key={driver.driver_id}>
                <circle
                  cx={driver.x}
                  cy={driver.y}
                  r={driver.driver_id === playerIndex ? 3.4 : index < 3 ? 2.5 : 2.1}
                  fill={driver.driver_id === playerIndex ? "#39ff88" : "#ffffff"}
                  opacity={driver.driver_id === playerIndex ? 1 : 0.78}
                />
                {driver.driver_id === playerIndex ? (
                  <circle
                    cx={driver.x}
                    cy={driver.y}
                    r="5.5"
                    fill="none"
                    stroke="rgba(57,255,136,0.45)"
                    strokeWidth="0.8"
                  />
                ) : null}
              </g>
            ))}

            <text x="16" y="24" fill="#39ff88" fontSize="8" fontWeight="700">
              S1
            </text>
            <text x="51" y="39" fill="#b34dff" fontSize="8" fontWeight="700">
              S2
            </text>
            <text x="77" y="66" fill="#ffd400" fontSize="8" fontWeight="700">
              S3
            </text>
          </svg>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
          <TrackInfo icon={Flag} label="Circuito" value={session?.track ?? "--"} />
          <TrackInfo icon={Orbit} label="Trazada" value={trackOutline.length > 1 ? `${trackOutline.length} pts` : "Aprendiendo"} />
          <TrackInfo icon={GaugeCircle} label="Vueltas" value={String(session?.total_laps ?? 0)} />
          <TrackInfo icon={Orbit} label="Clima" value={session?.weather ?? "--"} />
        </div>
      </div>
    </Panel>
  );
}

function TrackInfo({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Flag;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[20px] border border-white/8 bg-white/4 p-3">
      <div className="flex items-center gap-2 text-white/36">
        <Icon className="h-4 w-4" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.24em]">
          {label}
        </span>
      </div>
      <p className="mt-3 text-sm font-semibold uppercase tracking-[0.08em] text-white">
        {value}
      </p>
    </div>
  );
}
