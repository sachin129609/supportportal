import { useEffect, useState } from "react";
import { getPriorityClasses, normalizePriority } from "../utils/priority";

export default function TicketModal({ ticket, onClose, onAssign, onSave }) {
  const [agent, setAgent] = useState("");
  const [status, setStatus] = useState(ticket?.status?.name || "OPEN");
  const [priority, setPriority] = useState(ticket?.priority || "HIGH");

  useEffect(() => {
    setStatus(ticket?.status?.name || "OPEN");
    setPriority(ticket?.priority || "HIGH");
  }, [ticket]);

  const saveTicket = () => {
    const updated = {
      status: { name: status },
      priority,
    };

    if (onSave) {
      onSave(ticket.id, updated);
    }
  };

  if (!ticket) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      
      <div className="bg-white w-[500px] rounded-xl p-5 shadow-xl">
        
        <h2 className="text-xl font-bold mb-3">
          Ticket Details
        </h2>

        <div className="space-y-2 text-sm">
          <p><b>Description:</b> {ticket.description}</p>
          <p><b>User:</b> {ticket.raisedBy?.email}</p>
          <p><b>Status:</b> {ticket.status?.name}</p>
          <p>
            <b>Priority:</b>{" "}
            <span className={`ml-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getPriorityClasses(ticket.priority)}`}>
              {normalizePriority(ticket.priority || "HIGH")}
            </span>
          </p>
          <p><b>Created:</b> {ticket.createdAt?.substring(0,10)}</p>
        </div>

        <div className="mt-4 space-y-4">
          <label className="block text-sm font-semibold">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-2 w-full border rounded-xl bg-slate-50 px-3 py-2"
            >
              <option value="OPEN">OPEN</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="RESOLVED">RESOLVED</option>
            </select>
          </label>

          <label className="block text-sm font-semibold">
            Priority
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="mt-2 w-full border rounded-xl bg-slate-50 px-3 py-2"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="CRITICAL">CRITICAL</option>
            </select>
          </label>

          <button
            onClick={saveTicket}
            className="w-full mt-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition"
          >
            Save Status
          </button>
        </div>

        {/* ASSIGN SYSTEM */}
        <div className="mt-4">
          
          <label className="text-sm font-semibold">
            Assign To
          </label>

          <select
            className="w-full border p-2 rounded mt-1"
            onChange={(e) => setAgent(e.target.value)}
          >
            <option value="">Select Agent</option>
            <option value="Ankit">John</option>
            <option value="sachin">Sarah</option>
            <option value="Asar">Mike</option>
            <option value="priyanka">Mike</option>
            <option value="sanjeev">Mike</option>

          </select>

          <button
            onClick={() => onAssign(ticket.id, agent)}
            className="w-full mt-3 bg-blue-600 text-white py-2 rounded"
          >
            Assign Ticket
          </button>
        </div>

        <button
          onClick={onClose}
          className="mt-3 text-red-500 text-sm"
        >
          Close
        </button>

      </div>
    </div>
  );
}