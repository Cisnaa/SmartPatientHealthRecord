import {
  House,
  User,
  UserRound,
  Users,
  FileText,
  BarChart3,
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
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-[#090C13] border-r border-white/5 text-slate-200 z-30">
      {/* Brand Header */}
      <div className="border-b border-white/5 px-5 py-4">
        <NavLink to="/hospital-dashboard" className="flex items-center gap-3 group">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl overflow-hidden border border-sky-500/30 bg-[#070A11] shadow-lg glow-cyan-sm transition duration-200 group-hover:border-sky-400/60 group-hover:scale-105">
            <img
              src="/mediregister-icon.png"
              alt="MediRegister Emblem"
              className="h-full w-full object-cover scale-110"
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-black tracking-tight text-white flex items-center leading-none">
              <span>Medi</span>
              <span className="text-sky-400">Register</span>
            </h1>
            <p className="mt-1 text-[9.5px] font-bold tracking-widest text-sky-300/80 uppercase font-mono">
              Hospital Portal
            </p>
          </div>
        </NavLink>
      </div>

      {/* Navigation Menu */}
      <nav className="mt-4 flex-1 space-y-1.5 px-3 overflow-y-auto">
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
          to="/hospital/reports"
          icon={<BarChart3 size={20} />}
          text="Hospital Analytics"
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
      <div className="border-t border-white/5 p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
        >
          <LogOut size={18} />
          <span>Logout</span>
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
        `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all ${
          isActive
            ? "bg-[#141A24] text-white shadow-sm border border-sky-500/20 font-semibold"
            : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-sky-400 glow-cyan-sm" />
          )}
          <span className={`shrink-0 ${isActive ? "text-sky-400" : "text-slate-400 group-hover:text-slate-200"}`}>
            {icon}
          </span>
          <span className="tracking-tight truncate">{text}</span>
        </>
      )}
    </NavLink>
  );
}
