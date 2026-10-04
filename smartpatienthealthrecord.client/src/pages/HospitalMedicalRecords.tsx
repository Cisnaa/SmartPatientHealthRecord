import { useEffect, useState } from "react";
import { Eye, FileText, Search, X } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import {
  getHospitalMedicalRecordDetails,
  getHospitalMedicalRecords,
  getHospitalProfile,
  type HospitalMedicalRecord,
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

export default function HospitalMedicalRecords() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [records, setRecords] = useState<HospitalMedicalRecord[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<HospitalMedicalRecord | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const closeDetails = () => {
    setRecord(null);
    setDetailsError("");
    setDetailsLoading(false);
  };

  useEffect(() => {
    getHospitalProfile()
      .then((response) => setHospital(response.data))
      .catch(() => setError("Unable to load hospital information."));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setLoading(true);
      getHospitalMedicalRecords(query)
        .then((response) => {
          setRecords(response.data);
          setError("");
        })
        .catch(() => setError("Unable to load hospital medical records."))
        .finally(() => setLoading(false));
    }, 250);

    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDetails();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const viewRecord = async (medicalRecordId: number) => {
    setDetailsLoading(true);
    setDetailsError("");
    setRecord(null);
    try {
      setRecord((await getHospitalMedicalRecordDetails(medicalRecordId)).data);
    } catch {
      setDetailsError("Unable to load medical record details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  if (!hospital && !error) return <Loading label="Loading medical records..." />;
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
            Clinical Registry
          </div>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Hospital Medical Records
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Consultations and clinical diagnoses recorded across departments at {hospital.hospitalName}.
          </p>

          <section className="mt-7 rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                  <FileText size={22} />
                </span>

                <div>
                  <h2 className="font-bold text-white text-lg">
                    Clinical Archive
                  </h2>
                  <p className="text-xs text-slate-400">
                    {loading
                      ? "Loading..."
                      : `${records.length} record${records.length === 1 ? "" : "s"} archived`}
                  </p>
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-slate-400 focus-within:border-cyan-500/50 transition">
                <Search size={16} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Patient, doctor, ID, diagnosis..."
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
                <p className="text-xs">Loading clinical records...</p>
              </div>
            ) : records.length === 0 ? (
              <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#0E121B] p-8 text-center text-xs text-slate-400">
                No hospital medical records available matching your search.
              </div>
            ) : (
              <RecordsTable records={records} viewRecord={viewRecord} />
            )}
          </section>
        </main>
      </div>

      {(detailsLoading || record || detailsError) && (
        <DetailsModal
          record={record}
          loading={detailsLoading}
          error={detailsError}
          close={closeDetails}
        />
      )}
    </div>
  );
}

function RecordsTable({
  records,
  viewRecord,
}: {
  records: HospitalMedicalRecord[];
  viewRecord: (id: number) => void;
}) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-white/[0.06] bg-[#0B0E14]/60 text-xs uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-4 py-3.5">Patient</th>
            <th className="px-4 py-3.5">Patient ID</th>
            <th className="px-4 py-3.5">Attending Doctor</th>
            <th className="px-4 py-3.5">Doctor ID</th>
            <th className="px-4 py-3.5">Primary Diagnosis</th>
            <th className="px-4 py-3.5">Date</th>
            <th className="px-4 py-3.5 text-right">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-white/[0.06]">
          {records.map((item) => (
            <tr
              key={item.medicalRecordId}
              className="transition-colors hover:bg-white/[0.02]"
            >
              <td className="px-4 py-4 font-semibold text-white">
                {item.patientName}
              </td>
              <td className="px-4 py-4 font-mono text-xs font-semibold text-cyan-400">
                {item.patientCode}
              </td>
              <td className="px-4 py-4 text-sm text-slate-300">
                Dr. {item.doctorName}
              </td>
              <td className="px-4 py-4 font-mono text-xs text-slate-400">
                {item.doctorCode}
              </td>
              <td className="px-4 py-4 font-medium text-slate-200">
                {item.diagnosis}
              </td>
              <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-slate-400">
                {formatDate(item.createdAt)}
              </td>
              <td className="px-4 py-4 text-right">
                <button
                  type="button"
                  onClick={() => void viewRecord(item.medicalRecordId)}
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
  );
}

function DetailsModal({
  record,
  loading,
  error,
  close,
}: {
  record: HospitalMedicalRecord | null;
  loading: boolean;
  error: string;
  close: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="medical-record-details-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl border border-white/[0.1] bg-[#131722] text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#0E121B]/80 px-6 py-4">
          <div>
            <p className="text-xs font-semibold tracking-wider text-cyan-400 uppercase">
              Clinical Consultation Details
            </p>
            <h2
              id="medical-record-details-title"
              className="mt-1 text-xl font-bold text-white"
            >
              {record?.patientName ? `Patient: ${record.patientName}` : "Medical Record"}
            </h2>
          </div>

          <button
            type="button"
            onClick={close}
            aria-label="Close medical record details"
            className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="py-8 text-center text-slate-400">
              <div className="mx-auto mb-2 h-6 w-6 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
              <p className="text-xs">Loading consultation details...</p>
            </div>
          ) : error ? (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
              {error}
            </p>
          ) : (
            record && (
              <dl className="grid gap-4 sm:grid-cols-2">
                <Detail label="Patient Name" value={record.patientName} />
                <Detail label="Patient ID" value={record.patientCode} isMono />
                <Detail label="Attending Doctor" value={`Dr. ${record.doctorName}`} />
                <Detail label="Doctor Code" value={record.doctorCode} isMono />
                <Detail label="Primary Diagnosis" value={record.diagnosis} />
                <Detail label="Consultation Date" value={formatDate(record.createdAt)} isMono />
                <Detail
                  label="Reported Symptoms"
                  value={record.symptoms || "Not recorded"}
                  full
                />
                <Detail
                  label="Physician Clinical Notes"
                  value={record.notes || "Not recorded"}
                  full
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
  full = false,
  isMono = false,
}: {
  label: string;
  value: string;
  full?: boolean;
  isMono?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border border-white/[0.06] bg-[#0E121B] p-3.5 ${
        full ? "sm:col-span-2" : ""
      }`}
    >
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </dt>
      <dd
        className={`mt-1 whitespace-pre-wrap break-words text-sm font-medium text-white ${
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
