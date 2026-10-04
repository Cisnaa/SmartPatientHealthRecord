import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Calendar,
  Droplets,
  FolderOpen,
  MapPin,
  Phone,
  TrendingUp,
  Upload,
  User,
} from "lucide-react";
import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import {
  getDoctorPatient,
  getDoctorProfile,
  type DoctorPatient,
  type DoctorProfile,
} from "../services/doctorService";
import {
  getPatientMedicalRecords,
  type MedicalRecord,
} from "../services/medicalRecordService";

export default function DoctorPatientDetails() {
  const { id } = useParams();
  const patientId = Number(id);

  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [patient, setPatient] = useState<DoctorPatient | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [doctorResponse, patientResponse, recordsResponse] =
        await Promise.all([
          getDoctorProfile(),
          getDoctorPatient(patientId),
          getPatientMedicalRecords(patientId),
        ]);

      setDoctor(doctorResponse.data);
      setPatient(patientResponse.data);
      setRecords(recordsResponse.data);
    } catch {
      setError("Unable to load patient information.");
    }
  }, [patientId]);

  useEffect(() => {
    if (patientId) {
      load();
    } else {
      setError("Invalid patient ID.");
    }
  }, [patientId, load]);

  if (error && !doctor) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] p-10 text-rose-400">
        {error}
      </div>
    );
  }

  if (!doctor || !patient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <span>Loading patient profile...</span>
        </div>
      </div>
    );
  }

  const calculateAge = (dob?: string) => {
    if (!dob) return "-";

    const birthDate = new Date(dob);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  return (
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-cyan-500/5 blur-[140px]" />

      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-6xl p-5 md:p-8">
          <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 tracking-wider uppercase mb-2">
                Patient Overview
              </div>

              <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
                {patient.fullName}
              </h1>

              <p className="mt-2 text-sm text-slate-400 font-mono">
                PT-{patient.patientId} · {patient.gender || "—"} ·{" "}
                {calculateAge(patient.dob)} yrs · {patient.bloodGroup || "—"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/doctor/patients/${patient.patientId}/trends`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-4 py-2.5 text-xs font-semibold text-indigo-300 shadow-sm transition hover:bg-indigo-500/25"
              >
                <TrendingUp size={16} />
                Health Trends
              </Link>
              <Link
                to={`/doctor/medical-records?patientId=${patient.patientId}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 glow-emerald-sm"
              >
                <FolderOpen size={16} />
                View Medical Records
              </Link>
              <Link
                to={`/doctor/medical-records?patientId=${patient.patientId}&action=upload`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#131722] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-white/[0.25]"
              >
                <Upload size={16} />
                Upload Document
              </Link>
            </div>
          </section>

          {error && (
            <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
              {error}
            </p>
          )}

          {/* Patient information */}
          <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white">
              Patient Information
            </h2>

            <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <InfoItem
                icon={<User size={18} />}
                label="Full Name"
                value={patient.fullName}
              />

              <InfoItem
                icon={<User size={18} />}
                label="Gender"
                value={patient.gender}
              />

              <InfoItem
                icon={<Calendar size={18} />}
                label="Age"
                value={String(calculateAge(patient.dob))}
              />

              <InfoItem
                icon={<Droplets size={18} />}
                label="Blood Group"
                value={patient.bloodGroup}
              />

              <InfoItem
                icon={<Phone size={18} />}
                label="Phone"
                value={patient.phone}
              />

              <InfoItem
                icon={<MapPin size={18} />}
                label="Patient Code"
                value={`PT-${patient.patientId}`}
              />
            </div>
          </section>

          {/* Medical history */}
          <section className="mt-6 rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Medical History
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Consultations recorded for this patient.
                </p>
              </div>

              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                {records.length}{" "}
                {records.length === 1 ? "record" : "records"}
              </span>
            </div>

            {records.length === 0 ? (
              <p className="mt-5 rounded-xl border border-white/[0.06] bg-[#0E121B] p-4 text-sm text-slate-400">
                No medical records available for this patient.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {records.map((record) => (
                  <article
                    key={record.medicalRecordId}
                    className="rounded-xl border border-white/[0.06] bg-[#0E121B] p-4 transition-colors hover:border-white/[0.12]"
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row">
                      <p className="font-semibold text-white">
                        {record.diagnosis}
                      </p>

                      <p className="text-xs text-slate-500 font-mono">
                        {new Date(record.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <p className="mt-2 text-sm text-slate-300">
                      {record.symptoms || "No symptoms recorded"}
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      {record.notes || "No notes provided"}
                    </p>

                    <p className="mt-2 text-xs text-emerald-400/90 font-medium">
                      Dr. {record.doctorName}
                    </p>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
              <p className="text-sm text-slate-300">
                Create a new consultation, upload medical documents, run OCR,
                and view test results or the AI summary in the{" "}
                <Link
                  to={`/doctor/medical-records?patientId=${patient.patientId}`}
                  className="font-semibold text-emerald-400 hover:underline"
                >
                  Medical Records workflow
                </Link>
                .
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
}) {
  return (
    <div className="flex gap-3 rounded-xl border border-white/[0.08] bg-[#0E121B] p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 shadow-sm">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-white">
          {value || "—"}
        </p>
      </div>
    </div>
  );
}