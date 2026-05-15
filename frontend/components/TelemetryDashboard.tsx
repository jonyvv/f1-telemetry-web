"use client";

import { useTelemetry } from "@/hooks/useTelemetry";
import LiveTimingTable from "@/components/LiveTimingTable";
import TrackMap from "@/components/TrackMap";
export default function TelemetryDashboard() {
  const { data, connected } = useTelemetry();
  
  if (!data) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Esperando telemetría...</p>
      </main>
    );
  }

  const playerIndex = data.player?.player_car_index ?? data.lap?.player_car_index ?? 0;
  const playerInfo = data.participants?.[playerIndex];
  
  return (
    <main className="min-h-screen bg-[#050b12] text-white p-6">
      <header className="flex justify-between items-center border-b border-white/10 pb-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">F1 Telemetry</h1>
          <p className="text-gray-400">
            {data.session?.track ?? "Circuito"} · {data.session?.session_type ?? "Sesión"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full ${
              connected ? "bg-green-500" : "bg-red-500"
            }`}
          />
          <span>{connected ? "Conectado" : "Desconectado"}</span>
        </div>
      </header>

      <section className="grid grid-cols-4 gap-4">
        <Card title="Piloto">
          <p className="text-4xl font-bold">
            {playerInfo?.name ?? "Player"}
          </p>
          <p className="text-gray-400">
            {playerInfo?.team ?? "Team"}
          </p>
          <p className="text-red-500 text-5xl font-bold mt-4">
            P{data.lap?.position ?? "-"}
          </p>
        </Card>

        <Card title="Velocidad">
          <p className="text-7xl font-bold">{data.player?.speed ?? 0}</p>
          <p className="text-gray-400">KM/H</p>
        </Card>

        <Card title="RPM">
          <p className="text-6xl font-bold">{data.player?.rpm ?? 0}</p>
          <p className="text-gray-400">RPM</p>
        </Card>

        <Card title="Marcha">
          <p className="text-7xl font-bold">{data.player?.gear ?? "N"}</p>
        </Card>

        <Card title="Acelerador">
          <Progress value={data.player?.throttle ?? 0} />
          <p className="text-3xl font-bold mt-3">
            {data.player?.throttle ?? 0}%
          </p>
        </Card>

        <Card title="Freno">
          <Progress value={data.player?.brake ?? 0} />
          <p className="text-3xl font-bold mt-3">
            {data.player?.brake ?? 0}%
          </p>
        </Card>

        <Card title="DRS">
          <p
            className={`text-4xl font-bold ${
              data.player?.drs ? "text-green-500" : "text-red-500"
            }`}
          >
            {data.player?.drs ? "ACTIVO" : "INACTIVO"}
          </p>
        </Card>

        <Card title="Vuelta">
          <p className="text-6xl font-bold">{data.lap?.lap ?? 0}</p>
          <p className="text-gray-400">
            de {data.session?.total_laps ?? "-"}
          </p>
        </Card>
      </section>

      <section className="grid grid-cols-2 gap-4 mt-4">
        <Card title="Neumáticos">
          <p className="text-xl mb-4">
            Compuesto: {data.car_status?.tyre_compound ?? "N/A"}
          </p>

          <div className="grid grid-cols-2 gap-4">
            <Tyre label="Del. Izq." value={data.car_status?.tyre_wear?.front_left ?? 0} />
            <Tyre label="Del. Der." value={data.car_status?.tyre_wear?.front_right ?? 0} />
            <Tyre label="Tras. Izq." value={data.car_status?.tyre_wear?.rear_left ?? 0} />
            <Tyre label="Tras. Der." value={data.car_status?.tyre_wear?.rear_right ?? 0} />
          </div>
        </Card>

        <Card title="Estado del Auto">
          <div className="grid grid-cols-2 gap-4">
            <Temp label="Motor" value={data.car_status?.engine_temperature ?? 0} />
            <Metric label="Combustible" value={`${data.car_status?.fuel ?? 0} kg`} />
            <Metric label="ERS" value={`${data.car_status?.ers ?? 0}%`} />
            <Metric label="Clima" value={data.session?.weather ?? "N/A"} />
          </div>
        </Card>
      </section>
      <LiveTimingTable drivers={data.drivers ?? []} />
      <TrackMap drivers={data.track_map ?? []} />
    </main>
  );
}



function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-xl">
      <h2 className="text-sm uppercase text-gray-400 mb-3">{title}</h2>
      {children}
    </div>
  );
}

function Progress({ value }: { value: number }) {
  return (
    <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden">
      <div className="h-full bg-green-500" style={{ width: `${value}%` }} />
    </div>
  );
}

function Tyre({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-gray-400">{label}</p>
      <p className="text-2xl font-bold">{value}%</p>
    </div>
  );
}

function Temp({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-gray-400">{label}</p>
      <p className="text-2xl font-bold">{value} °C</p>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-gray-400">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}