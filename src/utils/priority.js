export const normalizePriority = (priority = "MEDIUM") => {
  const value = String(priority).toUpperCase();
  if (value === "CRITICAL") return "CRITICAL";
  if (value === "HIGH") return "HIGH";
  if (value === "MEDIUM") return "MEDIUM";
  return "LOW";
};

export const getPriorityClasses = (priority = "MEDIUM") => {
  const normalized = normalizePriority(priority);

  switch (normalized) {
    case "LOW":
      return "bg-green-100 text-green-700 border border-green-200";
    case "MEDIUM":
      return "bg-amber-100 text-amber-700 border border-amber-200";
    case "HIGH":
      return "bg-red-100 text-red-700 border border-red-200";
    case "CRITICAL":
      return "bg-violet-100 text-violet-700 border border-violet-200";
    default:
      return "bg-slate-100 text-slate-700 border border-slate-200";
  }
};
