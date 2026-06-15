export const tickets = [
  {
    id: 101,
    title: "Payment failed during renewal",
    user: "Riya Sharma",
    email: "riya@example.com",
    category: "Billing",
    priority: "HIGH",
    status: "IN_PROGRESS",
    agent: "Aarav Mehta",
    createdAt: "2026-05-27",
    sla: "2h 15m",
  },
  {
    id: 102,
    title: "Cannot login after password reset",
    user: "Ankit Verma",
    email: "ankit@example.com",
    category: "Account",
    priority: "CRITICAL",
    status: "OPEN",
    agent: "Unassigned",
    createdAt: "2026-05-28",
    sla: "45m",
  },
  {
    id: 103,
    title: "Invoice PDF download issue",
    user: "Neha Kapoor",
    email: "neha@example.com",
    category: "Documents",
    priority: "MEDIUM",
    status: "RESOLVED",
    agent: "Sara Khan",
    createdAt: "2026-05-26",
    sla: "Closed",
  },
  {
    id: 104,
    title: "Attachment upload stuck at 80%",
    user: "Rahul Singh",
    email: "rahul@example.com",
    category: "Files",
    priority: "LOW",
    status: "OPEN",
    agent: "Aarav Mehta",
    createdAt: "2026-05-25",
    sla: "5h 10m",
  },
];

export const users = [
  { name: "Riya Sharma", email: "riya@example.com", role: "USER", status: "Active" },
  { name: "Ankit Verma", email: "ankit@example.com", role: "USER", status: "Active" },
  { name: "Neha Kapoor", email: "neha@example.com", role: "USER", status: "Banned" },
  { name: "Rahul Singh", email: "rahul@example.com", role: "USER", status: "Inactive" },
];

export const agents = [
  { name: "Aarav Mehta", email: "aarav.agent@example.com", assigned: 12, resolved: 8, workload: 72, response: "18m" },
  { name: "Sara Khan", email: "sara.agent@example.com", assigned: 9, resolved: 7, workload: 58, response: "21m" },
  { name: "Kabir Rao", email: "kabir.agent@example.com", assigned: 6, resolved: 5, workload: 44, response: "26m" },
];

export const activities = [
  "Admin assigned ticket #101 to Aarav Mehta",
  "Agent replied on payment failure ticket",
  "User uploaded bank statement attachment",
  "Ticket #103 marked as resolved",
  "Satisfaction rating received for ticket #103",
];

export const notifications = [
  { title: "Ticket assigned", text: "Ticket #101 has an active agent now.", time: "5 min ago" },
  { title: "New message", text: "Aarav replied to your conversation.", time: "12 min ago" },
  { title: "SLA warning", text: "Critical ticket #102 needs assignment.", time: "20 min ago" },
];

export const monthlyTickets = [
  { month: "Jan", open: 24, resolved: 18 },
  { month: "Feb", open: 31, resolved: 25 },
  { month: "Mar", open: 28, resolved: 23 },
  { month: "Apr", open: 36, resolved: 31 },
  { month: "May", open: 42, resolved: 35 },
];

export const statusClass = {
  OPEN: "bg-amber-100 text-amber-700 border-amber-200",
  IN_PROGRESS: "bg-blue-100 text-blue-700 border-blue-200",
  RESOLVED: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

export const priorityClass = {
  LOW: "bg-slate-100 text-slate-700",
  MEDIUM: "bg-indigo-100 text-indigo-700",
  HIGH: "bg-orange-100 text-orange-700",
  CRITICAL: "bg-red-100 text-red-700",
};
