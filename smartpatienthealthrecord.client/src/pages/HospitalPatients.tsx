import { useEffect, useState } from "react";
import { Search, User, Users } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import {
  getHospitalPatients,
  getHospitalProfile,
  type HospitalPatient,
  type HospitalProfile,
} from "../services/hospitalService";

const formatDate = (value: string) => {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
      new Date(value)
    );
  } catch {
    return value;
  }
};

export default function HospitalPatients() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [patients, setPatients] = useState<HospitalPatient[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getHospitalProfile()
      .then((response) => setHospital(response.data))
      .catch(() => setError("Unable to load hospital information."));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true);
      getHospitalPatients(query)
        .then((response) => {
          setPatients(response.data);
          setError("");
        })
        .catch(() => setError("Unable to load hospital patients."))
        .finally(() => setLoading(false));
    }, 250);

    return () => window.clearTimeout(timer);
  }, [query]);

  if (!hospital && !error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
          <span>Loading patient registry...</span>
        </div>
      </div>
    );
  }

  if (!hospital) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] p-6 text-rose-400">
        {error}
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100 selection:bg-cyan-500/20 selection:text-cyan-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-cyan-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-blue-500/5 blur-[140px]" />

      <HospitalSidebar />

      <div className="min-w-0 flex-1">
        <HospitalTopBar hospital={hospital} />

        <main className="mx-auto max-w-7xl p-5 md:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400 tracking-wider uppercase mb-2">
            Recorded Clinical Care
          </div>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Hospital Patients
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Patients with consultation records logged by clinicians affiliated with {hospital.hospitalName}.
          </p>

          <div className="mt-7 rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                  <Users size={22} />
                </span>

                <div>
                  <h2 className="font-bold text-white text-lg">
                    Patient Directory
                  </h2>
                  <p className="text-xs text-slate-400">
                    {loading
                      ? "Loading..."
                      : `${patients.length} patient${patients.length === 1 ? "" : "s"} under institutional care`}
                  </p>
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-slate-400 focus-within:border-cyan-500/50 transition">
                <Search size={16} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name or patient ID..."
                  className="w-56 bg-transparent text-xs text-white placeholder-slate-500 outline-none"
                />
              </label>
            </div>

            {error ? (
              <p className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
                {error}
              </p>
            ) : loading ? (
              <div className="py-12 text-center text-slate-400">
                <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
                <p className="text-xs">Loading patient records...</p>
              </div>
            ) : patients.length === 0 ? (
              <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#0E121B] p-8 text-center text-xs text-slate-400">
                No patients found matching the search criteria.
              </div>
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-white/[0.06] bg-[#0B0E14]/60 text-xs uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3.5">Patient</th>
                      <th className="px-4 py-3.5">Patient ID</th>
                      <th className="px-4 py-3.5">Gender</th>
                      <th className="px-4 py-3.5">Date of Birth</th>
                      <th className="px-4 py-3.5">Blood Group</th>
                      <th className="px-4 py-3.5">Contact</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.06]">
                    {patients.map((patient) => (
                      <tr
                        key={patient.patientCode}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-4 py-4 font-semibold text-white">
                          <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                              <User size={15} />
                            </span>
                            <span>{patient.fullName}</span>
                          </div>
                        </td>

                        <td className="px-4 py-4 font-mono text-xs font-semibold text-cyan-400">
                          {patient.patientCode}
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-300">
                          {patient.gender || "—"}
                        </td>

                        <td className="px-4 py-4 text-xs font-mono text-slate-300">
                          {formatDate(patient.dob)}
                        </td>

                        <td className="px-4 py-4 text-sm">
                          {patient.bloodGroup ? (
                            <span className="inline-flex items-center rounded-md border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 text-xs font-semibold text-rose-300">
                              {patient.bloodGroup}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>

                        <td className="px-4 py-4 font-mono text-xs text-slate-400">
                          {patient.phone || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
