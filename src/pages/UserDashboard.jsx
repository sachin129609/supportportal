import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Camera,
  CheckCircle2,
  Clock3,
  Edit3,
  Moon,
  Eye,
  FileUp,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Mic,
  MicOff,
  Plus,
  Save,
  Search,
  Settings,
  Star,
  Sun,
  Ticket,
  Trash2,
  Upload,
  UserCircle,
} from "lucide-react";
import API from "../services/api";
import { addNotification, getNotifications } from "../utils/notifications";
import { getPriorityClasses, normalizePriority } from "../utils/priority";
import Feedback from "./Feedback";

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

const ticketCategories = [
  "Technical",
  "Payment",
  "Network",
  "Login",
  "Files",
  "Account",
  "Password Reset",
  "Billing",
  "Refund",
  "Software Bug",
  "Hardware Issue",
  "Access Permission",
  "Service Request",
  "Complaint",
  "Other",
];

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

const formatTime = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);

const formatDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const createDateWithCurrentTime = (dateInput, timeSource = new Date()) => {
  const [year, month, day] = dateInput.split("-").map(Number);

  if (!year || !month || !day) return timeSource;

  return new Date(
    year,
    month - 1,
    day,
    timeSource.getHours(),
    timeSource.getMinutes(),
    timeSource.getSeconds(),
    timeSource.getMilliseconds()
  );
};

const getTicketKey = (ticket) => String(ticket?.id || ticket?.title || "");

const formatCreatedAt = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return `${formatDate(date)} at ${formatTime(date)}`;
};

