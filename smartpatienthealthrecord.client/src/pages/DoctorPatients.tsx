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
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading patients...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-7xl p-5 md:p-8">
          <section>
            <p className="text-sm font-semibold text-emerald-600">PATIENTS</p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Find a Patient
            </h1>

            <p className="mt-2 text-slate-500">
              Search by patient ID, name, or phone number, then open the
              patient overview or the medical-record workflow.
            </p>
          </section>

          {/* Search */}
          <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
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
                  placeholder="Patient ID, name, or phone"
                  className="h-12 w-full rounded-xl border border-slate-300 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <button
                onClick={search}
                disabled={loading}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Search size={18} />
                {loading ? "Searching..." : "Search"}
              </button>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                <AlertCircle size={20} className="mt-0.5 shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}
          </section>

          {/* Results */}
          {searched && !error && (
            <section className="mt-6">
              {loading ? (
                <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm">
                  Searching patients...
                </div>
              ) : patients.length === 0 ? (
                <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
                  <p className="text-lg font-semibold text-slate-800">
                    No patients found
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Try a different name, patient ID, or phone number.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
                  <div className="border-b border-slate-100 px-6 py-4">
                    <h2 className="font-bold text-slate-900">
                      {patients.length}{" "}
                      {patients.length === 1 ? "patient" : "patients"} found
                    </h2>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-6 py-4">Patient</th>
                          <th className="px-6 py-4">Gender</th>
                          <th className="px-6 py-4">Blood Group</th>
                          <th className="px-6 py-4">Phone</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {patients.map((patient) => (
                          <tr
                            key={patient.patientId}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                  <User size={18} />
                                </span>

                                <div>
                                  <p className="font-semibold text-slate-800">
                                    {patient.fullName}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    PT-{patient.patientId}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-600">
                              {patient.gender || "-"}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-600">
                              {patient.bloodGroup || "-"}
                            </td>

                            <td className="px-6 py-4 text-sm text-slate-600">
                              {patient.phone || "-"}
                            </td>

                            <td className="px-6 py-4">
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                <Link
                                  to={`/doctor/patients/${patient.patientId}`}
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                                >
                                  Overview
                                </Link>

                                <Link
                                  to={`/doctor/medical-records?patientId=${patient.patientId}`}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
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