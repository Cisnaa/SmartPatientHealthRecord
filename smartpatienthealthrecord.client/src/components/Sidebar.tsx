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
  Sparkles,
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
      <div className="border-b border-white/5 px-6 py-5">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 text-white shadow-lg glow-emerald-sm">
            <Sparkles size={18} />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
              MediRegister
            </h1>
            <p className="text-[11px] font-medium tracking-wide text-emerald-400/90 uppercase">
              Health Intelligence
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="mt-4 flex-1 space-y-1 px-3 overflow-y-auto">
        <SidebarItem
          to="/dashboard"
          icon={<House size={18} />}
          text="Dashboard"
        />

        <SidebarItem
          to="/profile"
          icon={<User size={18} />}
          text="My Profile"
        />

        <SidebarItem
          to="/medical-records"
          icon={<FolderOpen size={18} />}
          text="Medical Records"
        />

        <SidebarItem
          to="/ai-summary"
          icon={<Brain size={18} />}
          text="AI Health Summary"
        />

        <SidebarItem
          to="/health-trends"
          icon={<TrendingUp size={18} />}
          text="Health Trends"
        />

        <SidebarItem
          to="/appointments"
          icon={<Calendar size={18} />}
          text="Appointments"
        />

        <SidebarItem
          to="/notifications"
          icon={<Bell size={18} />}
          text="Notifications"
        />

        <SidebarItem
          to="/settings"
          icon={<Settings size={18} />}
          text="Settings"
        />

        <SidebarItem
          to="/help"
          icon={<CircleHelp size={18} />}
          text="Help"
        />
      </nav>

      {/* Logout */}
      <div className="border-t border-white/5 p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-xs font-semibold text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400"
        >
          <LogOut size={16} />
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
}

function SidebarItem({ icon, text, to }: ItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-all ${
          isActive
            ? "bg-[#141A24] text-white shadow-sm border border-emerald-500/20"
            : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-200"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-emerald-400 glow-emerald-sm" />
          )}
          <span className={isActive ? "text-emerald-400" : "text-slate-400 group-hover:text-slate-200"}>
            {icon}
          </span>
          <span className="tracking-tight">{text}</span>
        </>
      )}
    </NavLink>
  );
}