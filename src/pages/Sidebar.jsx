import {
  LayoutDashboard,
  Ticket,
  Users,
  Settings,
  LogOut
} from "lucide-react";

function Sidebar() {

  return (

    <div className="w-64 bg-indigo-700 text-white min-h-screen p-5">

      <h1 className="text-2xl font-bold mb-10">
        SupportFlow
      </h1>

      <ul className="space-y-6">

        <li className="flex items-center gap-3 cursor-pointer hover:text-yellow-300">
          <LayoutDashboard size={20} />
          Dashboard
        </li>

        <li className="flex items-center gap-3 cursor-pointer hover:text-yellow-300">
          <Ticket size={20} />
          Tickets
        </li>

        <li className="flex items-center gap-3 cursor-pointer hover:text-yellow-300">
          <Users size={20} />
          Users
        </li>

        <li className="flex items-center gap-3 cursor-pointer hover:text-yellow-300">
          <Settings size={20} />
          Settings
        </li>

        <li className="flex items-center gap-3 cursor-pointer hover:text-red-300 mt-20">
          <LogOut size={20} />
          Logout
        </li>

      </ul>

    </div>
  );
}

export default Sidebar;