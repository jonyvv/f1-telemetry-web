type Driver = {
  id: number;
  name: string;
  team: string;
  position: number;
  lap: number;
  lap_time: number;
  sector_1: number;
  sector_2: number;
  sector_3: number;
  speed: number;
  tyre: string;
  gap: number;
};

export default function LiveTimingTable({
  drivers,
}: {
  drivers: Driver[];
}) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mt-4">
      <h2 className="text-lg font-bold mb-4">Live Timing</h2>

      <table className="w-full text-sm">
        <thead className="text-gray-400 border-b border-white/10">
          <tr>
            <th className="text-left py-2">POS</th>
            <th className="text-left">DRIVER</th>
            <th>LAP</th>
            <th>S1</th>
            <th>S2</th>
            <th>S3</th>
            <th>TIME</th>
            <th>GAP</th>
            <th>TYRE</th>
            <th>SPEED</th>
          </tr>
        </thead>

        <tbody>
          {drivers.map((driver) => (
            <tr
              key={driver.id}
              className="border-b border-white/5 hover:bg-white/5"
            >
              <td className="py-3 font-bold">{driver.position}</td>

              <td>
                <div>
                  <p className="font-semibold">{driver.name}</p>
                  <p className="text-xs text-gray-400">{driver.team}</p>
                </div>
              </td>

              <td className="text-center">{driver.lap}</td>
              <td className="text-center text-purple-400">
                {driver.sector_1}
              </td>
              <td className="text-center text-green-400">
                {driver.sector_2}
              </td>
              <td className="text-center text-yellow-400">
                {driver.sector_3}
              </td>

              <td className="text-center">{driver.lap_time}</td>

              <td className="text-center">
                {driver.position === 1 ? "LEADER" : `+${driver.gap}`}
              </td>

              <td className="text-center">{driver.tyre}</td>

              <td className="text-center">{driver.speed}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}