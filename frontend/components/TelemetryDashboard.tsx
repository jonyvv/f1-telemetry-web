"use client";

import { useState } from "react";
import { motion } from "framer-motion";

import { DriverCard } from "@/components/dashboard/DriverCard";
import { DeltaChart } from "@/components/dashboard/DeltaChart";
import { EventsPanel } from "@/components/dashboard/EventsPanel";
import { PlayerTelemetryPanel } from "@/components/dashboard/PlayerTelemetryPanel";
import { PositionsTable } from "@/components/dashboard/PositionsTable";
import { RaceOverviewPanel } from "@/components/dashboard/RaceOverviewPanel";
import { SectionHeader } from "@/components/dashboard/SectionHeader";
import { DashboardView, Sidebar } from "@/components/dashboard/Sidebar";
import { SpeedPanel } from "@/components/dashboard/SpeedPanel";
import { TemperaturePanel } from "@/components/dashboard/TemperaturePanel";
import { TopBar } from "@/components/dashboard/TopBar";
import { TrackMapPanel } from "@/components/dashboard/TrackMapPanel";
import { TyresPanel } from "@/components/dashboard/TyresPanel";
import { TyreWearChart } from "@/components/dashboard/TyreWearChart";
import { useTelemetry } from "@/hooks/useTelemetry";
import { formatLapTime, getBestKnownLap, getPlayerParticipant } from "@/lib/telemetry";
import { useTelemetryStore } from "@/store/useTelemetryStore";

export default function TelemetryDashboard() {
  const [activeView, setActiveView] = useState<DashboardView>("telemetry");
  const { data, connected, reconnecting, lastMessageAt, packetsReceived } = useTelemetry();
  const deltaHistory = useTelemetryStore((state) => state.deltaHistory);
  const bestLapHistory = useTelemetryStore((state) => state.bestLapHistory);

  if (!data) {
    return <LoadingState connected={connected} reconnecting={reconnecting} />;
  }

  const playerIndex = data.player?.player_car_index ?? 0;
  const participant = getPlayerParticipant(data.participants ?? [], playerIndex);
  const bestKnownLap = getBestKnownLap(data, bestLapHistory);
  const currentDelta =
    data.lap?.current_lap_time && bestKnownLap
      ? data.lap.current_lap_time - bestKnownLap
      : 0;

  return (
    <main className="min-h-screen bg-[#050b12] text-white">
      <div className="relative flex min-h-screen">
        <Sidebar
          connected={connected}
          player={data.player}
          participant={participant}
          activeView={activeView}
          onChangeView={setActiveView}
        />

        <div className="relative flex min-h-screen flex-1 flex-col">
          <TopBar
            connected={connected}
            reconnecting={reconnecting}
            session={data.session}
            currentLap={data.lap?.lap}
            lastMessageAt={lastMessageAt}
            packetsReceived={packetsReceived}
          />

          <div className="relative flex-1 px-4 py-4 md:px-6 xl:px-8 xl:py-6">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(0,210,190,0.14),transparent_24%),radial-gradient(circle_at_left,rgba(255,59,48,0.09),transparent_22%),radial-gradient(circle_at_bottom_right,rgba(179,77,255,0.12),transparent_18%)]" />

            <div className="relative space-y-8">
              {activeView === "telemetry" ? (
                <section>
                  <SectionHeader
                    title="Telemetria"
                    subtitle="Datos del jugador, tiempos, posicion y desgaste de cubiertas en tiempo real"
                    accent="#39ff88"
                  />
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                    <motion.div layout className="grid gap-4 xl:col-span-7">
                      <DriverCard
                        player={data.player}
                        participant={participant}
                        lap={data.lap}
                        bestKnownLap={bestKnownLap}
                      />

                      <SpeedPanel player={data.player} />
                    </motion.div>

                    <motion.div layout className="grid gap-4 xl:col-span-5">
                      <PlayerTelemetryPanel
                        player={data.player}
                        lap={data.lap}
                        carStatus={data.car_status}
                        bestKnownLap={bestKnownLap}
                      />
                    </motion.div>

                    <motion.div layout className="xl:col-span-5">
                      <TyresPanel carStatus={data.car_status} />
                    </motion.div>

                    <motion.div layout className="xl:col-span-3">
                      <TemperaturePanel telemetry={data} carStatus={data.car_status} />
                    </motion.div>

                    <motion.div layout className="xl:col-span-4">
                      <TyreWearChart carStatus={data.car_status} />
                    </motion.div>

                    <motion.div layout className="xl:col-span-12">
                      <DeltaChart deltaHistory={deltaHistory} currentDelta={currentDelta} />
                    </motion.div>
                  </div>
                </section>
              ) : (
                <section>
                  <SectionHeader
                    title="Race"
                    subtitle="Datos generales de la carrera, mapa vivo de la pista y tabla de posiciones"
                    accent="#ff4d4d"
                  />
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                    <motion.div layout className="xl:col-span-12">
                      <RaceOverviewPanel
                        session={data.session}
                        lap={data.lap}
                        carStatus={data.car_status}
                        driverCount={data.drivers?.length ?? 0}
                      />
                    </motion.div>

                    <motion.div layout className="xl:col-span-4">
                      <TrackMapPanel
                        session={data.session}
                        drivers={data.track_map ?? []}
                        trackOutline={data.track_outline ?? []}
                        playerIndex={data.player?.player_car_index}
                      />
                    </motion.div>

                    <motion.div layout className="xl:col-span-8">
                      <PositionsTable
                        drivers={data.drivers ?? []}
                        playerIndex={data.player?.player_car_index}
                      />
                    </motion.div>

                    <motion.div layout className="xl:col-span-12">
                      <EventsPanel events={data.events ?? []} />
                    </motion.div>
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function LoadingState({
  connected,
  reconnecting,
}: {
  connected: boolean;
  reconnecting?: boolean;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#050b12] px-6 text-white">
      <div className="w-full max-w-3xl rounded-[32px] border border-white/8 bg-[linear-gradient(180deg,rgba(10,22,34,0.95),rgba(5,11,18,0.98))] p-10 text-center shadow-[0_30px_120px_rgba(0,0,0,0.42)]">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-white/5">
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className={`h-5 w-5 rounded-full ${connected ? "bg-[#39ff88]" : "bg-[#ff5858]"}`}
          />
        </div>
        <h1 className="mt-8 text-[2.2rem] font-semibold uppercase tracking-[0.14em] text-white">
          Telemetria en espera
        </h1>
        <p className="mt-3 text-sm uppercase tracking-[0.18em] text-white/48">
          {connected
            ? "Conectado al backend, esperando primer paquete"
            : reconnecting
              ? "Reconectando stream realtime"
              : "Conectando al WebSocket realtime"}
        </p>
        <div className="mt-8 grid gap-3 md:grid-cols-3">
          <LoadingCell label="Sesion" value="CARRERA" />
          <LoadingCell label="Mejor vuelta" value={formatLapTime(0)} />
          <LoadingCell label="Estado" value={connected ? "ONLINE" : "OFFLINE"} />
        </div>
      </div>
    </main>
  );
}

function LoadingCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[22px] border border-white/8 bg-white/4 p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/36">
        {label}
      </p>
      <p className="mt-3 text-lg font-semibold uppercase tracking-[0.1em] text-white">
        {value}
      </p>
    </div>
  );
}
