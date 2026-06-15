import { useEffect, useState } from "react";
import API from "../services/api";

import {
  Trash2,
  User,
  Clock,
  BadgeAlert
} from "lucide-react";

import TicketModal from "./TicketModal";
import { addNotification } from "../utils/notifications";
import { getPriorityClasses, normalizePriority } from "../utils/priority";

function TicketTable({ onTicketClick }) {

  const [tickets, setTickets] = useState([]);

  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    fetchTickets();
  }, []);

  // sample ticket for dev when backend is unavailable
  const sampleTicket = {
    id: 1,
    title: "Sample Payment Issue",
    description: "User reports payment failure",
    status: { name: "OPEN" },
    raisedBy: { email: "user@example.com" },
    createdAt: new Date().toISOString(),
    assignedTo: "Not Assigned"
  };

  // ======================
  // FETCH
  // ======================
  const fetchTickets = async () => {
    try {
      const response = await API.get("/tickets/all");
      setTickets(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  // ======================
  // DELETE
  // ======================
  const deleteTicket = async (id) => {
    const confirmDelete = window.confirm("Delete Ticket?");
    if (!confirmDelete) return;

    try {
      await API.delete(`/tickets/delete/${id}`);
      fetchTickets();
    } catch (error) {
      console.log(error);
    }
  };

  // ======================
  // ASSIGN (NEW FEATURE)
  // ======================
  const assignTicket = async (ticketId, agent) => {
    if (!agent) {
      alert("Please select agent");
      return;
    }

    try {
      // ❗ backend ready nahi hai abhi, so we simulate update
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? { ...t, assignedTo: agent }
            : t
        )
      );

      addNotification("agent assigned", `Ticket #${ticketId} was assigned to ${agent}.`);
      alert(`Ticket assigned to ${agent}`);

      setSelectedTicket(null);

    } catch (error) {
      console.log(error);
    }
  };

  // ======================
  // STATUS STYLE
  // ======================
  const normalizeStatus = (status) => {
    if (!status) return "OPEN";
    if (typeof status === "string") return status;
    return status.name || "OPEN";
  };

  const getStatusStyle = (status) => {
    const normalized = normalizeStatus(status);
    switch (normalized) {
      case "OPEN":
        return "bg-yellow-100 text-yellow-700";

      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-700";

      case "RESOLVED":
        return "bg-green-100 text-green-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPriorityStyle = (priority) => getPriorityClasses(priority);

  const updateTicket = (ticketId, updatedData) => {
    try {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, ...updatedData } : t
        )
      );

      if (selectedTicket?.id === ticketId) {
        setSelectedTicket((prev) => (prev ? { ...prev, ...updatedData } : prev));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleStatusChange = (ticketId, newStatus) => {
    updateTicket(ticketId, { status: { name: newStatus } });
    addNotification("status changed", `Ticket #${ticketId} status changed to ${newStatus}.`);
  };

  const handlePriorityChange = (ticketId, newPriority) => {
    updateTicket(ticketId, { priority: newPriority });
  };

  return (
    <div className="mt-8">

      <h2 className="text-3xl font-bold mb-6">
        Support Tickets
      </h2>

      <div className="grid gap-6">

        {tickets.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 shadow-md">
            <h3 className="text-xl font-bold">No tickets loaded</h3>
            <p className="text-gray-500 mt-2">Start your backend or use the sample conversation for testing.</p>
            <div className="mt-4">
              <button
                onClick={() => {
                  setSelectedTicket(sampleTicket);
                  if (onTicketClick) onTicketClick(sampleTicket);
                }}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
              >
                Open Sample Conversation
              </button>
            </div>
          </div>
        ) : tickets.map((ticket) => {
            return (
            <div
              key={ticket.id}
              className="bg-white rounded-3xl p-6 shadow-md hover:shadow-2xl transition-all cursor-pointer"
              onClick={() => {
                setSelectedTicket(ticket);
                if (onTicketClick) onTicketClick(ticket);
              }}
            >

            {/* TOP */}
            <div className="flex justify-between items-start">

              <div>
                <h2 className="text-2xl font-bold">
                  {ticket.title}
                </h2>

                <p className="text-gray-500 mt-2">
                  {ticket.description}
                </p>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTicket(ticket.id);
                }}
                className="text-red-500"
              >
                <Trash2 size={20} />
              </button>

            </div>

            {/* INFO */}
            <div className="flex flex-wrap gap-4 mt-6">

              {/* STATUS */}
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusStyle(ticket.status)}`}>
                {normalizeStatus(ticket.status)}
              </span>

              {/* USER */}
              <span className="flex items-center gap-2 text-gray-600">
                <User size={16} />
                {ticket.raisedBy?.email}
              </span>

              {/* DATE */}
              <span className="flex items-center gap-2 text-gray-600">
                <Clock size={16} />
                {ticket.createdAt?.substring(0, 10)}
              </span>

              {/* ASSIGNED */}
              <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                {ticket.assignedTo || "Not Assigned"}
              </span>

              {/* PRIORITY */}
              <span className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${getPriorityStyle(ticket.priority || "HIGH")}`}>
                <BadgeAlert size={16} />
                {normalizePriority(ticket.priority || "HIGH")}
              </span>

            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2" onClick={(e) => e.stopPropagation()}>
              <label className="block text-sm text-slate-600">
                Status
                <select
                  value={normalizeStatus(ticket.status)}
                  onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </label>

              <label className="block text-sm text-slate-600">
                Priority
                <select
                  value={normalizePriority(ticket.priority || "HIGH")}
                  onChange={(e) => handlePriorityChange(ticket.id, e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </label>
            </div>

          </div>
        );
      })}

      </div>

      {/* MODAL */}
      <TicketModal
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
        onAssign={assignTicket}
        onSave={updateTicket}
      />

    </div>
  );
}

export default TicketTable;