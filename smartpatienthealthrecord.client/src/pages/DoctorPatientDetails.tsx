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
    return <div className="p-10 text-red-700">{error}</div>;
  }

  if (!doctor || !patient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading patient...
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
    <div className="flex min-h-screen bg-slate-100">
      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-6xl p-5 md:p-8">
          <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-emerald-600">
                PATIENT OVERVIEW
              </p>

              <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                {patient.fullName}
              </h1>

              <p className="mt-2 text-slate-500">
                PT-{patient.patientId} · {patient.gender} ·{" "}
                {calculateAge(patient.dob)} years · {patient.bloodGroup}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/doctor/patients/${patient.patientId}/trends`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <TrendingUp size={18} />
                Health Trends
              </Link>
              <Link
                to={`/doctor/medical-records?patientId=${patient.patientId}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <FolderOpen size={18} />
                View Medical Records
              </Link>
              <Link
                to={`/doctor/medical-records?patientId=${patient.patientId}&action=upload`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Upload size={18} />
                Upload Medical Document
              </Link>
            </div>
          </section>

          {error && (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Patient information */}
          <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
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
          <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Medical History
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Consultations recorded for this patient.
                </p>
              </div>

              <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
                {records.length}{" "}
                {records.length === 1 ? "record" : "records"}
              </span>
            </div>

            {records.length === 0 ? (
              <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                No medical records available for this patient.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {records.map((record) => (
                  <article
                    key={record.medicalRecordId}
                    className="rounded-xl border border-slate-100 p-4"
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row">
                      <p className="font-semibold text-slate-800">
                        {record.diagnosis}
                      </p>

                      <p className="text-sm text-slate-500">
                        {new Date(record.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <p className="mt-2 text-sm text-slate-600">
                      {record.symptoms || "No symptoms recorded"}
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      {record.notes || "No notes provided"}
                    </p>

                    <p className="mt-2 text-xs text-slate-400">
                      Dr. {record.doctorName}
                    </p>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
              <p className="text-sm text-slate-600">
                Create a new consultation, upload medical documents, run OCR,
                and view test results or the AI summary in the{" "}
                <Link
                  to={`/doctor/medical-records?patientId=${patient.patientId}`}
                  className="font-semibold text-emerald-700 hover:underline"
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
    <div className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "-"}
        </p>
      </div>
    </div>
  );
}