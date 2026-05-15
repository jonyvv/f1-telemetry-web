type TrackDriver = {
  driver_id: number;
  name: string;
  x: number;
  y: number;
};

export default function TrackMap({
  drivers,
}: {
  drivers: TrackDriver[];
}) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mt-4">
      <h2 className="text-lg font-bold mb-4">Track Map</h2>

      <div className="relative w-full h-[500px] bg-[#07111c] rounded-xl overflow-hidden">

        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full"
        >
          <path
            d="M10 50
               Q20 30 35 35
               T70 55
               Q90 70 75 85
               T35 80
               Q15 70 10 50"
            fill="none"
            stroke="#ffffff30"
            strokeWidth="3"
          />
        </svg>

        {drivers.map((driver) => (
          <div
            key={driver.driver_id}
            className="absolute w-4 h-4 rounded-full bg-red-500 shadow-lg shadow-red-500/50 transition-all duration-500"
            style={{
              left: `${driver.x}%`,
              top: `${driver.y}%`,
            }}
          >
            <div className="absolute top-5 left-1/2 -translate-x-1/2 text-xs whitespace-nowrap">
              {driver.name}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}