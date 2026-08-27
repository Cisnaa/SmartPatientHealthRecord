import {
  House,
  User,
  Building2,
  UserRound,
  Users,
  CalendarDays,
  FileText,
  Bed,
  FlaskConical,
  Pill,
  Bell,
  Settings,
  CircleHelp,
  LogOut,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";

export default function HospitalSidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col bg-blue-950 text-white">

      {/* Logo */}
      <div className="border-b border-blue-800 p-6">
        <h1 className="text-2xl font-bold">
          MediRegister
        </h1>

        <p className="text-sm text-blue-200">
          Hospital Portal
        </p>
      </div>

      {/* Navigation */}
      <nav className="mt-4 flex-1 overflow-y-auto">

        <HospitalSidebarItem
          to="/hospital-dashboard"
          icon={<House size={20} />}
          text="Overview"
        />

        <HospitalSidebarItem
          to="/hospital/profile"
          icon={<User size={20} />}
          text="Hospital Profile"
        />

        <HospitalSidebarItem
          to="/hospital/departments"
          icon={<Building2 size={20} />}
          text="Departments"
        />

        <HospitalSidebarItem
          to="/hospital/doctors"
          icon={<UserRound size={20} />}
          text="Doctors"
        />

        <HospitalSidebarItem
          to="/hospital/patients"
          icon={<Users size={20} />}
          text="Patients"
        />

        <HospitalSidebarItem
          to="/hospital/medical-records"
          icon={<FileText size={20} />}
          text="Medical Records"
        />

        <HospitalSidebarItem
          to="/hospital/appointments"
          icon={<CalendarDays size={20} />}
          text="Appointments"
        />

        <HospitalSidebarItem
          to="/hospital/reports"
          icon={<FileText size={20} />}
          text="Reports & Analytics"
        />

        <HospitalSidebarItem
          to="/hospital/beds"
          icon={<Bed size={20} />}
          text="Bed Management"
        />

        <HospitalSidebarItem
          to="/hospital/lab"
          icon={<FlaskConical size={20} />}
          text="Lab & Diagnostics"
        />

        <HospitalSidebarItem
          to="/hospital/pharmacy"
          icon={<Pill size={20} />}
          text="Pharmacy"
        />

        <HospitalSidebarItem
          to="/hospital/notifications"
          icon={<Bell size={20} />}
          text="Alerts & Notifications"
        />

        <HospitalSidebarItem
          to="/hospital/settings"
          icon={<Settings size={20} />}
          text="Settings"
        />

        <HospitalSidebarItem
          to="/hospital/help"
          icon={<CircleHelp size={20} />}
          text="Help"
        />

      </nav>

      {/* Logout */}
      <div className="border-t border-blue-800 p-2">

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-4 rounded-lg px-4 py-4 text-left transition hover:bg-blue-800"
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

interface HospitalSidebarItemProps {
  icon: React.ReactNode;
  text: string;
  to: string;
}

function HospitalSidebarItem({
  icon,
  text,
  to,
}: HospitalSidebarItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-4 px-6 py-4 transition ${
          isActive
            ? "bg-blue-700 text-white"
            : "text-blue-100 hover:bg-blue-900"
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
