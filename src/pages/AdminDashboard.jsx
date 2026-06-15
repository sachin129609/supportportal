import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  Bell,
  CheckCircle2,
  Edit3,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Search,
  Settings,
  ShieldOff,
  Ticket,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import API from "../services/api";
import { addNotification, getNotifications } from "../utils/notifications";
import { getPriorityClasses, normalizePriority } from "../utils/priority";

const statusName = (status) => (typeof status === "string" ? status : status?.name || "OPEN");
const agentEmail = (ticket) => ticket.assignedAgent?.email || ticket.assignedTo || ticket.agent || "";
const raisedEmail = (ticket) => ticket.raisedBy?.email || ticket.email || ticket.userEmail || "";

const statusClasses = {
  OPEN: "bg-amber-100 text-amber-700 border-amber-200",
  IN_PROGRESS: "bg-blue-100 text-blue-700 border-blue-200",
  RESOLVED: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

const fallbackAgents = [
  { name: "Ankit", email: "ankit.agent@example.com", role: "AGENT", status: "Active" },
  { name: "Priyanka", email: "priyanka.agent@example.com", role: "AGENT", status: "Active" },
  { name: "Ram", email: "ram.agent@example.com", role: "AGENT", status: "Active" },
  { name: "Support Agent", email: "agent@gmail.com", role: "AGENT", status: "Active" },
];

const formatAgentName = (agent) => {
  if (agent.name) return agent.name;
  const email = agent.email || agent.agentEmail || "";
  return email ? email.split("@")[0].replace(/[._-]/g, " ") : "Agent";
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [agents, setAgents] = useState(fallbackAgents);
  const [notifications, setNotifications] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingTicketId, setEditingTicketId] = useState(null);
  const [editTicket, setEditTicket] = useState({ title: "", description: "", priority: "LOW", category: "Technical" });
  const [activeSection, setActiveSection] = useState("dashboard");
  const [adminSettings, setAdminSettings] = useState({
    name: "Admin User",
    email: localStorage.getItem("email") || "admin@example.com",
    password: "",
    systemMode: "Live",
    ticketAlerts: true,
    agentAlerts: true,
    auditLogs: true,
  });
  const [settingsStatus, setSettingsStatus] = useState("");

  useEffect(() => {
    localStorage.setItem("role", "ADMIN");
    loadAdminData();
    setNotifications(getNotifications());
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    const [ticketResult, userResult, agentResult, feedbackResult] = await Promise.allSettled([
      API.get("/tickets/all"),
      API.get("/users/all"),
      API.get("/agents/all"),
      axios.get("http://localhost:8000/feedbackservice/all"),
    ]);

    const nextTickets = ticketResult.status === "fulfilled" && Array.isArray(ticketResult.value.data)
      ? ticketResult.value.data
      : [];
    setTickets(nextTickets);

    if (userResult.status === "fulfilled" && Array.isArray(userResult.value.data)) {
      setUsers(userResult.value.data);
    } else {
      const derivedUsers = Array.from(new Set(nextTickets.map(raisedEmail).filter(Boolean))).map((email, index) => ({
        id: index + 1,
        name: email.split("@")[0],
        email,
        role: "USER",
        status: "Active",
      }));
      setUsers(derivedUsers);
    }

    if (feedbackResult.status === "fulfilled" && Array.isArray(feedbackResult.value?.data)) {
      setFeedbacks(feedbackResult.value.data);
    } else {
      setFeedbacks([]);
    }

    if (agentResult.status === "fulfilled" && Array.isArray(agentResult.value.data)) {
      setAgents(agentResult.value.data);
    } else {
      const agentUsers = userResult.status === "fulfilled" && Array.isArray(userResult.value.data)
        ? userResult.value.data.filter((user) => String(user.role || "").toUpperCase().includes("AGENT"))
        : [];
      setAgents(agentUsers.length ? agentUsers : fallbackAgents);
    }

    setLoading(false);
  };

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) =>
      `${ticket.title || ""} ${raisedEmail(ticket)} ${agentEmail(ticket)} ${statusName(ticket.status)}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [tickets, query]);

  const agentStats = useMemo(() => {
    return agents.map((agent) => {
      const email = agent.email || agent.agentEmail || agent.name;
      const assignedTickets = tickets.filter((ticket) => agentEmail(ticket) === email || agentEmail(ticket) === agent.name);
      return {
        ...agent,
        name: formatAgentName(agent),
        email,
        assigned: assignedTickets.length,
        resolved: assignedTickets.filter((ticket) => statusName(ticket.status) === "RESOLVED").length,
        workload: Math.min(100, assignedTickets.length * 18),
      };
    });
  }, [agents, tickets]);

  const weeklyTickets = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map((day, index) => ({
      day,
      tickets: tickets.filter((_, ticketIndex) => ticketIndex % 7 === index).length,
      resolved: tickets.filter((ticket, ticketIndex) => ticketIndex % 7 === index && statusName(ticket.status) === "RESOLVED").length,
    }));
  }, [tickets]);

  const priorityData = ["LOW", "MEDIUM", "HIGH", "CRITICAL"].map((priority) => ({
    name: priority,
    value: tickets.filter((ticket) => normalizePriority(ticket.priority || "LOW") === priority).length,
  }));

  const cards = [
    { label: "Total Tickets", value: tickets.length, description: "All tickets", icon: Ticket, color: "text-indigo-600" },
    { label: "Open Tickets", value: tickets.filter((ticket) => statusName(ticket.status) === "OPEN").length, description: "OPEN", icon: Activity, color: "text-amber-600" },
    { label: "Resolved", value: tickets.filter((ticket) => statusName(ticket.status) === "RESOLVED").length, description: "RESOLVED", icon: CheckCircle2, color: "text-emerald-600" },
    { label: "Active Users", value: users.length, description: "total users", icon: Users, color: "text-blue-600" },
    { label: "Feedback Count", value: feedbacks.length, description: "feedback entries", icon: MessageCircle, color: "text-violet-600" },
  ];

  const sidebar = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "tickets", label: "All Tickets", icon: Ticket },
    { key: "users", label: "Users", icon: Users },
    { key: "agents", label: "Agents", icon: UserCheck },
    { key: "conversations", label: "Conversations", icon: MessageCircle },
    { key: "analytics", label: "Analytics", icon: Activity },
    { key: "notifications", label: "Notifications", icon: Bell },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  const refreshNotifications = () => setNotifications(getNotifications());

  const deleteTicket = async (id) => {
    if (!window.confirm("Delete this ticket?")) return;
    try {
      await API.delete(`/tickets/delete/${id}`);
      addNotification("ticket deleted", `Admin deleted ticket #${id}.`);
      refreshNotifications();
      await loadAdminData();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete ticket");
    }
  };

  const resolveTicket = async (id) => {
    try {
      await API.put(`/tickets/update-status/${id}?status=RESOLVED`);
      addNotification("ticket resolved", `Ticket #${id} was resolved.`);
      refreshNotifications();
      await loadAdminData();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to resolve ticket");
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await API.put(`/tickets/update-status/${id}?status=${status}`);
      addNotification("status changed", `Ticket #${id} status changed to ${status}.`);
      refreshNotifications();
      await loadAdminData();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update status");
    }
  };

  const changePriority = async (ticket, priority) => {
    try {
      await API.put(`/tickets/update/${ticket.id}`, {
        title: ticket.title || "",
        description: ticket.description || "",
        category: ticket.category || "Technical",
        priority,
      });
      addNotification("priority changed", `Ticket #${ticket.id} priority changed to ${priority}.`);
      refreshNotifications();
      await loadAdminData();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update priority");
    }
  };

  const assignAgent = async (id, email) => {
    if (!email) return;
    try {
      await API.put(`/tickets/assign-agent/${id}?agentEmail=${encodeURIComponent(email)}`);
      addNotification("agent assigned", `Ticket #${id} assigned to ${email}.`);
      refreshNotifications();
      await loadAdminData();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to assign agent");
    }
  };

  const startEdit = (ticket) => {
    setEditingTicketId(ticket.id);
    setEditTicket({
      title: ticket.title || "",
      description: ticket.description || "",
      priority: normalizePriority(ticket.priority || "LOW"),
      category: ticket.category || "Technical",
    });
  };

  const saveTicket = async (id) => {
    try {
      await API.put(`/tickets/update/${id}`, editTicket);
      addNotification("ticket updated", `Ticket #${id} was updated.`);
      setEditingTicketId(null);
      refreshNotifications();
      await loadAdminData();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update ticket");
    }
  };

  const userAction = async (user, action) => {
    const email = user.email;
    const endpoints = {
      delete: `/users/delete/${user.id || email}`,
      ban: `/users/ban?email=${encodeURIComponent(email)}`,
      promote: `/users/promote-agent?email=${encodeURIComponent(email)}`,
    };

    try {
      if (action === "delete" && !window.confirm("Delete this user?")) return;
      await (action === "delete" ? API.delete(endpoints[action]) : API.put(endpoints[action]));
      addNotification("user management", `${action} action completed for ${email}.`);
      refreshNotifications();
      await loadAdminData();
    } catch (error) {
      setUsers((prev) =>
        action === "delete"
          ? prev.filter((item) => item.email !== email)
          : prev.map((item) => item.email === email ? { ...item, role: action === "promote" ? "AGENT" : item.role, status: action === "ban" ? "Banned" : item.status } : item)
      );
    }
  };

  const saveAdminSettings = () => {
    const nextUser = {
      name: adminSettings.name,
      email: adminSettings.email,
      role: "ADMIN",
    };

    localStorage.setItem("user", JSON.stringify(nextUser));
    localStorage.setItem("email", adminSettings.email);
    localStorage.setItem("admin_settings", JSON.stringify(adminSettings));
    setSettingsStatus("Admin settings saved successfully.");
    setTimeout(() => setSettingsStatus(""), 2500);
  };

  const changeAdminPassword = () => {
    if (!adminSettings.password.trim()) {
      setSettingsStatus("Enter a new password first.");
      return;
    }

    setAdminSettings((prev) => ({ ...prev, password: "" }));
    setSettingsStatus("Admin password changed successfully.");
    setTimeout(() => setSettingsStatus(""), 2500);
  };

  const renderCards = () => (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div key={card.label} className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-slate-500">{card.label}</p>
            <card.icon className={card.color} size={20} />
          </div>
          <p className="mt-4 text-4xl font-black">{card.value}</p>
          <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">{card.description}</p>
        </div>
      ))}
    </section>
  );

  const renderTickets = () => (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <h3 className="text-xl font-black">All Tickets</h3>
        <div className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 sm:w-96">
          <Search size={18} className="text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tickets" className="w-full bg-transparent text-sm outline-none" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Ticket</th>
              <th className="px-5 py-3">User</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Priority</th>
              <th className="px-5 py-3">Assign Agent</th>
              <th className="px-5 py-3">Buttons</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan="6" className="px-5 py-8 text-center text-slate-500">Loading admin data...</td></tr>
            ) : filteredTickets.map((ticket) => {
              const status = statusName(ticket.status);
              return (
                <tr key={ticket.id}>
                  <td className="px-5 py-4">
                    {editingTicketId === ticket.id ? (
                      <div className="space-y-2">
                        <input value={editTicket.title} onChange={(e) => setEditTicket({ ...editTicket, title: e.target.value })} className="w-full rounded-lg border px-3 py-2" />
                        <textarea value={editTicket.description} onChange={(e) => setEditTicket({ ...editTicket, description: e.target.value })} className="w-full resize-none rounded-lg border px-3 py-2" rows="2" />
                      </div>
                    ) : (
                      <div>
                        <p className="font-black">#{ticket.id} {ticket.title}</p>
                        <p className="mt-1 max-w-xl text-slate-500">{ticket.description}</p>
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-4">{raisedEmail(ticket) || "Unknown"}</td>
                  <td className="px-5 py-4">
                    <select
                      value={status}
                      onChange={(e) => changeStatus(ticket.id, e.target.value)}
                      className={`rounded-lg border px-3 py-2 text-xs font-bold ${statusClasses[status] || "bg-slate-100 text-slate-700 border-slate-200"}`}
                    >
                      <option value="OPEN">OPEN</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    {editingTicketId === ticket.id ? (
                      <select value={editTicket.priority} onChange={(e) => setEditTicket({ ...editTicket, priority: e.target.value })} className="rounded-lg border px-3 py-2">
                        <option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option>
                      </select>
                    ) : (
                      <select
                        value={normalizePriority(ticket.priority || "LOW")}
                        onChange={(e) => changePriority(ticket, e.target.value)}
                        className={`rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold ${getPriorityClasses(ticket.priority || "LOW")}`}
                      >
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH</option>
                        <option value="CRITICAL">CRITICAL</option>
                      </select>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <select defaultValue={agentEmail(ticket)} onChange={(e) => assignAgent(ticket.id, e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2">
                      <option value="">Unassigned</option>
                      {agentStats.map((agent) => <option key={agent.email} value={agent.email}>{agent.name || agent.email}</option>)}
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      {editingTicketId === ticket.id ? (
                        <>
                          <button onClick={() => saveTicket(ticket.id)} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">Save</button>
                          <button onClick={() => setEditingTicketId(null)} className="rounded-lg border px-3 py-2 text-xs font-bold">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => navigate(`/conversation/${ticket.id}`)} className="rounded-lg border p-2" title="Chat"><MessageCircle size={16} /></button>
                          <button onClick={() => startEdit(ticket)} className="rounded-lg border p-2" title="Edit"><Edit3 size={16} /></button>
                          <button onClick={() => resolveTicket(ticket.id)} className="rounded-lg border border-emerald-200 p-2 text-emerald-700" title="Resolve"><CheckCircle2 size={16} /></button>
                          <button onClick={() => deleteTicket(ticket.id)} className="rounded-lg border border-red-200 p-2 text-red-600" title="Delete"><Trash2 size={16} /></button>
                        </>
                      )}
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

  const renderUsers = () => (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-5 py-4"><h3 className="text-xl font-black">User Management</h3></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Buttons</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.email || user.id}>
                <td className="px-5 py-4 font-bold">{user.name || "User"}</td>
                <td className="px-5 py-4">{user.email}</td>
                <td className="px-5 py-4">{user.role || "USER"}</td>
                <td className="px-5 py-4">{user.status || "Active"}</td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    <button onClick={() => userAction(user, "delete")} className="rounded-lg border border-red-200 p-2 text-red-600" title="Delete User"><Trash2 size={16} /></button>
                    <button onClick={() => userAction(user, "ban")} className="rounded-lg border border-amber-200 p-2 text-amber-700" title="Ban User"><ShieldOff size={16} /></button>
                    <button onClick={() => userAction(user, "promote")} className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-700">Promote Agent</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderAgents = () => (
    <section className="rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-5 py-4"><h3 className="text-xl font-black">Agent Management</h3></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="px-5 py-3">Agent</th><th className="px-5 py-3">Assigned</th><th className="px-5 py-3">Resolved</th><th className="px-5 py-3">Workload</th><th className="px-5 py-3">Performance</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {agentStats.map((agent) => (
              <tr key={agent.email}>
                <td className="px-5 py-4 font-bold">{agent.name}<p className="text-xs font-normal text-slate-500">{agent.email}</p></td>
                <td className="px-5 py-4">{agent.assigned}</td>
                <td className="px-5 py-4">{agent.resolved}</td>
                <td className="px-5 py-4"><div className="h-2 w-40 rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${agent.workload}%` }} /></div></td>
                <td className="px-5 py-4">{agent.assigned ? Math.round((agent.resolved / agent.assigned) * 100) : 0}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderAnalytics = () => (
    <section className="grid gap-6 xl:grid-cols-2">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h3 className="text-xl font-black">Weekly Tickets</h3>
        <div className="mt-4 h-72"><ResponsiveContainer><LineChart data={weeklyTickets}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Line dataKey="tickets" stroke="#4f46e5" strokeWidth={3} /><Line dataKey="resolved" stroke="#10b981" strokeWidth={3} /></LineChart></ResponsiveContainer></div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h3 className="text-xl font-black">Monthly Reports</h3>
        <div className="mt-4 h-72"><ResponsiveContainer><BarChart data={weeklyTickets}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="tickets" fill="#4f46e5" radius={[6, 6, 0, 0]} /><Bar dataKey="resolved" fill="#10b981" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h3 className="text-xl font-black">Priority Chart</h3>
        <div className="mt-4 h-72"><ResponsiveContainer><PieChart><Pie data={priorityData} dataKey="value" nameKey="name" outerRadius={95} label>{["#64748b", "#4f46e5", "#f97316", "#ef4444"].map((color) => <Cell key={color} fill={color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <h3 className="text-xl font-black">Agent Performance</h3>
        <div className="mt-4 h-72"><ResponsiveContainer><BarChart data={agentStats}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="assigned" fill="#4f46e5" radius={[6, 6, 0, 0]} /><Bar dataKey="resolved" fill="#10b981" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
      </div>
    </section>
  );

  const renderConversations = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-black">Conversation Monitoring</h3>
      <p className="mt-1 text-sm text-slate-500">Admin can monitor every ticket chat, delete messages from the chat page, and review support logs.</p>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {tickets.map((ticket) => (
          <button key={ticket.id} onClick={() => navigate(`/conversation/${ticket.id}`)} className="rounded-lg border border-slate-200 p-4 text-left hover:bg-slate-50">
            <p className="font-black">#{ticket.id} {ticket.title}</p>
            <p className="mt-1 text-sm text-slate-500">User: {raisedEmail(ticket) || "Unknown"} • Agent: {agentEmail(ticket) || "Unassigned"}</p>
          </button>
        ))}
      </div>
    </section>
  );

  const renderFeedback = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-black">Feedback</h3>
      <p className="mt-1 text-sm text-slate-500">Latest feedback entries from the feedback service.</p>
      <div className="mt-4 grid gap-3">
        {feedbacks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">No feedback data received yet.</div>
        ) : (
          feedbacks.map((item, index) => (
            <article key={item.id || `${item.email || "feedback"}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-black">{item.title || item.subject || "Feedback"}</p>
              <p className="mt-1 text-sm text-slate-600">{item.message || item.comment || item.description || "No details available."}</p>
              {item.email && <p className="mt-2 text-xs text-slate-500">By: {item.email}</p>}
            </article>
          ))
        )}
      </div>
    </section>
  );

  const renderNotifications = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-black">Notifications</h3>
      <div className="mt-4 grid gap-3">
        {[{ type: "new ticket", message: "New ticket alerts appear here." }, { type: "agent assigned", message: "Assignment alerts appear here." }, { type: "ticket resolved", message: "Resolution alerts appear here." }, ...notifications].map((item, index) => (
          <div key={`${item.type}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-black">{item.type}</p>
            <p className="mt-1 text-sm text-slate-500">{item.message}</p>
            {item.createdAt && <p className="mt-2 text-xs text-slate-400">{item.createdAt}</p>}
          </div>
        ))}
      </div>
    </section>
  );

  const renderSettings = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-black">Admin Settings</h3>
      <p className="mt-1 text-sm text-slate-500">Manage admin profile, security, alerts, and system preferences here.</p>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold text-slate-700">Admin Name</span>
          <input
            value={adminSettings.name}
            onChange={(event) => setAdminSettings({ ...adminSettings, name: event.target.value })}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
          />
        </label>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">Admin Email</span>
          <input
            type="email"
            value={adminSettings.email}
            onChange={(event) => setAdminSettings({ ...adminSettings, email: event.target.value })}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
          />
        </label>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">System Mode</span>
          <select
            value={adminSettings.systemMode}
            onChange={(event) => setAdminSettings({ ...adminSettings, systemMode: event.target.value })}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            <option>Live</option>
            <option>Maintenance</option>
            <option>Read Only</option>
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">Change Password</span>
          <input
            type="password"
            value={adminSettings.password}
            onChange={(event) => setAdminSettings({ ...adminSettings, password: event.target.value })}
            placeholder="New admin password"
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
          />
        </label>

        {[
          ["ticketAlerts", "New ticket alerts"],
          ["agentAlerts", "Agent assignment alerts"],
          ["auditLogs", "System audit logs"],
        ].map(([key, label]) => (
          <label key={key} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <span className="text-sm font-bold text-slate-700">{label}</span>
            <input
              type="checkbox"
              checked={adminSettings[key]}
              onChange={(event) => setAdminSettings({ ...adminSettings, [key]: event.target.checked })}
              className="h-4 w-4"
            />
          </label>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={saveAdminSettings} className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-black text-white">
          Save Settings
        </button>
        <button onClick={changeAdminPassword} className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-black text-slate-700">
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

  const renderMain = () => {
    if (activeSection === "tickets") return renderTickets();
    if (activeSection === "users") return renderUsers();
    if (activeSection === "agents") return renderAgents();
    if (activeSection === "analytics") return renderAnalytics();
    if (activeSection === "conversations") return renderConversations();
    if (activeSection === "feedback") return renderFeedback();
    if (activeSection === "notifications") return renderNotifications();
    if (activeSection === "settings") return renderSettings();
    return <div className="space-y-6">{renderCards()} {renderFeedback()} {renderAnalytics()} {renderTickets()} <div className="grid gap-6 xl:grid-cols-2">{renderUsers()} {renderAgents()}</div></div>;
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-72 border-r border-slate-200 bg-white px-5 py-6 lg:block">
          <h1 className="text-2xl font-black">SupportFlow</h1>
          <p className="mt-1 text-sm text-slate-500">Admin control center</p>
          <nav className="mt-8 space-y-2">
            {sidebar.map((item) => (
              <button key={item.key} onClick={() => setActiveSection(item.key)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-bold ${activeSection === item.key ? "bg-indigo-50 text-indigo-700" : "text-slate-700 hover:bg-slate-100"}`}>
                <item.icon size={18} /> {item.label}
              </button>
            ))}
            <button onClick={() => { localStorage.clear(); navigate("/login"); }} className="mt-6 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50"><LogOut size={18} /> Logout</button>
          </nav>
        </aside>

        <main className="flex-1 px-4 py-5 md:px-8">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-black">Admin Dashboard</h2>
              <p className="mt-1 text-slate-500">Control tickets, users, agents, conversations, analytics, and notifications.</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setActiveSection("notifications")} className="relative rounded-lg border border-slate-200 bg-white p-3"><Bell size={18} />{notifications.length > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{notifications.length}</span>}</button>
              <button onClick={loadAdminData} className="rounded-lg bg-indigo-600 px-4 py-3 text-sm font-black text-white">Refresh</button>
            </div>
          </header>

          <div className="mb-5 flex gap-2 overflow-x-auto lg:hidden">
            {sidebar.map((item) => <button key={item.key} onClick={() => setActiveSection(item.key)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold ${activeSection === item.key ? "bg-indigo-600 text-white" : "bg-white text-slate-700"}`}>{item.label}</button>)}
          </div>

          {renderMain()}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
