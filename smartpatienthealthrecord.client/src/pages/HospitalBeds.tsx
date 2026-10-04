import { useEffect, useState } from "react";
import { BedDouble, CheckCircle2 } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { getHospitalProfile, type HospitalProfile } from "../services/hospitalService";

export default function HospitalBeds() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getHospitalProfile()
      .then((response) => setHospital(response.data))
      .catch(() => setError("Unable to load hospital information."));
  }, []);

  if (!hospital) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ambient-canvas text-slate-400">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#131722] px-6 py-4 shadow-xl">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <span>{error || "Loading bed management..."}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-500/5 blur-3xl" />
      <div className="pointer-events-none fixed bottom-0 left-1/3 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl" />

      <HospitalSidebar />

      <div className="relative z-10 min-w-0 flex-1">
        <HospitalTopBar hospital={hospital} />

        <main className="mx-auto max-w-7xl p-5 md:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              HOSPITAL OPERATIONS
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Bed Management
            </h1>
            <p className="mt-2 text-slate-400">
              Inpatient census, ICU occupancy, and ward availability telemetry.
            </p>
          </div>

          <section className="mt-7 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center shadow-xl shadow-black/40">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
              <BedDouble size={32} />
            </div>
            <h2 className="mt-5 text-xl font-bold text-white">
              Inpatient Bed Occupancy Tracking
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              Real-time telemetry for emergency department surge, post-operative suites, and ICU ward occupancy will display here when wards are linked.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-2 text-xs font-medium text-slate-400">
              <CheckCircle2 size={14} className="text-emerald-400" />
              <span>Ward telemetry monitor initialized</span>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
