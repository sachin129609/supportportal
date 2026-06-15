import React, { useEffect, useState } from "react";

import {
  LayoutDashboard,
  Ticket,
  Users,
  Bell,
  Settings,
  LogOut,
  MessageCircle,
  Trash2,
  Plus,
  Search,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import API from "../services/api";
import { getPriorityClasses, normalizePriority } from "../utils/priority";

function Dashboard() {

  const navigate = useNavigate();

  // ======================
  // STATES
  // ======================

  const [tickets, setTickets] =
    useState([]);

  const [title, setTitle] =
    useState("");

  const [description,
    setDescription] =
    useState("");

  const [priority,
    setPriority] =
    useState("LOW");

  const [category,
    setCategory] =
    useState("Technical");

  const [search,
    setSearch] =
    useState("");

  const [userRole,
    setUserRole] =
    useState("USER");

  const [userEmail,
    setUserEmail] =
    useState("");

  const [editingTicketId,
    setEditingTicketId] =
    useState(null);

  const [editTicketData,
    setEditTicketData] =
    useState({
      title: "",
      description: "",
      priority: "LOW",
      category: "Technical"
    });

  // ======================
  // FETCH TICKETS
  // ======================

  useEffect(() => {

    const user = JSON.parse(
      localStorage.getItem("user") || "{}"
    );

    const role =
      (
        user?.role ||
        localStorage.getItem("role") ||
        "USER"
      )
        .toString()
        .toUpperCase();

    const email =
      user?.email ||
      localStorage.getItem("email") ||
      "";

    setUserRole(role);

    setUserEmail(email);

    fetchTickets(role, email);

  }, []);

  const fetchTickets = async (
    role = "USER",
    email = ""
  ) => {

    try {

      const response =
        await API.get(
          "/tickets/all"
        );

      let ticketList =
        response.data;

      if (role === "AGENT") {

        ticketList =
          ticketList.filter(
            (ticket) =>
              ticket.assignedAgent?.email ===
              email
          );

      } else if (role === "USER") {

        ticketList =
          ticketList.filter(
            (ticket) =>
              ticket.raisedBy?.email ===
              email
          );
      }

      setTickets(ticketList);

    } catch (error) {

      console.log(error);
    }
  };

  // ======================
  // CREATE TICKET
  // ======================

  const createTicket = async () => {

    try {

      const email =
        userEmail ||
        localStorage.getItem(
          "email"
        );

      await API.post(
        `/tickets/create?email=${email}`,
        {
          title,
          description,
          priority,
          category
        }
      );

      setTitle("");
      setDescription("");

      fetchTickets(userRole, email);

    } catch (error) {

      console.log(error);
    }
  };

  // ======================
  // DELETE
  // ======================

  const deleteTicket = async (
    id
  ) => {

    try {

      await API.delete(
        `/tickets/delete/${id}`
      );

      fetchTickets(
        userRole,
        userEmail
      );

    } catch (error) {

      console.log(error);
    }
  };

  // ======================
  // EDIT
  // ======================

  const editTicket = (
    ticket
  ) => {

    setEditingTicketId(
      ticket.id
    );

    setEditTicketData({
      title:
        ticket.title || "",
      description:
        ticket.description || "",
      priority:
        ticket.priority || "LOW",
      category:
        ticket.category || "Technical"
    });
  };

  const cancelTicketEdit = () => {

    setEditingTicketId(null);

    setEditTicketData({
      title: "",
      description: "",
      priority: "LOW",
      category: "Technical"
    });
  };

  const saveTicketEdit = async (
    id
  ) => {

    try {

      await API.put(
        `/tickets/update/${id}`,
        editTicketData
      );

    } catch (error) {

      console.log(error);
    }

    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === id
          ? {
              ...ticket,
              ...editTicketData
            }
          : ticket
      )
    );

    setEditingTicketId(null);
  };

  // ======================
  // UPDATE STATUS
  // ======================

  const updateStatus = async (
    id,
    status
  ) => {

    try {

      await API.put(
        `/tickets/update-status/${id}?status=${status}`
      );

      fetchTickets(
        userRole,
        userEmail
      );

    } catch (error) {

      console.log(error);
    }
  };

  // ======================
  // ASSIGN AGENT
  // ======================

  const assignAgent = async (
    id,
    agentEmail
  ) => {

    try {

      await API.put(
        `/tickets/assign-agent/${id}?agentEmail=${agentEmail}`
      );

      fetchTickets(
        userRole,
        userEmail
      );

    } catch (error) {

      console.log(error);
    }
  };

  // ======================
  // FILTER
  // ======================

  const filteredTickets =
    tickets.filter((ticket) =>
      ticket.title
        ?.toLowerCase()
        .includes(
          search.toLowerCase()
        )
    );

  return (

    <div className="flex min-h-screen bg-slate-950 text-white">

      {/* SIDEBAR */}

      <div className="w-72 bg-slate-900 border-r border-slate-800 p-6">

        <h1 className="text-3xl font-bold mb-10">
          SupportFlow
        </h1>

        <div className="space-y-4">

          <div className="flex items-center gap-3 hover:bg-slate-800 p-3 rounded-xl cursor-pointer">
            <LayoutDashboard />
            Dashboard
          </div>

          <div className="flex items-center gap-3 hover:bg-slate-800 p-3 rounded-xl cursor-pointer">
            <Ticket />
            Tickets
          </div>

          <div
            onClick={() =>
              navigate("/conversation/1")
            }
            className="flex items-center gap-3 hover:bg-slate-800 p-3 rounded-xl cursor-pointer"
          >
            <MessageCircle />
            Conversations
          </div>

          <div className="flex items-center gap-3 hover:bg-slate-800 p-3 rounded-xl cursor-pointer">
            <Users />
            Users
          </div>

          <div className="flex items-center gap-3 hover:bg-slate-800 p-3 rounded-xl cursor-pointer">
            <Bell />
            Notifications
          </div>

          <div
            onClick={() =>
              navigate("/settings")
            }
            className="flex items-center gap-3 hover:bg-slate-800 p-3 rounded-xl cursor-pointer"
          >
            <Settings />
            Settings
          </div>

          <div
            onClick={() => {

              localStorage.clear();

              window.location.href =
                "/login";
            }}
            className="flex items-center gap-3 hover:bg-red-600 p-3 rounded-xl cursor-pointer mt-10"
          >
            <LogOut />
            Logout
          </div>

        </div>

      </div>

      {/* MAIN */}

      <div className="flex-1 p-8">

        {/* TOP */}

        <div className="flex justify-between items-center mb-8">

          <div>

            <h2 className="text-4xl font-bold">
              Support Dashboard
            </h2>

            <p className="text-slate-400 mt-2">
              {userRole === "AGENT"
                ? "Assigned tickets only"
                : "Your support tickets"}
            </p>

          </div>

          <div className="flex items-center bg-slate-900 px-4 py-3 rounded-xl w-[350px]">

            <Search
              size={20}
              className="text-slate-400"
            />

            <input
              type="text"
              placeholder="AI Search Tickets..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              className="bg-transparent outline-none ml-3 w-full"
            />

          </div>

        </div>

        {/* STATS */}

        <div className="grid grid-cols-4 gap-5 mb-10">

          <div className="bg-slate-900 p-6 rounded-2xl">
            <p className="text-slate-400">
              Total Tickets
            </p>

            <h1 className="text-4xl font-bold mt-2">
              {tickets.length}
            </h1>
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl">
            <p className="text-slate-400">
              Open
            </p>

            <h1 className="text-4xl font-bold text-yellow-400 mt-2">
              {
                tickets.filter(
                  t =>
                    t.status?.name ===
                    "OPEN"
                ).length
              }
            </h1>
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl">
            <p className="text-slate-400">
              Resolved
            </p>

            <h1 className="text-4xl font-bold text-green-400 mt-2">
              {
                tickets.filter(
                  t =>
                    t.status?.name ===
                    "RESOLVED"
                ).length
              }
            </h1>
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl">
            <p className="text-slate-400">
              Pending
            </p>

            <h1 className="text-4xl font-bold text-red-400 mt-2">
              {
                tickets.filter(
                  t =>
                    t.status?.name ===
                    "IN_PROGRESS"
                ).length
              }
            </h1>
          </div>

        </div>

        {/* CREATE */}

        <div className="bg-slate-900 p-6 rounded-2xl mb-10">

          <h2 className="text-2xl font-bold mb-5">
            Create Ticket
          </h2>

          <div className="grid grid-cols-2 gap-5">

            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) =>
                setTitle(
                  e.target.value
                )
              }
              className="bg-slate-800 p-4 rounded-xl outline-none"
            />

            <select
              value={priority}
              onChange={(e) =>
                setPriority(
                  e.target.value
                )
              }
              className="bg-slate-800 p-4 rounded-xl"
            >
              <option>LOW</option>
              <option>MEDIUM</option>
              <option>HIGH</option>
            </select>

            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) =>
                setDescription(
                  e.target.value
                )
              }
              rows="5"
              className="bg-slate-800 p-4 rounded-xl outline-none col-span-2"
            />

            <select
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value
                )
              }
              className="bg-slate-800 p-4 rounded-xl"
            >
              <option>Technical</option>
              <option>Payment</option>
              <option>Network</option>
              <option>Login</option>
            </select>

          </div>

          <button
            onClick={createTicket}
            className="mt-5 bg-indigo-600 hover:bg-indigo-700 px-6 py-3 rounded-xl flex items-center gap-2"
          >
            <Plus size={20} />
            Create Ticket
          </button>

        </div>

        {/* TICKETS */}

        <div className="grid grid-cols-2 gap-6">

          {filteredTickets.map((ticket) => (

            <div
              key={ticket.id}
              className="bg-slate-900 p-6 rounded-2xl border border-slate-800"
            >

              <div className="flex justify-between items-center mb-4">

                <h2 className="text-2xl font-bold">
                  {ticket.title}
                </h2>

                <div className={`px-3 py-1 rounded-full text-xs font-bold ${getPriorityClasses(ticket.priority)}`}>
                  {normalizePriority(ticket.priority)}
                </div>

              </div>

              <p className="text-slate-300 mb-5">
                {ticket.description}
              </p>

              <p className="text-sm text-slate-400 mb-2">
                User:
                {" "}
                {ticket.raisedBy?.email}
              </p>

              <div className="text-sm text-slate-400 mb-4">
                Assigned:
                {" "}
                {
                  ticket.assignedAgent
                    ? ticket.assignedAgent.email
                    : "Not Assigned"
                }
              </div>

              <div className="flex gap-3 flex-wrap mb-5">

                <select
                  value={ticket.status?.name}
                  onChange={(e) =>
                    updateStatus(
                      ticket.id,
                      e.target.value
                    )
                  }
                  className="bg-slate-800 border border-slate-700 px-4 py-2 rounded-xl"
                >
                  <option value="OPEN">
                    OPEN
                  </option>

                  <option value="IN_PROGRESS">
                    IN_PROGRESS
                  </option>

                  <option value="RESOLVED">
                    RESOLVED
                  </option>

                </select>

                <select
                  onChange={(e) =>
                    assignAgent(
                      ticket.id,
                      e.target.value
                    )
                  }
                  className="bg-slate-800 border border-slate-700 px-4 py-2 rounded-xl"
                >
                  <option>
                    Assign Agent
                  </option>

                  <option value="agent@gmail.com">
                    Agent
                  </option>

                </select>

              </div>

              <div className="flex flex-wrap gap-3">

                <button
                  onClick={() =>
                    editTicket(ticket)
                  }
                  className="bg-yellow-500 hover:bg-yellow-400 px-5 py-3 rounded-xl"
                >
                  Edit
                </button>

                <button
                  onClick={() =>
                    navigate(
                      `/conversation/${ticket.id}`
                    )
                  }
                  className="bg-indigo-600 hover:bg-indigo-700 px-5 py-3 rounded-xl flex items-center gap-2"
                >
                  <MessageCircle size={18} />
                  Chat
                </button>

                <button
                  onClick={() =>
                    deleteTicket(
                      ticket.id
                    )
                  }
                  className="bg-red-600 hover:bg-red-700 px-5 py-3 rounded-xl flex items-center gap-2"
                >
                  <Trash2 size={18} />
                  Delete
                </button>

              </div>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}

export default Dashboard;