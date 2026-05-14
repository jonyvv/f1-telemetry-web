"use client";

import { useTelemetry } from "@/hooks/useTelemetry";

export default function TelemetryDashboard() {
  const { data, connected } = useTelemetry();

  if (!data) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Esperando telemetría...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#050b12] text-white p-6">
      <header className="flex justify-between items-center border-b border-white/10 pb-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">F1 Telemetry</h1>
          <p className="text-gray-400">Datos en tiempo real desde F1 25</p>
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
          <p className="text-4xl font-bold">{data.driver}</p>
          <p className="text-gray-400">{data.team}</p>
          <p className="text-red-500 text-5xl font-bold mt-4">P{data.position}</p>
        </Card>

        <Card title="Velocidad">
          <p className="text-7xl font-bold">{data.speed}</p>
          <p className="text-gray-400">KM/H</p>
        </Card>

        <Card title="RPM">
          <p className="text-6xl font-bold">{data.rpm}</p>
          <p className="text-gray-400">RPM</p>
        </Card>

        <Card title="Marcha">
          <p className="text-7xl font-bold">{data.gear}</p>
        </Card>

        <Card title="Acelerador">
          <Progress value={data.throttle} />
          <p className="text-3xl font-bold mt-3">{data.throttle}%</p>
        </Card>

        <Card title="Freno">
          <Progress value={data.brake} />
          <p className="text-3xl font-bold mt-3">{data.brake}%</p>
        </Card>

        <Card title="DRS">
          <p
            className={`text-4xl font-bold ${
              data.drs ? "text-green-500" : "text-red-500"
            }`}
          >
            {data.drs ? "ACTIVO" : "INACTIVO"}
          </p>
        </Card>

        <Card title="Vuelta">
          <p className="text-6xl font-bold">{data.lap}</p>
        </Card>
      </section>

      <section className="grid grid-cols-2 gap-4 mt-4">
        <Card title="Neumáticos">
          <p className="text-xl mb-4">Compuesto: {data.tyres.compound}</p>
          <div className="grid grid-cols-2 gap-4">
            <Tyre label="Del. Izq." value={data.tyres.wear_fl} />
            <Tyre label="Del. Der." value={data.tyres.wear_fr} />
            <Tyre label="Tras. Izq." value={data.tyres.wear_rl} />
            <Tyre label="Tras. Der." value={data.tyres.wear_rr} />
          </div>
        </Card>

        <Card title="Temperaturas">
          <div className="grid grid-cols-2 gap-4">
            <Temp label="Motor" value={data.temperatures.engine} />
            <Temp label="Freno Del. Izq." value={data.temperatures.brakes_fl} />
            <Temp label="Freno Del. Der." value={data.temperatures.brakes_fr} />
            <Temp label="Freno Tras. Izq." value={data.temperatures.brakes_rl} />
            <Temp label="Freno Tras. Der." value={data.temperatures.brakes_rr} />
          </div>
        </Card>
      </section>
    </main>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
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