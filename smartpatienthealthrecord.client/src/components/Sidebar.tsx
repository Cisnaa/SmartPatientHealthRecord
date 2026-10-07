import { NavLink, useNavigate } from "react-router-dom";
import {
  House,
  User,
  FolderOpen,
  Brain,
  TrendingUp,
  Calendar,
  Bell,
  Settings,
  CircleHelp,
  LogOut,
  ShieldAlert,
} from "lucide-react";

export default function Sidebar() {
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
        <NavLink to="/dashboard" className="flex items-center gap-3 group">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl overflow-hidden border border-cyan-500/30 bg-[#070A11] shadow-lg glow-cyan-sm transition duration-200 group-hover:border-cyan-400/60 group-hover:scale-105">
            <img
              src="/mediregister-icon.png"
              alt="MediRegister Emblem"
              className="h-full w-full object-cover scale-110"
            />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-black tracking-tight text-white flex items-center leading-none">
              <span>Medi</span>
              <span className="text-cyan-400">Register</span>
            </h1>
            <p className="mt-1 text-[9.5px] font-bold tracking-widest text-cyan-300/80 uppercase font-mono">
              Health Intelligence
            </p>
          </div>
        </NavLink>
      </div>

      {/* Navigation Menu */}
      <nav className="mt-4 flex-1 space-y-1.5 px-3 overflow-y-auto">
        <SidebarItem
          to="/dashboard"
          icon={<House size={20} />}
          text="Dashboard"
        />

        <SidebarItem
          to="/emergency-assistance"
          icon={<ShieldAlert size={20} className="text-rose-400 animate-pulse" />}
          text="Emergency Assistance"
          badge="108"
          isUrgent={true}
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
          to="/ai-summary"
          icon={<Brain size={20} />}
          text="AI Health Summary"
        />

        <SidebarItem
          to="/health-trends"
          icon={<TrendingUp size={20} />}
          text="Health Trends"
        />

        <SidebarItem
          to="/appointments"
          icon={<Calendar size={20} />}
          text="Appointments"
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

interface ItemProps {
  icon: React.ReactNode;
  text: string;
  to: string;
  badge?: string;
  isUrgent?: boolean;
}

function SidebarItem({ icon, text, to, badge, isUrgent }: ItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14px] font-medium transition-all ${
          isActive
            ? isUrgent
              ? "bg-rose-950/30 text-rose-200 shadow-sm border border-rose-500/30 font-semibold"
              : "bg-[#141A24] text-white shadow-sm border border-emerald-500/20 font-semibold"
            : isUrgent
            ? "text-rose-300/80 hover:bg-rose-500/10 hover:text-rose-200"
            : "text-slate-300 hover:bg-white/[0.04] hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <div className="flex items-center gap-3 min-w-0">
            {isActive && (
              <span
                className={`absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full ${
                  isUrgent ? "bg-rose-400" : "bg-emerald-400 glow-emerald-sm"
                }`}
              />
            )}
            <span
              className={`shrink-0 ${
                isActive
                  ? isUrgent
                    ? "text-rose-400"
                    : "text-emerald-400"
                  : isUrgent
                  ? "text-rose-400"
                  : "text-slate-400 group-hover:text-slate-200"
              }`}
            >
              {icon}
            </span>
            <span className="tracking-tight truncate">{text}</span>
          </div>

          {badge && (
            <span
              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                isUrgent
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
              }`}
            >
              {badge}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}