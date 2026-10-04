import { Search, Building2 } from "lucide-react";
import NotificationBell from "./NotificationBell";

interface HospitalTopBarProps {
  hospital: {
    hospitalName: string;
    hospitalCode: string;
  };
}

export default function HospitalTopBar({
  hospital,
}: HospitalTopBarProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 bg-[#090C13]/90 backdrop-blur-md px-5 py-4 md:px-8 text-slate-200 z-20">
      {/* Left: Hospital Title & Identifier */}
      <div className="flex items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-white tracking-tight">
              Hospital Dashboard
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-400 glow-cyan-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
              Verified Health Center
            </span>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            {hospital.hospitalName} • Code: {hospital.hospitalCode}
          </p>
        </div>
      </div>

      {/* Right: Search, Notifications, Admin Profile */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <label className="hidden items-center gap-2 rounded-xl border border-white/5 bg-[#121622] px-3.5 py-2 text-slate-400 focus-within:border-sky-500/40 focus-within:ring-1 focus-within:ring-sky-500/20 md:flex transition">
          <Search size={16} className="text-slate-500" />
          <input
            aria-label="Search hospital data"
            className="w-36 bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-500"
            placeholder="Search records..."
          />
        </label>

        {/* Notifications */}
        <NotificationBell
          notificationsPath="/hospital/notifications"
          theme="dark"
        />

        {/* Hospital information */}
        <div className="hidden text-right sm:block pl-2 border-l border-white/5">
          <p className="text-xs font-bold text-white">
            {hospital.hospitalName}
          </p>
          <p className="text-[11px] text-slate-400 flex items-center justify-end gap-1">
            <Building2 size={12} className="text-sky-400" />
            Hospital Administration
          </p>
        </div>

        {/* Avatar */}
        <div className="relative">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 font-bold text-xs text-white shadow-md glow-cyan-sm">
            {hospital.hospitalName ? hospital.hospitalName.charAt(0).toUpperCase() : "H"}
          </span>
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-sky-400 border-2 border-[#090C13] glow-cyan-sm" />
        </div>
      </div>
    </header>
  );
}