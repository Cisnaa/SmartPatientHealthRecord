import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  User,
  Check,
  X,
  CheckCircle2,
  CalendarCheck,
  FilePlus,
  AlertCircle,
  FolderOpen,
  XCircle,
} from "lucide-react";
import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import { getDoctorProfile, type DoctorProfile } from "../services/doctorService";
import {
  appointmentService,
  type AppointmentItem,
  type ConsultationFromAppointmentPayload,
} from "../services/appointmentService";

export default function DoctorAppointments() {
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("All");

  // Consultation Modal State
  const [consultationModalApp, setConsultationModalApp] = useState<AppointmentItem | null>(null);
  const [diagnosis, setDiagnosis] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [notes, setNotes] = useState("");
  const [consultationLoading, setConsultationLoading] = useState(false);
  const [consultationError, setConsultationError] = useState<string | null>(null);
  const [consultationSuccess, setConsultationSuccess] = useState<string | null>(null);

  useEffect(() => {
    getDoctorProfile()
      .then((res) => setDoctor(res.data))
      .catch(() => console.error("Could not fetch doctor profile"));
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await appointmentService.getDoctorAppointments();
      setAppointments(data);
    } catch {
      setError("Unable to load doctor appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await appointmentService.updateAppointmentStatus(id, status);
      setAppointments((prev) =>
        prev.map((a) => (a.appointmentId === id ? { ...a, status: status as any } : a))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || `Failed to update status to ${status}.`);
    }
  };

  const handleOpenConsultationModal = (app: AppointmentItem) => {
    setConsultationModalApp(app);
    setDiagnosis("");
    setSymptoms("");
    setNotes(`Consultation for appointment on ${app.appointmentDate} at ${app.appointmentTime}.\nReason: ${app.reason}`);
    setConsultationError(null);
    setConsultationSuccess(null);
  };

  const handleConsultationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultationModalApp) return;

    if (!diagnosis.trim() || !symptoms.trim()) {
      setConsultationError("Diagnosis and Symptoms are required.");
      return;
    }

    try {
      setConsultationLoading(true);
      setConsultationError(null);
      const payload: ConsultationFromAppointmentPayload = {
        diagnosis: diagnosis.trim(),
        symptoms: symptoms.trim(),
        notes: notes.trim(),
      };

      const result = await appointmentService.createConsultation(
        consultationModalApp.appointmentId,
        payload
      );

      setConsultationSuccess("Consultation record created successfully!");
      setAppointments((prev) =>
        prev.map((a) =>
          a.appointmentId === consultationModalApp.appointmentId
            ? { ...a, medicalRecordId: result.medicalRecordId, status: "Completed" }
            : a
        )
      );

      setTimeout(() => {
        setConsultationModalApp(null);
        setConsultationSuccess(null);
      }, 1500);
    } catch (err: any) {
      setConsultationError(err.response?.data?.message || "Failed to create consultation.");
    } finally {
      setConsultationLoading(false);
    }
  };

  const pendingRequests = useMemo(
    () => appointments.filter((a) => a.status === "Pending"),
    [appointments]
  );

  const upcomingAppointments = useMemo(
    () => appointments.filter((a) => a.status === "Confirmed"),
    [appointments]
  );

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (filter === "All") return true;
      if (filter === "Requests") return a.status === "Pending";
      if (filter === "Upcoming") return a.status === "Confirmed";
      if (filter === "Completed") return a.status === "Completed";
      if (filter === "Cancelled/Rejected")
        return a.status === "Cancelled" || a.status === "Rejected";
      return true;
    });
  }, [appointments, filter]);

  const getStatusBadge = (status: AppointmentItem["status"]) => {
    switch (status) {
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20">
            <Clock size={12} /> Pending Request
          </span>
        );
      case "Confirmed":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-700/10">
            <CalendarCheck size={12} /> Confirmed
          </span>
        );
      case "Completed":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            <CheckCircle2 size={12} /> Completed
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-600/10">
            <XCircle size={12} /> Rejected
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-500/10">
            <XCircle size={12} /> Cancelled
          </span>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      <DoctorSidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        {doctor && <DoctorTopBar doctor={doctor} />}

        <main className="p-6 md:p-8">
          <div className="mx-auto max-w-6xl space-y-8">
            {/* Header */}
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                Appointment Management
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Review patient consultation requests, manage schedule, and convert visits to medical records.
              </p>
            </div>

            {/* Quick Stats Banner */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
                    Pending Requests
                  </span>
                  <Clock className="h-5 w-5 text-amber-600" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-amber-900">
                  {pendingRequests.length}
                </p>
                <p className="mt-1 text-xs text-amber-700">Awaiting your approval</p>
              </div>

              <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-800 uppercase tracking-wider">
                    Upcoming Confirmed
                  </span>
                  <CalendarCheck className="h-5 w-5 text-blue-600" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-blue-900">
                  {upcomingAppointments.length}
                </p>
                <p className="mt-1 text-xs text-blue-700">Scheduled patient visits</p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                    Completed Visits
                  </span>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="mt-2 text-3xl font-extrabold text-emerald-900">
                  {appointments.filter((a) => a.status === "Completed").length}
                </p>
                <p className="mt-1 text-xs text-emerald-700">Consultations logged</p>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
              {["All", "Requests", "Upcoming", "Completed", "Cancelled/Rejected"].map((tab) => {
                const count =
                  tab === "All"
                    ? appointments.length
                    : tab === "Requests"
                    ? pendingRequests.length
                    : tab === "Upcoming"
                    ? upcomingAppointments.length
                    : tab === "Completed"
                    ? appointments.filter((a) => a.status === "Completed").length
                    : appointments.filter((a) => a.status === "Cancelled" || a.status === "Rejected").length;

                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                      filter === tab
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        filter === tab ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* List */}
            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400">
                <Calendar className="mx-auto h-8 w-8 animate-bounce text-emerald-500" />
                <p className="mt-3 text-sm">Loading appointments...</p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
                <p>{error}</p>
                <button
                  onClick={fetchAppointments}
                  className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Retry
                </button>
              </div>
            ) : filteredAppointments.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                <CheckCircle2 className="mx-auto h-12 w-12 text-slate-300" />
                <h3 className="mt-3 text-base font-semibold text-slate-800">
                  No appointments found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  No appointments currently match this filter.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAppointments.map((app) => (
                  <div
                    key={app.appointmentId}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md md:flex-row md:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 font-bold text-slate-700">
                          <User size={20} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900">
                              {app.patientName}
                            </h3>
                            <span className="text-xs text-slate-400">
                              ({app.patientCode})
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            Requested {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>

                        <div>{getStatusBadge(app.status)}</div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                          <Calendar size={14} className="text-slate-400" />
                          {new Date(app.appointmentDate).toLocaleDateString(undefined, {
                            dateStyle: "full",
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                          <Clock size={14} className="text-slate-400" />
                          {app.appointmentTime}
                        </span>
                      </div>

                      <div className="rounded-xl bg-slate-50 px-3.5 py-2 text-xs text-slate-700 max-w-xl">
                        <span className="font-semibold text-slate-900">Reason: </span>
                        {app.reason}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 md:mt-0 md:border-t-0 md:pt-0">
                      {app.status === "Pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(app.appointmentId, "Confirmed")}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                          >
                            <Check size={14} /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(app.appointmentId, "Rejected")}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <X size={14} /> Reject
                          </button>
                        </>
                      )}

                      {app.status === "Confirmed" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(app.appointmentId, "Completed")}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                          >
                            <CheckCircle2 size={14} /> Mark Completed
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(app.appointmentId, "Cancelled")}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                          >
                            <X size={14} /> Cancel
                          </button>
                        </>
                      )}

                      {app.status === "Completed" && (
                        <div className="flex items-center gap-2">
                          {!app.medicalRecordId ? (
                            <button
                              type="button"
                              onClick={() => handleOpenConsultationModal(app)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
                            >
                              <FilePlus size={14} /> Create Consultation
                            </button>
                          ) : (
                            <Link
                              to="/doctor/medical-records"
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20 hover:bg-emerald-100"
                            >
                              <FolderOpen size={14} /> View Medical Record
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Create Consultation Modal */}
      {consultationModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
              <div className="flex items-center gap-2">
                <FilePlus className="h-5 w-5 text-indigo-600" />
                <div>
                  <h3 className="font-bold text-slate-900">Create Consultation Record</h3>
                  <p className="text-xs text-slate-500">
                    Patient: {consultationModalApp.patientName} ({consultationModalApp.patientCode})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConsultationModalApp(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleConsultationSubmit} className="p-6 space-y-4">
              {consultationError && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{consultationError}</span>
                </div>
              )}

              {consultationSuccess && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>{consultationSuccess}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Diagnosis *
                </label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Acute Upper Respiratory Infection, Type 2 Diabetes Follow-up..."
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Symptoms *
                </label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Fever, cough for 3 days, mild fatigue..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Clinical Notes & Treatment Plan
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter medical observations, treatment recommendations, or follow-up notes..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setConsultationModalApp(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={consultationLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                >
                  {consultationLoading ? "Saving..." : "Save Medical Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
