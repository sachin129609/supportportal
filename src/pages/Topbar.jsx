import { Link } from "react-router-dom";
import NotificationPanel from "./NotificationPanel";

export default function Topbar({ onSearch }) {
  return (
    <div className="flex justify-between items-center p-3 bg-white/30 backdrop-blur-md shadow">
      
      {/* Search AI Filter */}
      <input
        placeholder="Search ticket (payment, login...)"
        className="border p-2 rounded w-1/2"
        onChange={(e) => onSearch(e.target.value)}
      />

      <div className="flex items-center gap-3">
        <Link to="/feedback" className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-500">
          Feedback
        </Link>
        <NotificationPanel />
      </div>
    </div>
  );
}