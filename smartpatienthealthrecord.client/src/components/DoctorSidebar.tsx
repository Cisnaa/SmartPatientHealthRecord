import {
  Bell,
  Calendar,
  CircleHelp,
  FolderOpen,
  House,
  LogOut,
  Search,
  Settings,
  User,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

export default function DoctorSidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const item = (
    to: string,
    label: string,
    icon: React.ReactNode
  ) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-4 px-6 py-4 ${
          isActive
            ? "bg-emerald-700 text-white"
            : "text-emerald-100 hover:bg-emerald-900"
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-emerald-950 text-white">

      {/* Logo */}

      <div className="border-b border-emerald-900 px-6 py-6">
        <h1 className="text-2xl font-bold">
          MediRegister
        </h1>

        <p className="mt-1 text-sm text-emerald-200">
          Doctor Portal
        </p>
      </div>

      {/* Navigation */}

      <nav className="flex-1 py-4">

        {item(
          "/doctor-dashboard",
          "Dashboard",
          <House size={20} />
        )}

        {item(
          "/doctor/profile",
          "My Profile",
          <User size={20} />
        )}

        {item(
          "/doctor/patients",
          "Patients",
          <Search size={20} />
        )}

        {item(
          "/doctor/medical-records",
          "Medical Records",
          <FolderOpen size={20} />
        )}

        {item(
          "/doctor/appointments",
          "Appointments",
          <Calendar size={20} />
        )}

        {item(
          "/doctor/notifications",
          "Notifications",
          <Bell size={20} />
        )}

        {item(
          "/doctor/settings",
          "Settings",
          <Settings size={20} />
        )}

        {item(
          "/doctor/help",
          "Help",
          <CircleHelp size={20} />
        )}

      </nav>

      {/* Logout */}

      <button
        onClick={logout}
        className="flex items-center gap-4 px-6 py-4 text-left text-emerald-100 hover:bg-emerald-900"
      >
        <LogOut size={20} />
        Logout
      </button>

    </aside>
  );
}
