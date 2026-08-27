import { Search } from "lucide-react";
import type { PatientProfile } from "../types/auth";
import NotificationBell from "./NotificationBell";

export default function TopBar({
  patient,
}: {
  patient: PatientProfile;
}) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 md:px-8">

      {/* Left */}
      <div>
        <p className="text-lg font-bold text-slate-900">
          Patient Dashboard
        </p>

        <p className="text-sm text-slate-500">
          {patient.patientCode}
        </p>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">

        {/* Search */}
        <label className="hidden items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-slate-400 md:flex">
          <Search size={17} />

          <input
            aria-label="Search records"
            className="w-32 bg-transparent text-sm outline-none"
            placeholder="Search"
          />
        </label>

        {/* Notifications */}
        <NotificationBell
          notificationsPath="/notifications"
        />

        {/* Patient information */}
        <div className="hidden text-right sm:block">
          <p className="font-semibold text-slate-800">
            {patient.fullName}
          </p>

          <p className="text-xs text-slate-500">
            Patient
          </p>
        </div>

        {/* Avatar */}
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
          {patient.fullName.charAt(0).toUpperCase()}
        </span>

      </div>
    </header>
  );
}