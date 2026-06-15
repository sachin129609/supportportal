import { useState } from "react";

export default function NotificationPanel() {
  const [open, setOpen] = useState(false);

  const notifications = [
    "New Ticket Created",
    "Ticket Resolved",
    "Critical Alert: Server Down",
  ];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="text-xl"
      >
        🔔
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white shadow-lg rounded-lg p-3">
          {notifications.map((n, i) => (
            <p key={i} className="text-sm p-2 border-b">
              {n}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}