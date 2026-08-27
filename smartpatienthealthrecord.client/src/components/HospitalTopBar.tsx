import { Search } from "lucide-react";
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
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 md:px-8">
      
      {/* Left */}
      <div>
        <p className="text-lg font-bold text-slate-900">
          Hospital Dashboard
        </p>

        <p className="text-sm text-slate-500">
          {hospital.hospitalName} · {hospital.hospitalCode}
        </p>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">

        {/* Search */}
        <label className="hidden items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-slate-400 md:flex">
          <Search size={17} />

          <input
            aria-label="Search hospital data"
            className="w-32 bg-transparent text-sm outline-none"
            placeholder="Search"
          />
        </label>

        {/* Notifications */}
        <NotificationBell
          notificationsPath="/hospital/notifications"
        />

        {/* Hospital information */}
        <div className="hidden text-right sm:block">
          <p className="font-semibold text-slate-800">
            {hospital.hospitalName}
          </p>

          <p className="text-xs text-slate-500">
            Hospital Admin
          </p>
        </div>

        {/* Avatar */}
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
          {hospital.hospitalName.charAt(0).toUpperCase()}
        </span>

      </div>
    </header>
  );
}