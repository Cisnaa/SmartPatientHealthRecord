import { NavLink, useNavigate } from "react-router-dom";
import {
  House,
  User,
  FolderOpen,
  Pill,
  FlaskConical,
  Brain,
  CalendarDays,
  Search,
  Bell,
  Settings,
  CircleHelp,
  LogOut,
} from "lucide-react";

export default function Sidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-indigo-950 text-white">

      {/* Logo */}
      <div className="border-b border-indigo-900 p-6">
        <h1 className="text-2xl font-bold">
          MediRegister
        </h1>

        <p className="text-sm text-indigo-200">
          Smart Patient Health Record
        </p>
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto mt-5">

        <SidebarItem
          to="/dashboard"
          icon={<House size={20} />}
          text="Dashboard"
        />

        <SidebarItem
          to="/profile"
          icon={<User size={20} />}
          text="My Profile"
        />

        <SidebarItem
          to="/medical-records"
          icon={<FolderOpen size={20} />}
          text="Medical Records"
        />

        <SidebarItem
          to="/prescriptions"
          icon={<Pill size={20} />}
          text="Prescriptions"
        />

        <SidebarItem
          to="/lab-reports"
          icon={<FlaskConical size={20} />}
          text="Lab Reports"
        />

        <SidebarItem
          to="/ai-summary"
          icon={<Brain size={20} />}
          text="AI Summary"
        />

        <SidebarItem
          to="/medical-timeline"
          icon={<CalendarDays size={20} />}
          text="Medical Timeline"
        />

        <SidebarItem
          to="/search-records"
          icon={<Search size={20} />}
          text="Search Records"
        />

        <SidebarItem
          to="/notifications"
          icon={<Bell size={20} />}
          text="Notifications"
        />

        <SidebarItem
          to="/settings"
          icon={<Settings size={20} />}
          text="Settings"
        />

        <SidebarItem
          to="/help"
          icon={<CircleHelp size={20} />}
          text="Help"
        />

      </nav>

      {/* Logout */}
      <div className="border-t border-indigo-900 p-2">

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-4 rounded-lg px-4 py-4 text-left transition hover:bg-indigo-900"
        >
          <LogOut size={20} />

          <span>
            Logout
          </span>
        </button>

      </div>

    </aside>
  );
}

interface ItemProps {
  icon: React.ReactNode;
  text: string;
  to: string;
}

function SidebarItem({
  icon,
  text,
  to,
}: ItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-4 px-6 py-4 transition ${
          isActive
            ? "bg-indigo-700 text-white"
            : "text-indigo-100 hover:bg-indigo-900"
        }`
      }
    >
      {icon}

      <span>
        {text}
      </span>
    </NavLink>
  );
}
