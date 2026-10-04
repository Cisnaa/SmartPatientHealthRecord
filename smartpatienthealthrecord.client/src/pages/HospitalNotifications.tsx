import { Bell, CheckCircle } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { useEffect, useState } from "react";
import {
  getHospitalProfile,
  type HospitalProfile,
} from "../services/hospitalService";

export default function HospitalNotifications() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getHospitalProfile()
      .then((response) => {
        setHospital(response.data);
      })
      .catch(() => {
        setError("Unable to load hospital information.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ambient-canvas text-slate-400">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#131722] px-6 py-4 shadow-xl">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <span>Loading notifications...</span>
        </div>
      </div>
    );
  }

  if (error || !hospital) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ambient-canvas p-6">
        <div className="rounded-2xl border border-red-500/20 bg-[#131722] p-8 text-center shadow-2xl">
          <h2 className="text-xl font-bold text-red-400">
            Unable to load notifications
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {error || "Hospital information was not found."}
          </p>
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

        <main className="mx-auto max-w-5xl p-5 md:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              ALERT CENTER
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Alerts & Notifications
            </h1>

            <p className="mt-2 text-slate-400">
              Important updates and notifications related to your hospital facility.
            </p>
          </div>

          <section className="mt-7 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131722] shadow-xl shadow-black/40">
            <div className="flex items-center gap-4 border-b border-white/[0.08] p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                <Bell size={22} />
              </div>

              <div>
                <h2 className="font-bold text-white">
                  Facility Alerts
                </h2>

                <p className="text-sm text-slate-400">
                  Real-time admissions, emergency dispatches, and verification notices.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                <CheckCircle size={30} />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-white">
                All Systems Clear
              </h3>

              <p className="mt-2 max-w-md text-sm text-slate-400">
                There are currently no outstanding alerts or unread notifications for this facility.
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}