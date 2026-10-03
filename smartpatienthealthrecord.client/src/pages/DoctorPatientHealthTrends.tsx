import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, FolderOpen, User } from "lucide-react";
import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import HealthTrendsView from "../components/HealthTrendsView";
import {
  getDoctorPatient,
  getDoctorProfile,
  type DoctorPatient,
  type DoctorProfile,
} from "../services/doctorService";

export default function DoctorPatientHealthTrends() {
  const { id } = useParams<{ id: string }>();
  const patientId = Number(id);
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [patient, setPatient] = useState<DoctorPatient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPatientData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [doctorRes, patientRes] = await Promise.all([
        getDoctorProfile(),
        getDoctorPatient(patientId),
      ]);

      setDoctor(doctorRes.data);
      setPatient(patientRes.data);
    } catch (err: unknown) {
      console.error("Failed to load patient or doctor details:", err);
      setError("Unable to load patient information.");
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    if (patientId) {
      loadPatientData();
    } else {
      setError("Invalid patient ID.");
      setLoading(false);
    }
  }, [patientId, loadPatientData]);

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <DoctorSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        {doctor && <DoctorTopBar doctor={doctor} />}

        <main className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 md:p-8">
          {/* Breadcrumb & Navigation Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50 cursor-pointer"
              >
                <ArrowLeft size={15} />
                <span>Back</span>
              </button>

              {patient && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Link
                    to="/doctor/patients"
                    className="hover:text-indigo-600 transition"
                  >
                    Patients
                  </Link>
                  <span>/</span>
                  <Link
                    to={`/doctor/patients/${patient.patientId}`}
                    className="font-medium text-slate-700 hover:text-indigo-600 transition"
                  >
                    {patient.fullName} (PT-{patient.patientId})
                  </Link>
                  <span>/</span>
                  <span className="font-semibold text-indigo-700">Health Trends</span>
                </div>
              )}
            </div>

            {patient && (
              <div className="flex items-center gap-2">
                <Link
                  to={`/doctor/patients/${patient.patientId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                >
                  <User size={14} />
                  <span>Patient Profile</span>
                </Link>
                <Link
                  to={`/doctor/medical-records?patientId=${patient.patientId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                >
                  <FolderOpen size={14} />
                  <span>Medical Records</span>
                </Link>
              </div>
            )}
          </div>

          {loading && !patient && (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
              <div className="h-8 w-8 animate-spin rounded-full border-3 border-indigo-200 border-t-indigo-600" />
              <p className="mt-4 text-sm font-semibold text-slate-700">
                Loading patient information...
              </p>
            </div>
          )}

          {error && !patient && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-8 text-center shadow-xs">
              <AlertCircle size={32} className="mx-auto text-rose-600" />
              <h2 className="mt-3 text-base font-bold text-rose-900">{error}</h2>
              <button
                type="button"
                onClick={() => navigate("/doctor/patients")}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
              >
                Back to Patients
              </button>
            </div>
          )}

          {patientId > 0 && (
            <HealthTrendsView
              mode="doctor"
              patientId={patientId}
              patientName={patient?.fullName}
              patientCode={patient ? `PT-${patient.patientId}` : undefined}
              onBack={() => navigate(-1)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