function UserDashboard() {
  const navigate = useNavigate();
  const storedUser = getStoredUser();
  const userEmail = storedUser.email || localStorage.getItem("email") || "";

  const [tickets, setTickets] = useState([]);
  const [currentDateTime, setCurrentDateTime] = useState(() => new Date());
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("Click the mic to speak your issue.");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");
  const [activeSection, setActiveSection] = useState("dashboard");
  const [notifications, setNotifications] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [attachments, setAttachments] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user_ticket_attachments") || "{}");
    } catch {
      return {};
    }
  });
  const [ratings, setRatings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user_ticket_ratings") || "{}");
    } catch {
      return {};
    }
  });
  const [ratingDraft, setRatingDraft] = useState({
    ticketKey: "",
    rating: 5,
    feedback: "",
  });
  const [activityLog, setActivityLog] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user_recent_activity") || "[]");
    } catch {
      return [];
    }
  });
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! How can I help you?",
    },
  ]);

  const [ticketForm, setTicketForm] = useState({
    title: "",
    description: "",
    category: "Technical",
    priority: "LOW",
    createDate: formatDateInput(new Date()),
    file: null,
  });

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "Technical",
    priority: "LOW",
  });

  const [profile, setProfile] = useState({
    name: storedUser.name || "Support User",
    email: userEmail,
    password: "",
    photo: localStorage.getItem("user_profile_photo") || "",
  });
  const [profileStatus, setProfileStatus] = useState("");
  const recognitionRef = useRef(null);
  const [userSettings, setUserSettings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user_dashboard_settings") || "{}");
    } catch {
      return {};
    }
  });
  const [settingsStatus, setSettingsStatus] = useState("");

  const settings = {
    emailAlerts: true,
    browserAlerts: true,
    ticketUpdates: true,
    resolvedAlerts: true,
    theme: "Light",
    language: "English",
    timezone: "Asia/Kolkata",
    showProfile: true,
    showActivity: true,
    saveTicketHistory: true,
    ...userSettings,
  };

  useEffect(() => {
    localStorage.setItem("role", "USER");
    fetchTickets();
    setNotifications(getNotifications());
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentDateTime(new Date());
    }, 30000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceStatus("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();

      if (transcript) {
        setTicketForm((prev) => ({
          ...prev,
          description: prev.description ? `${prev.description} ${transcript}` : transcript,
        }));
        setVoiceStatus("Voice captured. You can edit it before submitting.");
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceStatus("Voice input failed. Please try again.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  useEffect(() => {
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches;
    const nextTheme = settings.theme === "System" ? (prefersDark ? "dark" : "light") : settings.theme.toLowerCase();

    document.documentElement.style.colorScheme = nextTheme;
    document.documentElement.classList.toggle("dark", nextTheme === "dark");
    document.documentElement.style.backgroundColor = nextTheme === "dark" ? "#020617" : "#f8fafc";
  }, [settings.theme]);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setVoiceStatus("Voice input stopped.");
      return;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
      setVoiceStatus("Listening... Speak your issue clearly.");
    } catch (error) {
      setIsListening(false);
      setVoiceStatus("Microphone is already in use. Please try again.");
    }
  };

  const fetchTickets = async () => {
    setLoading(true);

    try {
      const response = await API.get("/tickets/all");
      const list = Array.isArray(response.data) ? response.data : [];
      const ownTickets = userEmail
        ? list.filter((ticket) => {
            const raisedEmail = ticket.raisedBy?.email || ticket.email || ticket.userEmail || "";
            return raisedEmail.toLowerCase() === userEmail.toLowerCase();
          })
        : list;

      setTickets(ownTickets);
    } catch (error) {
      console.log(error);
      setTickets([]);
    }

    setLoading(false);
  };

  const filteredTickets = useMemo(() => {
    const nextTickets = tickets.filter((ticket) => {
      const status = normalizeStatus(ticket.status);
      const priority = normalizePriority(ticket.priority || "LOW");
      const matchesStatus = statusFilter === "ALL" || status === statusFilter;
      const matchesPriority = priorityFilter === "ALL" || priority === priorityFilter;
      const matchesSearch = `${ticket.id || ""} ${ticket.title || ""} ${ticket.description || ""} ${status} ${ticket.category || ""} ${priority}`
        .toLowerCase()
        .includes(query.toLowerCase());

      return matchesStatus && matchesPriority && matchesSearch;
    });

    return [...nextTickets].sort((a, b) => {
      const createdA = new Date(a.createdAt || a.createdDate || 0).getTime();
      const createdB = new Date(b.createdAt || b.createdDate || 0).getTime();

      if (sortBy === "priority") {
        const order = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
        return order[normalizePriority(a.priority || "LOW")] - order[normalizePriority(b.priority || "LOW")];
      }

      if (sortBy === "oldest") return createdA - createdB;
      return createdB - createdA;
    });
  }, [tickets, query, statusFilter, priorityFilter, sortBy]);

  const addActivity = (type, message) => {
    if (!settings.saveTicketHistory) return;

    const nextActivity = [
      {
        type,
        message,
        createdAt: new Date().toLocaleString(),
      },
      ...activityLog,
    ].slice(0, 8);

    setActivityLog(nextActivity);
    localStorage.setItem("user_recent_activity", JSON.stringify(nextActivity));
  };

  const stats = [
    { label: "My Tickets", value: tickets.length, icon: Ticket, color: "text-indigo-600" },
    { label: "Pending", value: tickets.filter((ticket) => normalizeStatus(ticket.status) === "OPEN").length, icon: Clock3, color: "text-amber-600" },
    { label: "Resolved", value: tickets.filter((ticket) => normalizeStatus(ticket.status) === "RESOLVED").length, icon: CheckCircle2, color: "text-emerald-600" },
    { label: "In Progress", value: tickets.filter((ticket) => normalizeStatus(ticket.status) === "IN_PROGRESS").length, icon: Loader2, color: "text-blue-600" },
  ];

  const isDarkMode = settings.theme === "Dark" || (settings.theme === "System" && window.matchMedia?.("(prefers-color-scheme: dark)")?.matches);

  const sidebar = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "tickets", label: "My Tickets", icon: Ticket },
    { key: "create", label: "Create Ticket", icon: Plus },
    { key: "conversations", label: "Conversations", icon: MessageCircle },
    { key: "notifications", label: "Notifications", icon: Bell },
    { key: "feedback", label: "Feedback", icon: Star },
    { key: "profile", label: "Profile", icon: UserCircle },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  const createTicket = async (event) => {
    event.preventDefault();

    if (!userEmail) {
      alert("User email missing. Please login again.");
      return;
    }

    if (!ticketForm.title.trim() || !ticketForm.description.trim()) {
      alert("Please enter title and description.");
      return;
    }

    setCreating(true);

    try {
      const now = new Date();
      const createdAt = createDateWithCurrentTime(ticketForm.createDate, now);
      const token = localStorage.getItem("token");
      const response = await API.post(`/tickets/create?email=${encodeURIComponent(userEmail)}`, {
        title: ticketForm.title.trim(),
        description: ticketForm.description.trim(),
        category: ticketForm.category,
        priority: ticketForm.priority,
        createdAt: createdAt.toISOString(),
        createdDate: formatDate(createdAt),
        createdTime: formatTime(createdAt),
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const createdTicket = response.data || {};
      if (ticketForm.file) {
        const storageKey = createdTicket.id || ticketForm.title.trim();
        const nextAttachments = {
          ...attachments,
          [storageKey]: ticketForm.file.name,
        };
        setAttachments(nextAttachments);
        localStorage.setItem("user_ticket_attachments", JSON.stringify(nextAttachments));
      }

      addNotification("Ticket created", `Your ticket "${ticketForm.title}" was created.`);
      addActivity("Ticket created", `Created "${ticketForm.title.trim()}" in ${ticketForm.category}.`);
      setNotifications(getNotifications());
      setTicketForm({
        title: "",
        description: "",
        category: "Technical",
        priority: "LOW",
        createDate: formatDateInput(new Date()),
        file: null,
      });
      setActiveSection("tickets");
      await fetchTickets();
      alert("Ticket Created Successfully");
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to create ticket");
    }

    setCreating(false);
  };

  const startEdit = (ticket) => {
    setEditingId(ticket.id);
    setEditForm({
      title: ticket.title || "",
      description: ticket.description || "",
      category: ticket.category || "Technical",
      priority: normalizePriority(ticket.priority || "LOW"),
    });
  };

  const saveEdit = async (ticketId) => {
    try {
      await API.put(`/tickets/update/${ticketId}`, editForm);
      addNotification("Ticket updated", `Ticket #${ticketId} was updated.`);
      addActivity("Ticket updated", `Updated ticket #${ticketId}.`);
      setNotifications(getNotifications());
      setEditingId(null);
      await fetchTickets();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to update ticket");
    }
  };

  const deleteTicket = async (ticketId) => {
    const confirmed = window.confirm("Delete this ticket?");
    if (!confirmed) return;

    try {
      await API.delete(`/tickets/delete/${ticketId}`);
      addNotification("Ticket deleted", `Ticket #${ticketId} was deleted.`);
      addActivity("Ticket deleted", `Deleted ticket #${ticketId}.`);
      setNotifications(getNotifications());
      await fetchTickets();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Failed to delete ticket");
    }
  };

  const handleProfilePhoto = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const photo = reader.result;
      setProfile((prev) => ({ ...prev, photo }));
      localStorage.setItem("user_profile_photo", photo);
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    const nextUser = {
      ...storedUser,
      name: profile.name,
      email: profile.email,
      role: "USER",
    };

    localStorage.setItem("user", JSON.stringify(nextUser));
    localStorage.setItem("email", profile.email);
    setProfileStatus("Profile saved successfully.");
    setTimeout(() => setProfileStatus(""), 2500);
  };

  const changePassword = () => {
    if (!profile.password.trim()) {
      setProfileStatus("Enter a new password first.");
      return;
    }

    setProfile((prev) => ({ ...prev, password: "" }));
    setProfileStatus("Password changed successfully.");
    setTimeout(() => setProfileStatus(""), 2500);
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const updateSetting = (key, value) => {
    const nextSettings = {
      ...settings,
      [key]: value,
    };

    setUserSettings(nextSettings);
    localStorage.setItem("user_dashboard_settings", JSON.stringify(nextSettings));
    setSettingsStatus("Settings updated.");
    setTimeout(() => setSettingsStatus(""), 2200);
  };

  const clearUserDashboardData = () => {
    const confirmed = window.confirm("Clear saved user dashboard data?");
    if (!confirmed) return;

    localStorage.removeItem("user_ticket_attachments");
    localStorage.removeItem("user_ticket_ratings");
    localStorage.removeItem("user_recent_activity");
    setAttachments({});
    setRatings({});
    setActivityLog([]);
    setSettingsStatus("Saved dashboard data cleared.");
    setTimeout(() => setSettingsStatus(""), 2200);
  };

  const openTicketDetails = (ticket) => {
    const ticketKey = getTicketKey(ticket);
    const savedRating = ratings[ticketKey];

    setRatingDraft({
      ticketKey,
      rating: savedRating?.rating || 5,
      feedback: savedRating?.feedback || "",
    });
    setSelectedTicket(ticket);
  };

  const openRating = (ticket) => {
    openTicketDetails(ticket);
  };

  const saveRating = () => {
    if (!ratingDraft.ticketKey) return;

    const nextRatings = {
      ...ratings,
      [ratingDraft.ticketKey]: {
        rating: Number(ratingDraft.rating),
        feedback: ratingDraft.feedback.trim(),
        createdAt: new Date().toLocaleString(),
      },
    };

    setRatings(nextRatings);
    localStorage.setItem("user_ticket_ratings", JSON.stringify(nextRatings));
    addActivity("Feedback saved", `Rated ticket #${ratingDraft.ticketKey} ${ratingDraft.rating}/5.`);
    alert("Feedback saved successfully");
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = {
      sender: "user",
      text: message,
    };

    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await fetch(
        `http://localhost:8082/api/v1/chatbot/ask?message=${encodeURIComponent(message)}`
      );

      const data = await response.json();

      const botMessage = {
        sender: "bot",
        text: data.reply,
        createTicket: data.createTicket,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Server error.",
        },
      ]);
    }

    setMessage("");
  };

  const renderCreateTicket = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black">Create Ticket</h3>
          <p className="mt-1 text-sm text-slate-500">Raise a new issue with category, priority, and attachment.</p>
        </div>
        <FileUp className="text-indigo-600" />
      </div>

      <form onSubmit={createTicket} className="mt-6 grid gap-5 lg:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold text-slate-700">Title</span>
          <input
            value={ticketForm.title}
            onChange={(event) => setTicketForm({ ...ticketForm, title: event.target.value })}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            placeholder="Short issue title"
          />
        </label>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">Category</span>
          <select
            value={ticketForm.category}
            onChange={(event) => setTicketForm({ ...ticketForm, category: event.target.value })}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            {ticketCategories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>

        <label className="block lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-bold text-slate-700">Description</span>
            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-black transition ${
                isListening
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
              }`}
            >
              {isListening ? <MicOff size={14} /> : <Mic size={14} />}
              {isListening ? "Stop Mic" : "Voice to Text"}
            </button>
          </div>
          <textarea
            value={ticketForm.description}
            onChange={(event) => setTicketForm({ ...ticketForm, description: event.target.value })}
            rows="5"
            className="mt-2 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            placeholder="Explain your issue clearly"
          />
          <p className="mt-2 text-xs text-slate-500">{voiceStatus}</p>
        </label>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">Priority</span>
          <select
            value={ticketForm.priority}
            onChange={(event) => setTicketForm({ ...ticketForm, priority: event.target.value })}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
          >
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Create Date</span>
            <input
              type="date"
              value={ticketForm.createDate}
              onChange={(event) => setTicketForm({ ...ticketForm, createDate: event.target.value })}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:border-indigo-500"
            />
          </label>

          <label className="block">
            <span className="text-sm font-bold text-slate-700">Create Time</span>
            <input
              value={formatTime(currentDateTime)}
              readOnly
              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-bold text-slate-700 outline-none"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-bold text-slate-700">File Upload</span>
          <div className="mt-2 flex items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3">
            <Upload size={18} className="text-slate-400" />
            <input
              type="file"
              onChange={(event) => setTicketForm({ ...ticketForm, file: event.target.files?.[0] || null })}
              className="w-full text-sm"
            />
          </div>
        </label>

        <div className="lg:col-span-2">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-black text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {creating ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
            {creating ? "Creating..." : "Create Ticket"}
          </button>
        </div>
      </form>
    </section>
  );

  const renderTickets = () => (
    <section className="rounded-[28px] border border-slate-200/80 bg-white/90 shadow-[0_20px_45px_-25px_rgba(15,23,42,0.35)] backdrop-blur-xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <h3 className="text-xl font-black">My Tickets</h3>
          <p className="mt-1 text-sm text-slate-500">Only tickets created by {userEmail || "this user"} are shown.</p>
        </div>
        <div className="flex w-full items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 shadow-sm sm:w-80">
          <Search size={18} className="text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tickets, category, status"
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold outline-none shadow-sm sm:w-44"
        >
          <option value="ALL">All Status</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold outline-none shadow-sm sm:w-44"
        >
          <option value="ALL">All Priority</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>
        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold outline-none shadow-sm sm:w-44"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="priority">Priority</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3">Ticket</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Priority</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Created</th>
              <th className="px-5 py-3">Attachment</th>
              <th className="px-5 py-3">Buttons</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan="7" className="px-5 py-8 text-center text-slate-500">
                  Loading tickets...
                </td>
              </tr>
            ) : filteredTickets.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-5 py-8 text-center text-slate-500">
                  No tickets found.
                </td>
              </tr>
            ) : (
              filteredTickets.map((ticket) => {
                const status = normalizeStatus(ticket.status);
                const attachment = attachments[ticket.id] || attachments[ticket.title];
                const rating = ratings[getTicketKey(ticket)];

                return (
                  <tr key={ticket.id} className="transition hover:bg-slate-50/80">
                    <td className="px-5 py-4">
                      {editingId === ticket.id ? (
                        <div className="space-y-2">
                          <input
                            value={editForm.title}
                            onChange={(event) => setEditForm({ ...editForm, title: event.target.value })}
                            className="w-full rounded-lg border border-slate-200 px-3 py-2"
                          />
                          <textarea
                            value={editForm.description}
                            onChange={(event) => setEditForm({ ...editForm, description: event.target.value })}
                            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2"
                            rows="2"
                          />
                        </div>
                      ) : (
                        <div>
                          <p className="font-black">#{ticket.id} {ticket.title}</p>
                          <p className="mt-1 max-w-lg text-slate-500">{ticket.description}</p>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${statusClasses[status] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
                        {status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {editingId === ticket.id ? (
                        <select
                          value={editForm.priority}
                          onChange={(event) => setEditForm({ ...editForm, priority: event.target.value })}
                          className="rounded-lg border border-slate-200 px-3 py-2"
                        >
                          <option value="LOW">LOW</option>
                          <option value="MEDIUM">MEDIUM</option>
                          <option value="HIGH">HIGH</option>
                          <option value="CRITICAL">CRITICAL</option>
                        </select>
                      ) : (
                        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${getPriorityClasses(ticket.priority || "LOW")}`}>
                          {normalizePriority(ticket.priority || "LOW")}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      {editingId === ticket.id ? (
                        <select
                          value={editForm.category}
                          onChange={(event) => setEditForm({ ...editForm, category: event.target.value })}
                          className="rounded-lg border border-slate-200 px-3 py-2"
                        >
                          {ticketCategories.map((category) => (
                            <option key={category}>{category}</option>
                          ))}
                        </select>
                      ) : (
                        ticket.category || "Technical"
                      )}
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {formatCreatedAt(ticket.createdAt || ticket.createdDate)}
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {attachment || "No file"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        {editingId === ticket.id ? (
                          <>
                            <button onClick={() => saveEdit(ticket.id)} className="rounded-lg border border-emerald-200 p-2 text-emerald-700" title="Save">
                              <Save size={16} />
                            </button>
                            <button onClick={() => setEditingId(null)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold">
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => openTicketDetails(ticket)} className="rounded-lg border border-slate-200 p-2" title="Details">
                              <Eye size={16} />
                            </button>
                            <button onClick={() => navigate(`/conversation/${ticket.id}`)} className="rounded-lg border border-slate-200 p-2" title="Chat">
                              <MessageCircle size={16} />
                            </button>
                            <button onClick={() => startEdit(ticket)} className="rounded-lg border border-slate-200 p-2" title="Edit">
                              <Edit3 size={16} />
                            </button>
                            <button onClick={() => deleteTicket(ticket.id)} className="rounded-lg border border-red-200 p-2 text-red-600" title="Delete">
                              <Trash2 size={16} />
                            </button>
                            {status === "RESOLVED" && (
                              <button onClick={() => openRating(ticket)} className="rounded-lg border border-amber-200 p-2 text-amber-600" title={rating ? "Edit Feedback" : "Rate Ticket"}>
                                <Star size={16} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  const exportSummary = () => {
    const open = tickets.filter((ticket) => normalizeStatus(ticket.status) === "OPEN").length;
    const inProgress = tickets.filter((ticket) => normalizeStatus(ticket.status) === "IN_PROGRESS").length;
    const resolved = tickets.filter((ticket) => normalizeStatus(ticket.status) === "RESOLVED").length;
    const urgent = tickets.filter((ticket) => normalizePriority(ticket.priority || "LOW") === "CRITICAL" || normalizePriority(ticket.priority || "LOW") === "HIGH").length;

    const summary = {
      exportedAt: new Date().toISOString(),
      totalTickets: tickets.length,
      open,
      inProgress,
      resolved,
      urgent,
      tickets: filteredTickets.map((ticket) => ({
        id: ticket.id,
        title: ticket.title,
        status: normalizeStatus(ticket.status),
        priority: normalizePriority(ticket.priority || "LOW"),
        category: ticket.category || "Technical",
      })),
    };

    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "user-ticket-summary.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const renderQuickActions = () => (
    <section className="rounded-[28px] border border-slate-200/80 bg-white/90 p-6 shadow-[0_20px_45px_-25px_rgba(15,23,42,0.35)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-black">Quick Actions</h3>
          <p className="mt-1 text-sm text-slate-500">Jump to the most important tasks in one click.</p>
        </div>
        <Plus className="text-indigo-600" />
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <button onClick={() => setActiveSection("create")} className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-100">
          <p className="text-sm font-black text-indigo-700">Create New Ticket</p>
          <p className="mt-1 text-xs text-slate-500">Raise a fresh issue with category, priority, and attachment.</p>
        </button>
        <button onClick={() => { setStatusFilter("RESOLVED"); setActiveSection("tickets"); }} className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-left transition hover:border-emerald-200 hover:bg-emerald-100">
          <p className="text-sm font-black text-emerald-700">View Resolved Tickets</p>
          <p className="mt-1 text-xs text-slate-500">Review completed cases and feedback quickly.</p>
        </button>
        <button onClick={() => { const firstTicket = tickets[0]; if (firstTicket) navigate(`/conversation/${firstTicket.id}`); else setActiveSection("create"); }} className="rounded-2xl border border-sky-100 bg-sky-50 p-4 text-left transition hover:border-sky-200 hover:bg-sky-100">
          <p className="text-sm font-black text-sky-700">Open Latest Conversation</p>
          <p className="mt-1 text-xs text-slate-500">Continue the latest ticket discussion with the support team.</p>
        </button>
        <button onClick={exportSummary} className="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-left transition hover:border-amber-200 hover:bg-amber-100">
          <p className="text-sm font-black text-amber-700">Export Ticket Summary</p>
          <p className="mt-1 text-xs text-slate-500">Download a JSON summary of your current support overview.</p>
        </button>
      </div>
    </section>
  );

  const renderNotifications = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-black">Notifications</h3>
      <div className="mt-4 grid gap-3">
        {[
          { type: "Ticket resolved", message: "Your resolved tickets will appear here." },
          { type: "Agent replied", message: "New agent replies are tracked in conversations." },
          { type: "New message", message: "Conversation messages create alerts." },
          ...notifications,
        ].map((item, index) => (
          <div key={`${item.type}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-black text-slate-800">{item.type}</p>
            <p className="mt-1 text-sm text-slate-500">{item.message}</p>
            {item.createdAt && <p className="mt-2 text-xs text-slate-400">{item.createdAt}</p>}
          </div>
        ))}
      </div>
    </section>
  );

  const renderRecentActivity = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-black">Recent Activity</h3>
      <div className="mt-4 grid gap-3">
        {activityLog.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
            Recent ticket actions will appear here.
          </div>
        ) : (
          activityLog.map((item, index) => (
            <div key={`${item.type}-${index}`} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-black text-slate-800">{item.type}</p>
              <p className="mt-1 text-sm text-slate-500">{item.message}</p>
              <p className="mt-2 text-xs text-slate-400">{item.createdAt}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );

  const renderProfile = () => (
    <section className="rounded-lg border border-slate-200 bg-white p-5">
      <h3 className="text-xl font-black">Profile Page</h3>
      <p className="mt-1 text-sm text-slate-500">Manage your details, password, and profile photo.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-center">
          <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-white">
            {profile.photo ? (
              <img src={profile.photo} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <UserCircle size={82} className="text-slate-300" />
            )}
          </div>
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white">
            <Camera size={16} />
            Photo
            <input type="file" accept="image/*" hidden onChange={(event) => handleProfilePhoto(event.target.files?.[0])} />
          </label>
        </div>

        <div className="grid gap-5">
          <label className="block">
            <span className="text-sm font-bold text-slate-700">Name</span>
            <input
              value={profile.name}
              onChange={(event) => setProfile({ ...profile, name: event.target.value })}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </label>

          <label className="block">
            <span className="text-sm font-bold text-slate-700">Email</span>
            <input
              type="email"
              value={profile.email}
              onChange={(event) => setProfile({ ...profile, email: event.target.value })}
              className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />
          </label>

          <label className="block">
            <span className="text-sm font-bold text-slate-700">Password Change</span>
            <div className="mt-2 flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
              <Lock size={18} className="text-slate-400" />
              <input
                type="password"
                value={profile.password}
                onChange={(event) => setProfile({ ...profile, password: event.target.value })}
                placeholder="New password"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </label>

          <div className="flex flex-wrap gap-3">
            <button onClick={saveProfile} className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-black text-white hover:bg-indigo-500">
              Save Profile
            </button>
            <button onClick={changePassword} className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-black text-slate-700">
              Change Password
            </button>
          </div>

          {profileStatus && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
              {profileStatus}
            </div>
          )}
        </div>
      </div>
    </section>
  );

  const renderToggle = (key, label, description) => (
    <button
      key={key}
      onClick={() => updateSetting(key, !settings[key])}
      className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-left"
    >
      <span>
        <span className="block text-sm font-black text-slate-800">{label}</span>
        <span className="mt-1 block text-xs text-slate-500">{description}</span>
      </span>
      <span className={`rounded-full px-3 py-1 text-xs font-black ${settings[key] ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
        {settings[key] ? "On" : "Off"}
      </span>
    </button>
  );

  const renderSettings = () => (
    <section className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black">Settings</h3>
            <p className="mt-1 text-sm text-slate-500">Manage dashboard preferences and saved user data.</p>
          </div>
          <Settings className="text-indigo-600" />
        </div>
        {settingsStatus && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700">
            {settingsStatus}
          </div>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Bell size={20} className="text-indigo-600" />
            <h4 className="text-lg font-black">Notifications</h4>
          </div>
          <div className="mt-4 space-y-3">
            {renderToggle("emailAlerts", "Email alerts", "Receive ticket updates on email.")}
            {renderToggle("browserAlerts", "Browser alerts", "Show dashboard notification reminders.")}
            {renderToggle("ticketUpdates", "Ticket updates", "Notify when status or priority changes.")}
            {renderToggle("resolvedAlerts", "Resolved alerts", "Notify when a ticket is resolved.")}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Settings size={20} className="text-indigo-600" />
            <h4 className="text-lg font-black">Preferences</h4>
          </div>
          <div className="mt-4 grid gap-4">
            <label className="block">
              <span className="text-sm font-bold text-slate-700">Theme</span>
              <select
                value={settings.theme}
                onChange={(event) => updateSetting("theme", event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option>Light</option>
                <option>Dark</option>
                <option>System</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-bold text-slate-700">Language</span>
              <select
                value={settings.language}
                onChange={(event) => updateSetting("language", event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option>English</option>
                <option>Hindi</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-bold text-slate-700">Timezone</span>
              <select
                value={settings.timezone}
                onChange={(event) => updateSetting("timezone", event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option>Asia/Kolkata</option>
                <option>UTC</option>
                <option>America/New_York</option>
                <option>Europe/London</option>
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Lock size={20} className="text-indigo-600" />
            <h4 className="text-lg font-black">Privacy</h4>
          </div>
          <div className="mt-4 space-y-3">
            {renderToggle("showProfile", "Show profile details", "Allow profile details inside dashboard views.")}
            {renderToggle("showActivity", "Show recent activity", "Display recent ticket actions on dashboard.")}
            {renderToggle("saveTicketHistory", "Save ticket history", "Keep local rating and activity history.")}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Trash2 size={20} className="text-red-600" />
            <h4 className="text-lg font-black">Data Controls</h4>
          </div>
          <p className="mt-2 text-sm text-slate-500">Clear locally saved attachments, feedback ratings, and recent activity from this browser.</p>
          <button
            onClick={clearUserDashboardData}
            className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-black text-red-600"
          >
            Clear Saved Dashboard Data
          </button>
        </section>
      </div>
    </section>
  );

  const renderMain = () => {
    if (activeSection === "create") return renderCreateTicket();
    if (activeSection === "tickets") return renderTickets();
    if (activeSection === "notifications") return renderNotifications();
    if (activeSection === "feedback") return <Feedback />;
    if (activeSection === "profile") return renderProfile();
    if (activeSection === "settings") return renderSettings();
    if (activeSection === "conversations") {
      return (
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h3 className="text-xl font-black">Conversations</h3>
          <p className="mt-1 text-sm text-slate-500">Open any ticket chat from My Tickets. The chat page supports send message, emoji, file upload, edit, delete, copy, and timestamp.</p>
          <button
            onClick={() => {
              const firstTicket = tickets[0];
              if (firstTicket) navigate(`/conversation/${firstTicket.id}`);
              else setActiveSection("create");
            }}
            className="mt-5 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-black text-white"
          >
            Open Latest Conversation
          </button>
        </section>
      );
    }

    return (
      <div className="space-y-6">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((item, index) => (
            <article
              key={item.label}
              className={`rounded-[26px] border border-slate-200/80 bg-white/90 p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-18px_rgba(79,70,229,0.35)] ${index % 2 === 0 ? "bg-[linear-gradient(145deg,#ffffff,#eef4ff)]" : "bg-[linear-gradient(145deg,#ffffff,#f5f3ff)]"}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold uppercase tracking-[0.25em] text-slate-500">{item.label}</p>
                <div className="rounded-2xl bg-slate-100 p-2.5">
                  <item.icon size={18} className={item.color} />
                </div>
              </div>
              <p className="mt-4 text-4xl font-black text-slate-900">{item.value}</p>
              <p className="mt-1 text-xs text-slate-500">Live summary from your support activity.</p>
            </article>
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          {renderQuickActions()}
          {settings.showActivity ? renderRecentActivity() : renderNotifications()}
        </div>
        <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          {renderCreateTicket()}
          {settings.showActivity ? renderNotifications() : renderRecentActivity()}
        </div>
        {renderTickets()}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#eef2ff_0%,#f8fbff_35%,#f5f7fb_100%)] text-slate-950">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-72 border-r border-slate-200/80 bg-white/90 px-5 py-6 shadow-[8px_0_30px_-20px_rgba(15,23,42,0.25)] backdrop-blur-xl lg:block">
          <div className="rounded-3xl bg-[linear-gradient(145deg,#111827,#312e81,#4f46e5)] p-4 text-white shadow-xl">
            <p className="text-xs uppercase tracking-[0.35em] text-indigo-100">SupportFlow</p>
            <h1 className="mt-2 text-2xl font-black">User Hub</h1>
            <p className="mt-1 text-sm text-indigo-100/90">Track issues, chat with agents, and monitor progress.</p>
          </div>

          <nav className="mt-8 space-y-2">
            {sidebar.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveSection(item.key)}
                className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left text-sm font-bold transition-all duration-200 ${
                  activeSection === item.key
                    ? "border-indigo-200 bg-indigo-50 text-indigo-700 shadow-sm"
                    : "border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
            <button
              onClick={logout}
              className="mt-6 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-bold text-red-600 hover:bg-red-50"
            >
              <LogOut size={18} />
              Logout
            </button>
          </nav>
        </aside>

        <main className="flex-1 px-4 py-5 md:px-8">
          <header className="mb-6 rounded-[28px] border border-slate-200/80 bg-white/80 p-6 shadow-[0_18px_40px_-24px_rgba(79,70,229,0.35)] backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-500">Customer portal</p>
                <h2 className="mt-2 text-3xl font-black text-slate-900">User Dashboard</h2>
                <p className="mt-1 text-slate-500">Create tickets, track status, chat with agents, and manage your profile in one place.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => updateSetting("theme", isDarkMode ? "Light" : "Dark")}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50"
                >
                  {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
                  {isDarkMode ? "Light Mode" : "Dark Mode"}
                </button>
                <button onClick={() => setActiveSection("create")} className="inline-flex items-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#4f46e5,#7c3aed)] px-4 py-3 text-sm font-black text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-indigo-300">
                  <Plus size={18} />
                  Create Ticket
                </button>
                <button onClick={fetchTickets} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50">
                  Refresh
                </button>
              </div>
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

      <button
        type="button"
        onClick={() => setIsChatOpen((prev) => !prev)}
        className="chatbot-button flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-3 text-white shadow-xl shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-500"
        aria-label="Open support assistant"
        title="Open support assistant"
      >
        <span className="text-xl">💬</span>
        <span className="text-xs font-black uppercase tracking-[0.25em]">Assistant</span>
      </button>

      {isChatOpen && (
        <div className="chatbot-container rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-300/60">
          <div className="chatbot-header flex items-center justify-between rounded-t-3xl border-b border-slate-100 bg-indigo-600 px-4 py-3 text-white">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-indigo-100">Support Assistant</p>
              <h3 className="text-base font-black">AI Help</h3>
            </div>
            <button
              type="button"
              onClick={() => setIsChatOpen(false)}
              className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white hover:bg-white/20"
            >
              Close
            </button>
          </div>

          <div className="chatbot-body max-h-[340px] space-y-3 overflow-y-auto bg-slate-50 p-4">
            {messages.map((msg, index) => (
              <div
                key={`${msg.sender}-${index}`}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                  msg.sender === "user"
                    ? "ml-auto bg-indigo-600 text-white"
                    : "bg-white text-slate-700 border border-slate-200"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
                {msg.createTicket && (
                  <button
                    type="button"
                    onClick={() => navigate("/create-ticket")}
                    className="mt-2 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-black text-white hover:bg-emerald-400"
                  >
                    Create Ticket
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="chatbot-footer flex gap-2 border-t border-slate-100 bg-white p-3">
            <input
              type="text"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") sendMessage();
              }}
              placeholder="Type message..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-indigo-400"
            />
            <button
              type="button"
              onClick={sendMessage}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-black text-white hover:bg-indigo-500"
            >
              Send
            </button>
          </div>
        </div>
      )}

      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-black">Ticket Details</h3>
                <p className="mt-1 text-sm text-slate-500">#{selectedTicket.id || "New"} {selectedTicket.title}</p>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-black">
                Close
              </button>
            </div>

            <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-400">Status</p>
                <p className="mt-1 font-black">{normalizeStatus(selectedTicket.status)}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-400">Priority</p>
                <p className="mt-1 font-black">{normalizePriority(selectedTicket.priority || "LOW")}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-400">Category</p>
                <p className="mt-1 font-black">{selectedTicket.category || "Technical"}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-400">Created</p>
                <p className="mt-1 font-black">{formatCreatedAt(selectedTicket.createdAt || selectedTicket.createdDate)}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4 sm:col-span-2">
                <p className="text-xs font-bold uppercase text-slate-400">Description</p>
                <p className="mt-1 text-slate-700">{selectedTicket.description || "No description"}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4 sm:col-span-2">
                <p className="text-xs font-bold uppercase text-slate-400">Attachment</p>
                <p className="mt-1 text-slate-700">{attachments[selectedTicket.id] || attachments[selectedTicket.title] || "No file"}</p>
              </div>
            </div>

            {normalizeStatus(selectedTicket.status) === "RESOLVED" && (
              <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-black text-slate-800">Rate this ticket</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      onClick={() => setRatingDraft({ ...ratingDraft, ticketKey: getTicketKey(selectedTicket), rating: value })}
                      className={`h-9 w-9 rounded-lg border text-sm font-black ${
                        Number(ratingDraft.rating) === value ? "border-amber-500 bg-amber-500 text-white" : "border-amber-200 bg-white text-amber-700"
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
                <textarea
                  value={ratingDraft.feedback}
                  onChange={(event) => setRatingDraft({ ...ratingDraft, ticketKey: getTicketKey(selectedTicket), feedback: event.target.value })}
                  rows="3"
                  className="mt-3 w-full resize-none rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm outline-none"
                  placeholder="Feedback"
                />
                <button onClick={saveRating} className="mt-3 rounded-lg bg-amber-500 px-4 py-2 text-sm font-black text-white">
                  Save Feedback
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;
