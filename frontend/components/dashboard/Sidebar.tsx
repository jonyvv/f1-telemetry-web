"use client";

import { Flag, Gauge, Map } from "lucide-react";
import { motion } from "framer-motion";

import { getDriverInitials, getTeamColor } from "@/lib/telemetry";
import { Participant, PlayerInfo } from "@/types/telemetry";

export type DashboardView = "telemetry" | "race";

const NAV_ITEMS: Array<{
  id: DashboardView;
  label: string;
  icon: typeof Gauge;
}> = [
  { id: "telemetry", label: "Telemetria", icon: Gauge },
  { id: "race", label: "Race", icon: Flag },
];

type SidebarProps = {
  player?: PlayerInfo;
  participant?: Participant;
  connected: boolean;
  activeView: DashboardView;
  onChangeView: (view: DashboardView) => void;
};

export function Sidebar({
  player,
  participant,
  connected,
  activeView,
  onChangeView,
}: SidebarProps) {
  const teamColor = getTeamColor(player?.team ?? participant?.team);
  const initials = getDriverInitials(player?.name ?? participant?.name);

  return (
    <aside className="relative hidden min-h-screen w-[268px] shrink-0 border-r border-white/8 bg-[linear-gradient(180deg,rgba(5,11,18,0.96),rgba(7,17,28,0.96))] px-4 py-6 xl:flex xl:flex-col">
      <div className="mb-8 flex items-center gap-4 border-b border-white/8 pb-6">
        <div className="relative flex h-10 w-16 items-center justify-center overflow-hidden rounded-sm bg-white text-[#050b12]">
          <div className="absolute left-0 top-0 h-full w-8 skew-x-[-28deg] bg-white" />
          <div className="absolute left-4 top-0 h-full w-6 skew-x-[-28deg] bg-[#050b12]" />
          <span className="relative text-lg font-bold italic tracking-tight">F1</span>
        </div>
        <div>
          <p className="text-[1.1rem] font-semibold uppercase tracking-[0.14em] text-white">
            Telemetria
          </p>
          <p className="text-xs uppercase tracking-[0.2em] text-white/45">
            Datos realtime F1 25
          </p>
        </div>
      </div>

      <nav className="space-y-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeView;
          return (
            <motion.button
              key={item.id}
              whileHover={{ x: 4 }}
              onClick={() => onChangeView(item.id)}
              className={`group flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                active
                  ? "border-[#ff3b30]/30 bg-[#1b1415] text-[#ff564f] shadow-[0_0_24px_rgba(255,56,56,0.08)]"
                  : "border-transparent text-white/65 hover:border-white/8 hover:bg-white/4 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="text-sm font-medium uppercase tracking-[0.14em]">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </nav>

      <div className="mt-auto rounded-[24px] border border-white/8 bg-white/3 p-4">
        <div className="mb-4 flex items-center gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold text-white"
            style={{
              background: `linear-gradient(135deg, ${teamColor}55, rgba(255,255,255,0.06))`,
              boxShadow: `0 0 24px ${teamColor}33`,
            }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold uppercase tracking-[0.1em] text-white">
              {player?.name ?? participant?.name ?? "Piloto"}
            </p>
            <p className="truncate text-xs uppercase tracking-[0.18em] text-white/45">
              {player?.team ?? participant?.team ?? "Escuderia"}
            </p>
          </div>
          <Map className="ml-auto h-4 w-4 text-white/25" />
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              connected ? "bg-[#39ff88] shadow-[0_0_16px_rgba(57,255,136,0.8)]" : "bg-[#ff5858]"
            }`}
          />
          <span className="text-xs uppercase tracking-[0.22em] text-white/55">
            {connected ? "Conectado al juego" : "Buscando senal"}
          </span>
        </div>
      </div>
    </aside>
  );
}
