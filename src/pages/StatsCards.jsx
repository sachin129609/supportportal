import { useEffect, useState } from "react";
import API from "../services/api";

function StatsCards() {

  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    resolved: 0,
    pending: 0
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {

    try {

      const response =
        await API.get("/tickets/all");

      const tickets = response.data;

      const total = tickets.length;

      const open =
        tickets.filter(
          t => t.status?.name === "OPEN"
        ).length;

      const resolved =
        tickets.filter(
          t => t.status?.name === "RESOLVED"
        ).length;

      const pending =
        tickets.filter(
          t =>
            t.status?.name === "IN_PROGRESS"
        ).length;

      setStats({
        total,
        open,
        resolved,
        pending
      });

    } catch (error) {

      console.log(error);
    }
  };

  const cards = [
    {
      title: "Total Tickets",
      value: stats.total,
      color: "text-indigo-700"
    },
    {
      title: "Open Tickets",
      value: stats.open,
      color: "text-yellow-500"
    },
    {
      title: "Resolved",
      value: stats.resolved,
      color: "text-green-600"
    },
    {
      title: "Pending",
      value: stats.pending,
      color: "text-red-500"
    }
  ];

  return (

    <div className="grid grid-cols-4 gap-6">

      {
        cards.map((item, index) => (

          <div
            key={index}
            className="
              bg-white
              p-6
              rounded-2xl
              shadow-md
              hover:shadow-xl
              transition
            "
          >

            <h2 className="text-gray-500">
              {item.title}
            </h2>

            <p
              className={`
                text-4xl
                font-bold
                mt-3
                ${item.color}
              `}
            >
              {item.value}
            </p>

          </div>
        ))
      }

    </div>
  );
}

export default StatsCards;