"use client";

import { motion } from "framer-motion";
import { CloudSun, Cog, Flag, TimerReset, Waves } from "lucide-react";

import { SessionInfo } from "@/types/telemetry";

type TopBarProps = {
  connected: boolean;
  reconnecting?: boolean;
  session?: SessionInfo;
  currentLap?: number;
  lastMessageAt?: string | null;
  packetsReceived?: number;
};

export function TopBar({
  connected,
  reconnecting = false,
  session,
  currentLap,
  lastMessageAt,
  packetsReceived = 0,
}: TopBarProps) {
  const realtimeLabel = connected ? "En vivo" : reconnecting ? "Reconectando" : "Sin señal";

  return (
    <header className="flex flex-col gap-4 border-b border-white/8 px-4 py-4 md:px-6 xl:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-[1.45rem] font-semibold uppercase tracking-[0.12em] text-white">
              Telemetría
            </p>
            <p className="text-xs uppercase tracking-[0.22em] text-white/40">
              {lastMessageAt
                ? `Último frame ${new Date(lastMessageAt).toLocaleTimeString()}`
                : "Datos en tiempo real desde F1 25"}
            </p>
          </div>
            <motion.div
            animate={{ opacity: connected ? [0.5, 1, 0.5] : reconnecting ? [0.35, 0.65, 0.35] : 0.45 }}
            transition={{ repeat: Infinity, duration: 1.6 }}
            className="flex items-center gap-2 rounded-full border border-[#ff4d4d]/20 bg-[#120f14] px-3 py-2"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                connected
                  ? "bg-[#ff4747] shadow-[0_0_16px_rgba(255,71,71,0.85)]"
                  : reconnecting
                    ? "bg-[#ffd400] shadow-[0_0_16px_rgba(255,212,0,0.85)]"
                    : "bg-white/30"
              }`}
            />
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
              {realtimeLabel}
            </span>
          </motion.div>
        </div>

        <button className="rounded-2xl border border-white/8 bg-white/4 p-3 text-white/70 transition hover:bg-white/8 hover:text-white">
          <Cog className="h-5 w-5" />
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-5">
        <TopStat icon={Waves} label="Sesión" value={session?.session_type ?? "Carrera"} />
        <TopStat
          icon={TimerReset}
          label="Vuelta"
          value={`${currentLap ?? 0} / ${session?.total_laps ?? 0}`}
        />
        <TopStat icon={Flag} label="Circuito" value={session?.track ?? "Circuito"} />
        <TopStat icon={CloudSun} label="Clima" value={session?.weather ?? "Sin dato"} />
        <TopStat
          icon={TimerReset}
          label="Frames"
          value={lastMessageAt ? `${packetsReceived} pkt` : "Esperando"}
        />
      </div>
    </header>
  );
}

function TopStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Waves;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-[22px] border border-white/8 bg-white/4 px-4 py-3">
      <div className="rounded-2xl border border-white/10 bg-[#0b1724] p-2.5">
        <Icon className="h-4 w-4 text-[#ffd800]" />
      </div>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/35">
          {label}
        </p>
        <p className="text-sm font-semibold uppercase tracking-[0.1em] text-white">
          {value}
        </p>
      </div>
    </div>
  );
}
