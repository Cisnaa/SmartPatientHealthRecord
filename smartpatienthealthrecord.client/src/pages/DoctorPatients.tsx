import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, FolderOpen, Search, User } from "lucide-react";
import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import {
  getDoctorProfile,
  searchPatients,
  type DoctorPatient,
  type DoctorProfile,
} from "../services/doctorService";

export default function DoctorPatients() {
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState<DoctorPatient[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    getDoctorProfile()
      .then((response) => setDoctor(response.data))
      .catch(() => setError("Unable to load doctor information."));
  }, []);

  const search = async () => {
    if (!query.trim()) {
      setError("Please enter a patient name, code or phone number.");
      setPatients([]);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSearched(true);

      const response = await searchPatients(query.trim());
      setPatients(response.data);
    } catch {
      setError("Unable to search patients.");
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  if (!doctor) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <span>Loading patient index...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-cyan-500/5 blur-[140px]" />

      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-7xl p-5 md:p-8">
          <section>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 tracking-wider uppercase mb-2">
              Clinical Directory
            </div>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Find a Patient
            </h1>

            <p className="mt-2 text-sm text-slate-400 max-w-2xl">
              Search by patient ID, name, or phone number, then open the
              patient overview or the medical-record workflow.
            </p>
          </section>

          {/* Search box */}
          <section className="mt-6 rounded-2xl border border-white/[0.08] bg-[#131722]/90 backdrop-blur-xl p-6 shadow-2xl">
            <div className="flex max-w-2xl flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      search();
                    }
                  }}
                  placeholder="Patient ID, name, or phone number..."
                  className="h-12 w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] pl-11 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <button
                onClick={search}
                disabled={loading}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 glow-emerald-sm disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Search size={18} />
                {loading ? "Searching..." : "Search"}
              </button>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
                <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-400" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}
          </section>

          {/* Results */}
          {searched && !error && (
            <section className="mt-6">
              {loading ? (
                <div className="rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center text-slate-400">
                  <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                  <p className="text-sm">Searching patient database...</p>
                </div>
              ) : patients.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center shadow-lg">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#0E121B] text-slate-500">
                    <User size={24} />
                  </div>
                  <p className="text-lg font-semibold text-white">
                    No patients found
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    Try a different name, patient ID, or phone number.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131722] shadow-2xl">
                  <div className="border-b border-white/[0.06] bg-[#0E121B]/80 px-6 py-4 flex items-center justify-between">
                    <h2 className="font-semibold text-white text-sm">
                      {patients.length}{" "}
                      {patients.length === 1 ? "patient" : "patients"} found
                    </h2>
                    <span className="text-xs text-slate-500">
                      Synchronized with Central Registry
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="border-b border-white/[0.06] bg-[#0B0E14]/60 text-xs uppercase tracking-wider text-slate-400">
                        <tr>
                          <th className="px-6 py-4">Patient</th>
                          <th className="px-6 py-4">Gender</th>
                          <th className="px-6 py-4">Blood Group</th>
                          <th className="px-6 py-4">Phone</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-white/[0.06]">
                        {patients.map((patient) => (
                          <tr
                            key={patient.patientId}
                            className="transition-colors hover:bg-white/[0.02]"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                                  <User size={18} />
                                </span>

                                <div>
                                  <p className="font-medium text-white">
                                    {patient.fullName}
                                  </p>
                                  <p className="text-xs text-slate-500 font-mono">
                                    PT-{patient.patientId}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-300">
                              {patient.gender || "—"}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-300">
                              {patient.bloodGroup ? (
                                <span className="inline-flex items-center rounded-md border border-rose-500/20 bg-rose-500/10 px-2 py-0.5 text-xs font-semibold text-rose-300">
                                  {patient.bloodGroup}
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-400 font-mono">
                              {patient.phone || "—"}
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                <Link
                                  to={`/doctor/patients/${patient.patientId}`}
                                  className="rounded-lg border border-white/[0.1] bg-[#0E121B] px-3.5 py-2 text-xs font-semibold text-slate-300 transition-all hover:border-white/[0.25] hover:text-white"
                                >
                                  Overview
                                </Link>

                                <Link
                                  to={`/doctor/medical-records?patientId=${patient.patientId}`}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-all hover:bg-emerald-400 glow-emerald-sm"
                                >
                                  <FolderOpen size={14} />
                                  Medical Records
                                </Link>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}