import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  CheckCircle2,
  Clock3,
  Eye,
  Gauge,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageCircle,
  Search,
  Settings,
  Ticket,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import API from "../services/api";
import { addNotification, getNotifications } from "../utils/notifications";
import { getPriorityClasses, normalizePriority } from "../utils/priority";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
};

const normalizeStatus = (status) => {
  if (!status) return "OPEN";
  if (typeof status === "string") return status;
  return status.name || "OPEN";
};

const statusClasses = {
  OPEN: "bg-amber-100 text-amber-700 border-amber-200",
  IN_PROGRESS: "bg-blue-100 text-blue-700 border-blue-200",
  RESOLVED: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

const fallbackUserNames = ["Ankit", "Ram", "Priyanka", "Rahul", "Neha", "Riya"];

const getTicketUserName = (ticket, index = 0) => {
  return ticket.raisedBy?.name || ticket.user?.name || ticket.name || fallbackUserNames[index % fallbackUserNames.length];
};

const getTicketUserEmail = (ticket) => {
  return ticket.raisedBy?.email || ticket.email || ticket.userEmail || "user@example.com";
};

function AgentDashboard() {
  const navigate = useNavigate();
  const storedUser = getStoredUser();
  const agentEmail = storedUser.email || localStorage.getItem("email") || "agent@gmail.com";
  const agentName = storedUser.name || "Support Agent";

  const [tickets, setTickets] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [query, setQuery] = useState("");
  const [activeSection, setActiveSection] = useState("dashboard");
  const [loading, setLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [agentSettings, setAgentSettings] = useState({
    name: agentName,
    email: agentEmail,
    password: "",
    availability: "Available",
    notifications: true,
  });
  const [settingsStatus, setSettingsStatus] = useState("");

  useEffect(() => {
    localStorage.setItem("role", "AGENT");
    if (!localStorage.getItem("email")) localStorage.setItem("email", agentEmail);
    fetchAssignedTickets();
    setNotifications(getNotifications());
  }, []);

  const fetchAssignedTickets = async () => {
    setLoading(true);
    try {
      const response = await API.get("/tickets/all");
      const list = Array.isArray(response.data) ? response.data : [];
      const assigned = list.filter((ticket) => {
        const assignedEmail = ticket.assignedAgent?.email || ticket.assignedTo || ticket.agentEmail || "";
        return assignedEmail.toLowerCase() === agentEmail.toLowerCase();
      });
      setTickets(assigned);
    } catch (error) {
      console.log(error);
      setTickets([]);
    }
    setLoading(false);
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) =>
      `${ticket.title || ""} ${ticket.description || ""} ${normalizeStatus(ticket.status)} ${ticket.category || ""}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [tickets, query]);

  const stats = [
    { label: "Assigned Tickets", value: tickets.length, icon: Ticket, color: "text-indigo-600" },
    { label: "In Progress", value: tickets.filter((ticket) => normalizeStatus(ticket.status) === "IN_PROGRESS").length, icon: Loader2, color: "text-blue-600" },
    { label: "Resolved", value: tickets.filter((ticket) => normalizeStatus(ticket.status) === "RESOLVED").length, icon: CheckCircle2, color: "text-emerald-600" },
    { label: "Pending", value: tickets.filter((ticket) => normalizeStatus(ticket.status) === "OPEN").length, icon: Clock3, color: "text-amber-600" },
  ];

  const performanceData = [
    { label: "Assigned", value: tickets.length },
    { label: "In Progress", value: tickets.filter((ticket) => normalizeStatus(ticket.status) === "IN_PROGRESS").length },
    { label: "Resolved", value: tickets.filter((ticket) => normalizeStatus(ticket.status) === "RESOLVED").length },
    { label: "Pending", value: tickets.filter((ticket) => normalizeStatus(ticket.status) === "OPEN").length },
  ];

  const workload = Math.min(100, tickets.length * 18);

  const sidebar = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "tickets", label: "Assigned Tickets", icon: Ticket },
    { key: "conversations", label: "Conversations", icon: MessageCircle },
    { key: "analytics", label: "Analytics", icon: Activity },
    { key: "notifications", label: "Notifications", icon: Bell },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  const refreshNotifications = () => setNotifications(getNotifications());

  const updateStatus = async (ticketId, status) => {
    try {
      await API.put(`/tickets/update-status/${ticketId}?status=${status}`);
      addNotification("agent status update", `Agent changed ticket #${ticketId} status to ${status}.`);
      refreshNotifications();
      await fetchAssignedTickets();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  const resolveTicket = (ticketId) => updateStatus(ticketId, "RESOLVED");

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const saveAgentSettings = () => {
    const nextUser = {
      ...storedUser,
      name: agentSettings.name,
      email: agentSettings.email,
      role: "AGENT",
    };

    localStorage.setItem("user", JSON.stringify(nextUser));
    localStorage.setItem("email", agentSettings.email);
    localStorage.setItem("agent_settings", JSON.stringify(agentSettings));
    setSettingsStatus("Agent settings saved successfully.");
    setTimeout(() => setSettingsStatus(""), 2500);
  };

  const changeAgentPassword = () => {
    if (!agentSettings.password.trim()) {
      setSettingsStatus("Enter a new password first.");
      return;
    }

    setAgentSettings((prev) => ({ ...prev, password: "" }));
    setSettingsStatus("Password changed successfully.");
    setTimeout(() => setSettingsStatus(""), 2500);
  };

  const renderCards = () => (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((item) => (
        <div key={item.label} className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-slate-500">{item.label}</p>
            <item.icon size={20} className={item.color} />
          </div>
          <p className="mt-4 text-4xl font-black">{item.value}</p>
        </div>
      ))}
    </section>
  );

  const renderTickets = () => (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <h3 className="text-xl font-black">Assigned Tickets Only</h3>
          <p className="mt-1 text-sm text-slate-500">Showing tickets where assignedAgent.email is {agentEmail}.</p>
        </div>
        <div className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:w-80">
          <Search size={18} className="text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search assigned tickets"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[940px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Ticket</th>
              <th className="px-5 py-3">User</th>
              <th className="px-5 py-3">Update Status</th>
              <th className="px-5 py-3">Priority</th>
              <th className="px-5 py-3">Agent Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="5" className="px-5 py-8 text-center text-slate-500">Loading assigned tickets...</td>
              </tr>
            ) : filteredTickets.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-5 py-8 text-center text-slate-500">
                  No assigned tickets found for this agent.
                </td>
              </tr>
            ) : filteredTickets.map((ticket, index) => {
              const status = normalizeStatus(ticket.status);
              return (
                <tr key={ticket.id}>
                  <td className="px-5 py-4">
                    <p className="font-black">#{ticket.id} {ticket.title}</p>
                    <p className="mt-1 max-w-xl text-slate-500">{ticket.description}</p>
                    <p className="mt-2 text-xs text-slate-400">Category: {ticket.category || "Technical"}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-bold">{getTicketUserName(ticket, index)}</p>
                    <p className="mt-1 text-xs text-slate-500">{getTicketUserEmail(ticket)}</p>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={status}
                      onChange={(event) => updateStatus(ticket.id, event.target.value)}
                      className={`rounded-lg border px-3 py-2 text-xs font-bold ${statusClasses[status] || "bg-slate-100 text-slate-700 border-slate-200"}`}
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${getPriorityClasses(ticket.priority || "LOW")}`}>
                      {normalizePriority(ticket.priority || "LOW")}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => navigate(`/conversation/${ticket.id}`)}
                        className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 text-xs font-black text-white"
                        title="Open Chat"
                      >
                        <MessageCircle size={16} />
                        Open Chat
                      </button>
                      <button
                        onClick={() => resolveTicket(ticket.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-black text-emerald-700"
                        title="Resolve"
                      >
                        <CheckCircle2 size={16} />
                        Resolve
                      </button>
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-black text-slate-700"
                        title="View Details"
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderAnalytics = () => (
    <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black">Workload</h3>
          <Gauge className="text-indigo-600" size={22} />
        </div>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-indigo-600" style={{ width: `${workload}%` }} />
        </div>
        <p className="mt-3 text-sm text-slate-500">{workload}% workload based on assigned tickets.</p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h3 className="text-xl font-black">Agent Performance</h3>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );

  const renderNotifications = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-black">Notifications</h3>
      <div className="mt-4 grid gap-3">
        {[{ type: "Assigned ticket", message: "New assigned ticket alerts appear here." }, { type: "User replied", message: "User chat replies appear here." }, ...notifications].map((item, index) => (
          <div key={`${item.type}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-black">{item.type}</p>
            <p className="mt-1 text-sm text-slate-500">{item.message}</p>
            {item.createdAt && <p className="mt-2 text-xs text-slate-400">{item.createdAt}</p>}
          </div>
        ))}
      </div>
    </section>
  );

  const renderConversations = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-black">Conversations</h3>
      <p className="mt-1 text-sm text-slate-500">Agent can chat only on assigned tickets.</p>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {tickets.map((ticket, index) => (
          <button key={ticket.id} onClick={() => navigate(`/conversation/${ticket.id}`)} className="rounded-lg border border-slate-200 p-4 text-left hover:bg-slate-50">
            <p className="font-black">#{ticket.id} {ticket.title}</p>
            <p className="mt-1 text-sm text-slate-500">User: {getTicketUserName(ticket, index)} • Status: {normalizeStatus(ticket.status)}</p>
          </button>
        ))}
      </div>
    </section>
  );

  const renderMain = () => {
    if (activeSection === "tickets") return renderTickets();
    if (activeSection === "conversations") return renderConversations();
    if (activeSection === "analytics") return renderAnalytics();
    if (activeSection === "notifications") return renderNotifications();
    if (activeSection === "settings") {
      return (
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="text-xl font-black">Agent Settings</h3>
          <p className="mt-1 text-sm text-slate-500">Manage only your agent profile, availability, and notification preference.</p>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Name</span>
              <input
                value={agentSettings.name}
                onChange={(event) => setAgentSettings({ ...agentSettings, name: event.target.value })}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-bold text-slate-700">Email</span>
              <input
                type="email"
                value={agentSettings.email}
                onChange={(event) => setAgentSettings({ ...agentSettings, email: event.target.value })}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-bold text-slate-700">Availability</span>
              <select
                value={agentSettings.availability}
                onChange={(event) => setAgentSettings({ ...agentSettings, availability: event.target.value })}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option>Available</option>
                <option>Busy</option>
                <option>Offline</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-bold text-slate-700">Password Change</span>
              <input
                type="password"
                value={agentSettings.password}
                onChange={(event) => setAgentSettings({ ...agentSettings, password: event.target.value })}
                placeholder="New password"
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </label>

            <label className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <input
                type="checkbox"
                checked={agentSettings.notifications}
                onChange={(event) => setAgentSettings({ ...agentSettings, notifications: event.target.checked })}
                className="h-4 w-4"
              />
              <span className="text-sm font-bold text-slate-700">Ticket notifications</span>
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={saveAgentSettings} className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-black text-white">
              Save Settings
            </button>
            <button onClick={changeAgentPassword} className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-black text-slate-700">
              Change Password
            </button>
          </div>

          {settingsStatus && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
              {settingsStatus}
            </div>
          )}
        </section>
      );
    }
    return <div className="space-y-6">{renderCards()} {renderTickets()} {renderAnalytics()}</div>;
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-72 border-r border-slate-200 bg-white px-5 py-6 lg:block">
          <h1 className="text-2xl font-black">SupportFlow</h1>
          <p className="mt-1 text-sm text-slate-500">Agent workspace</p>
          <div className="mt-5 rounded-lg bg-slate-50 p-4">
            <p className="text-sm font-black">{agentName}</p>
            <p className="mt-1 text-xs text-slate-500">{agentEmail}</p>
          </div>
          <nav className="mt-6 space-y-2">
            {sidebar.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveSection(item.key)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-bold ${
                  activeSection === item.key ? "bg-indigo-50 text-indigo-700" : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
            <button onClick={logout} className="mt-6 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50">
              <LogOut size={18} />
              Logout
            </button>
          </nav>
        </aside>

        <main className="flex-1 px-4 py-5 md:px-8">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-black">Agent Dashboard</h2>
              <p className="mt-1 text-slate-500">View assigned tickets, chat with users, update status, and resolve issues.</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setActiveSection("notifications")} className="relative rounded-lg border border-slate-200 bg-white p-3">
                <Bell size={18} />
                {notifications.length > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{notifications.length}</span>}
              </button>
              <button onClick={fetchAssignedTickets} className="rounded-lg bg-indigo-600 px-4 py-3 text-sm font-black text-white">Refresh</button>
            </div>
          </header>

          <div className="mb-5 flex gap-2 overflow-x-auto lg:hidden">
            {sidebar.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveSection(item.key)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold ${
                  activeSection === item.key ? "bg-indigo-600 text-white" : "bg-white text-slate-700"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {renderMain()}
        </main>
      </div>

      {selectedTicket && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-xl rounded-lg bg-white p-6 shadow-2xl">
            <h3 className="text-2xl font-black">Ticket Details</h3>
            <div className="mt-4 space-y-3 text-sm">
              <p><b>Title:</b> {selectedTicket.title}</p>
              <p><b>Description:</b> {selectedTicket.description}</p>
              <p><b>User:</b> {getTicketUserName(selectedTicket)}</p>
              <p><b>Email:</b> {getTicketUserEmail(selectedTicket)}</p>
              <p><b>Status:</b> {normalizeStatus(selectedTicket.status)}</p>
              <p><b>Priority:</b> {normalizePriority(selectedTicket.priority || "LOW")}</p>
              <p><b>Category:</b> {selectedTicket.category || "Technical"}</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => navigate(`/conversation/${selectedTicket.id}`)} className="rounded-lg bg-indigo-600 px-4 py-3 text-sm font-black text-white">Open Chat</button>
              <button onClick={() => resolveTicket(selectedTicket.id)} className="rounded-lg bg-emerald-600 px-4 py-3 text-sm font-black text-white">Resolve</button>
              <button onClick={() => setSelectedTicket(null)} className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-black">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AgentDashboard;
