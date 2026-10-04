import { Building2, CirclePlus, Info } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { getHospitalProfile, type HospitalProfile } from "../services/hospitalService";
import { useEffect, useState } from "react";

export default function HospitalDepartments() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);

  useEffect(() => {
    getHospitalProfile()
      .then((response) => setHospital(response.data))
      .catch(() => setHospital(null));
  }, []);

  if (!hospital) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ambient-canvas text-slate-400">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#131722] px-6 py-4 shadow-xl">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
          <span>Loading departments...</span>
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
              HOSPITAL STRUCTURE
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Departments
            </h1>
            <p className="mt-2 text-slate-400">
              Organise clinical divisions, surgical units, and administrative wards.
            </p>
          </div>

          <section className="mt-7 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131722] shadow-xl shadow-black/40">
            <div className="flex items-center justify-between border-b border-white/[0.08] p-6">
              <div className="flex items-center gap-3">
                <span className="rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-3 text-cyan-400">
                  <Building2 size={22} />
                </span>
                <div>
                  <h2 className="font-bold text-white">Department Directory</h2>
                  <p className="text-sm text-slate-400">
                    Clinical units, head physicians, and bed allocations.
                  </p>
                </div>
              </div>
            </div>

            <div className="px-6 py-16 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-slate-400">
                <Info size={26} />
              </span>
              <h3 className="mt-5 text-lg font-bold text-white">
                No custom departments configured yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
                Department management and doctor team routing will be available here when organizational units are provisioned.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-2 text-sm font-medium text-slate-400">
                <CirclePlus size={16} className="text-cyan-400" />
                <span>Department provisioning coming soon</span>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
