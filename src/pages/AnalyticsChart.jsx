export default function AnalyticsChart() {
  const data = [
    { label: "Mon", value: 30 },
    { label: "Tue", value: 50 },
    { label: "Wed", value: 80 },
    { label: "Thu", value: 40 },
  ];

  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <h2 className="font-bold mb-3">Ticket Growth</h2>

      <div className="flex items-end gap-4 h-40">
        {data.map((d, i) => (
          <div key={i} className="flex flex-col items-center">
            <div
              className="bg-blue-500 w-8 rounded"
              style={{ height: `${d.value}px` }}
            ></div>
            <span className="text-xs">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}