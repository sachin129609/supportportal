import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../services/api";
import { getPriorityClasses, normalizePriority } from "../utils/priority";

function TicketDetails() {

  const { id } = useParams();

  const navigate = useNavigate();

  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    fetchTicket();
  }, []);

  const fetchTicket = async () => {

    try {

      const response = await API.get(
        `/tickets/${id}`
      );

      setTicket(response.data);

    } catch (error) {

      console.log(error);
    }
  };

  const updateStatus = async (status) => {

    try {

      await API.put(
        `/tickets/update-status/${id}?status=${status}`
      );

      fetchTicket();

    } catch (error) {

      console.log(error);
    }
  };

  if (!ticket) {

    return (
      <div className="p-10">
        Loading...
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-slate-100 p-8">

      {/* TOP */}

      <div className="flex justify-between items-center mb-8">

        <div>

          <h1 className="text-4xl font-bold">
            Ticket Details
          </h1>

          <p className="text-slate-500 mt-2">
            Complete support issue information
          </p>

        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="bg-indigo-600 text-white px-5 py-3 rounded-xl"
        >
          Back Dashboard
        </button>

      </div>

      {/* CARD */}

      <div className="bg-white rounded-3xl shadow p-8">

        <div className="flex justify-between items-start">

          <div>

            <h2 className="text-3xl font-bold mb-3">
              {ticket.title}
            </h2>

            <p className="text-slate-600">
              {ticket.description}
            </p>

          </div>

          <div>

            <span
              className={`px-4 py-2 rounded-full font-bold ${
                ticket.status?.name === "RESOLVED"
                  ? "bg-green-100 text-green-700"
                  : ticket.status?.name === "IN_PROGRESS"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {ticket.status?.name}
            </span>

          </div>

        </div>

        {/* INFO */}

        <div className="grid grid-cols-2 gap-6 mt-10">

          <div className="bg-slate-50 p-5 rounded-2xl">

            <h3 className="text-slate-500 mb-2">
              Created By
            </h3>

            <p className="font-bold text-lg">
              {ticket.raisedBy?.email}
            </p>

          </div>

          <div className="bg-slate-50 p-5 rounded-2xl">

            <h3 className="text-slate-500 mb-2">
              Priority
            </h3>

            <p className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${getPriorityClasses(ticket.priority)}`}>
              {normalizePriority(ticket.priority || "HIGH")}
            </p>

          </div>

          <div className="bg-slate-50 p-5 rounded-2xl">

            <h3 className="text-slate-500 mb-2">
              Category
            </h3>

            <p className="font-bold text-lg">
              {ticket.category || "Technical"}
            </p>

          </div>

          <div className="bg-slate-50 p-5 rounded-2xl">

            <h3 className="text-slate-500 mb-2">
              Assigned Agent
            </h3>

            <p className="font-bold text-lg">
              Rahul Sharma
            </p>

          </div>

        </div>

        {/* STATUS ACTION */}

        <div className="mt-10">

          <h2 className="text-2xl font-bold mb-5">
            Update Ticket Status
          </h2>

          <div className="flex gap-4">

            <button
              onClick={() =>
                updateStatus("OPEN")
              }
              className="bg-red-500 text-white px-5 py-3 rounded-xl"
            >
              OPEN
            </button>

            <button
              onClick={() =>
                updateStatus("IN_PROGRESS")
              }
              className="bg-yellow-500 text-white px-5 py-3 rounded-xl"
            >
              IN_PROGRESS
            </button>

            <button
              onClick={() =>
                updateStatus("RESOLVED")
              }
              className="bg-green-600 text-white px-5 py-3 rounded-xl"
            >
              RESOLVED
            </button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default TicketDetails;