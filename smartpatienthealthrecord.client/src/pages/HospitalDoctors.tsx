import { useEffect, useState } from "react";
import { Eye, Search, Stethoscope, X } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import {
  getHospitalDoctorDetails,
  getHospitalDoctors,
  getHospitalProfile,
  type HospitalDoctor,
  type HospitalDoctorDetails,
  type HospitalProfile,
} from "../services/hospitalService";

export default function HospitalDoctors() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [doctors, setDoctors] = useState<HospitalDoctor[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [doctor, setDoctor] = useState<HospitalDoctorDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  useEffect(() => {
    getHospitalProfile()
      .then((r) => setHospital(r.data))
      .catch(() => setError("Unable to load hospital information."));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true);
      getHospitalDoctors(query)
        .then((r) => {
          setDoctors(r.data);
          setError("");
        })
        .catch(() => setError("Unable to load hospital doctors."))
        .finally(() => setLoading(false));
    }, 250);

    return () => window.clearTimeout(timer);
  }, [query]);

  const view = async (doctorCode: string) => {
    setDetailsLoading(true);
    setDetailsError("");
    setDoctor(null);
    try {
      setDoctor((await getHospitalDoctorDetails(doctorCode)).data);
    } catch {
      setDetailsError("Unable to load doctor details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  const close = () => {
    setDoctor(null);
    setDetailsError("");
  };

  if (!hospital && !error) return <Loading label="Loading medical staff..." />;
  if (!hospital) return <Error text={error} />;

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
            Institutional Roster
          </div>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Medical Staff & Specialists
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Registered doctors and clinicians affiliated with {hospital.hospitalName}.
          </p>

          <div className="mt-7 rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                  <Stethoscope size={22} />
                </span>

                <div>
                  <h2 className="font-bold text-white text-lg">
                    Physician Directory
                  </h2>
                  <p className="text-xs text-slate-400">
                    {loading
                      ? "Loading..."
                      : `${doctors.length} doctor${doctors.length === 1 ? "" : "s"} affiliated`}
                  </p>
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-slate-400 focus-within:border-cyan-500/50 transition">
                <Search size={16} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, code, specialty..."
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
                <p className="text-xs">Loading physician directory...</p>
              </div>
            ) : doctors.length === 0 ? (
              <Empty text="No matching doctors found in this facility." />
            ) : (
              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-white/[0.06] bg-[#0B0E14]/60 text-xs uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3.5">Doctor</th>
                      <th className="px-4 py-3.5">Doctor Code</th>
                      <th className="px-4 py-3.5">License Reg No.</th>
                      <th className="px-4 py-3.5">Specialization</th>
                      <th className="px-4 py-3.5">Contact</th>
                      <th className="px-4 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.06]">
                    {doctors.map((d) => (
                      <tr
                        key={d.doctorCode}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-4 py-4 font-semibold text-white">
                          Dr. {d.fullName}
                        </td>
                        <td className="px-4 py-4 font-mono text-xs font-semibold text-cyan-400">
                          {d.doctorCode}
                        </td>
                        <td className="px-4 py-4 font-mono text-xs text-slate-300">
                          {d.medicalRegistrationNumber}
                        </td>
                        <td className="px-4 py-4 text-sm text-slate-300">
                          {d.specialization}
                        </td>
                        <td className="px-4 py-4 text-xs">
                          <p className="font-mono text-slate-300">{d.phone}</p>
                          {d.email && (
                            <p className="mt-0.5 text-slate-500">{d.email}</p>
                          )}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => void view(d.doctorCode)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 glow-cyan-sm"
                          >
                            <Eye size={13} />
                            View
                          </button>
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

      {(detailsLoading || doctor || detailsError) && (
        <Modal
          doctor={doctor}
          loading={detailsLoading}
          error={detailsError}
          close={close}
        />
      )}
    </div>
  );
}

function Modal({
  doctor,
  loading,
  error,
  close,
}: {
  doctor: HospitalDoctorDetails | null;
  loading: boolean;
  error: string;
  close: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-2xl border border-white/[0.1] bg-[#131722] text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#0E121B]/80 px-6 py-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
              Physician Credentials
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              {doctor?.fullName ? `Dr. ${doctor.fullName}` : "Doctor Details"}
            </h2>
          </div>

          <button
            type="button"
            onClick={close}
            aria-label="Close doctor details"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-8 text-center text-slate-400">
              <div className="mx-auto mb-2 h-6 w-6 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
              <p className="text-xs">Loading doctor details...</p>
            </div>
          ) : error ? (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
              {error}
            </p>
          ) : (
            doctor && (
              <dl className="grid gap-4 sm:grid-cols-2">
                <Detail label="Doctor Code" value={doctor.doctorCode} isMono />
                <Detail
                  label="Registration License"
                  value={doctor.medicalRegistrationNumber}
                  isMono
                />
                <Detail label="Specialization" value={doctor.specialization} />
                <Detail label="Phone Number" value={doctor.phone} isMono />
                <Detail
                  label="Email Address"
                  value={doctor.email || "Not provided"}
                />
              </dl>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
  isMono = false,
}: {
  label: string;
  value: string;
  isMono?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-[#0E121B] p-3.5">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </dt>
      <dd
        className={`mt-1 break-words text-sm font-medium text-white ${
          isMono ? "font-mono text-cyan-300" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function Loading({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
      <div className="flex items-center gap-3">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
        <span>{label}</span>
      </div>
    </div>
  );
}

function Error({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] p-6 text-rose-400">
      {text}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="mt-6 rounded-xl border border-white/[0.06] bg-[#0E121B] p-6 text-center text-xs text-slate-400">
      {text}
    </p>
  );
}
