import { useEffect, useState } from "react";
import { Pill, ShieldCheck } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { getHospitalProfile, type HospitalProfile } from "../services/hospitalService";

export default function HospitalPharmacy() {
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
          <span>{error || "Loading pharmacy..."}</span>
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
              MEDICINE & SUPPLIES
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Pharmacy & Formulary
            </h1>
            <p className="mt-2 text-slate-400">
              In-house dispensary inventory, controlled substance logs, and e-prescriptions.
            </p>
          </div>

          <section className="mt-7 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center shadow-xl shadow-black/40">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
              <Pill size={32} />
            </div>
            <h2 className="mt-5 text-xl font-bold text-white">
              Hospital Dispensary System
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              Pharmaceutical formulary inventory, automated re-stock alerts, and medication fulfillment queues will appear here once the dispensary inventory module is linked.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-2 text-xs font-medium text-slate-400">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>Pharmaceutical inventory vault standby</span>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
