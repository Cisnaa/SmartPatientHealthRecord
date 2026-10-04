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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-400 border border-amber-500/25 glow-amber-sm">
            <Clock size={12} /> Pending Request
          </span>
        );
      case "Confirmed":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 px-2.5 py-1 text-xs font-semibold text-sky-400 border border-sky-500/25 glow-cyan-sm">
            <CalendarCheck size={12} /> Confirmed
          </span>
        );
      case "Completed":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/25 glow-emerald-sm">
            <CheckCircle2 size={12} /> Completed
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-400 border border-rose-500/25 glow-rose-sm">
            <XCircle size={12} /> Rejected
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800/80 px-2.5 py-1 text-xs font-semibold text-slate-400 border border-white/[0.08]">
            <XCircle size={12} /> Cancelled
          </span>
        );
    }
  };

  return (
    <div className="flex h-screen bg-ambient-canvas text-slate-100">
      <DoctorSidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        {doctor && <DoctorTopBar doctor={doctor} />}

        <main className="p-6 md:p-8">
          <div className="mx-auto max-w-6xl space-y-8">
            {/* Header */}
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">
                Appointment Management
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Review patient consultation requests, manage schedule, and convert visits to medical records.
              </p>
            </div>

            {/* Quick Stats Banner */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-amber-500/25 bg-[#131722] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider font-mono">
                    Pending Requests
                  </span>
                  <Clock className="h-5 w-5 text-amber-400" />
                </div>
                <p className="mt-2 text-3xl font-black text-white">
                  {pendingRequests.length}
                </p>
                <p className="mt-1 text-xs text-slate-400">Awaiting your approval</p>
              </div>

              <div className="rounded-2xl border border-sky-500/25 bg-[#131722] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider font-mono">
                    Upcoming Confirmed
                  </span>
                  <CalendarCheck className="h-5 w-5 text-sky-400" />
                </div>
                <p className="mt-2 text-3xl font-black text-white">
                  {upcomingAppointments.length}
                </p>
                <p className="mt-1 text-xs text-slate-400">Scheduled patient visits</p>
              </div>

              <div className="rounded-2xl border border-emerald-500/25 bg-[#131722] p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider font-mono">
                    Completed Visits
                  </span>
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                </div>
                <p className="mt-2 text-3xl font-black text-white">
                  {appointments.filter((a) => a.status === "Completed").length}
                </p>
                <p className="mt-1 text-xs text-slate-400">Consultations logged</p>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-3">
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
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                      filter === tab
                        ? "bg-emerald-600 text-white shadow-md glow-emerald-sm"
                        : "bg-[#131722] text-slate-400 border border-white/[0.08] hover:bg-white/[0.03] hover:text-white"
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        filter === tab ? "bg-emerald-700 text-white" : "bg-[#0E121B] text-slate-400"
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
              <div className="rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center text-slate-400">
                <Calendar className="mx-auto h-8 w-8 animate-bounce text-emerald-400" />
                <p className="mt-3 text-xs">Loading appointments...</p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-500/25 bg-rose-950/20 p-6 text-center text-rose-300">
                <p className="text-xs">{error}</p>
                <button
                  onClick={fetchAppointments}
                  className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-rose-500 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : filteredAppointments.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center shadow-sm">
                <CheckCircle2 className="mx-auto h-12 w-12 text-slate-600" />
                <h3 className="mt-3 text-base font-bold text-white">
                  No appointments found
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  No appointments currently match this filter.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredAppointments.map((app) => (
                  <div
                    key={app.appointmentId}
                    className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#131722] p-5 shadow-sm transition hover:border-emerald-500/30 hover:bg-[#161B28] md:flex-row md:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold glow-emerald-sm">
                          <User size={18} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-white">
                              {app.patientName}
                            </h3>
                            <span className="text-xs font-mono text-slate-400">
                              ({app.patientCode})
                            </span>
                          </div>
                          <p className="text-xs text-slate-400">
                            Requested {new Date(app.createdAt).toLocaleDateString()}
                          </p>
                        </div>

                        <div>{getStatusBadge(app.status)}</div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1 font-mono">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                          <Calendar size={14} className="text-emerald-400" />
                          {new Date(app.appointmentDate).toLocaleDateString(undefined, {
                            dateStyle: "full",
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                          <Clock size={14} className="text-sky-400" />
                          {app.appointmentTime}
                        </span>
                      </div>

                      <div className="rounded-xl border border-white/[0.05] bg-[#0E121B] px-3.5 py-2 text-xs text-slate-300 max-w-xl">
                        <span className="font-bold text-white">Reason: </span>
                        {app.reason}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.05] pt-3 md:mt-0 md:border-t-0 md:pt-0">
                      {app.status === "Pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(app.appointmentId, "Confirmed")}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-md glow-emerald-sm hover:bg-emerald-500 transition cursor-pointer"
                          >
                            <Check size={14} /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(app.appointmentId, "Rejected")}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/10 border border-rose-500/25 px-3.5 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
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
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-md glow-emerald-sm hover:bg-emerald-500 transition cursor-pointer"
                          >
                            <CheckCircle2 size={14} /> Mark Completed
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(app.appointmentId, "Cancelled")}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#0E121B] px-3.5 py-2 text-xs font-semibold text-slate-400 hover:bg-white/[0.04] hover:text-white transition cursor-pointer"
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
                              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-md glow-emerald-sm hover:from-emerald-500 hover:to-teal-500 transition cursor-pointer"
                            >
                              <FilePlus size={14} /> Create Consultation
                            </button>
                          ) : (
                            <Link
                              to="/doctor/medical-records"
                              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-2xl border border-white/[0.1] bg-[#121622] text-slate-100 shadow-2xl overflow-hidden animate-fadeIn">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0E121B] px-6 py-4">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 glow-emerald-sm">
                  <FilePlus className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-bold text-white">Create Consultation Record</h3>
                  <p className="text-xs text-slate-400">
                    Patient: <span className="text-emerald-400 font-semibold">{consultationModalApp.patientName}</span> ({consultationModalApp.patientCode})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConsultationModalApp(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.05] hover:text-white transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleConsultationSubmit} className="p-6 space-y-4">
              {consultationError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/25 bg-rose-950/20 p-3 text-xs text-rose-300">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{consultationError}</span>
                </div>
              )}

              {consultationSuccess && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/20 p-3 text-xs text-emerald-300">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>{consultationSuccess}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
                  Diagnosis *
                </label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Acute Upper Respiratory Infection, Type 2 Diabetes Follow-up..."
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-0"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
                  Symptoms *
                </label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Fever, cough for 3 days, mild fatigue..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-0"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">
                  Clinical Notes &amp; Treatment Plan
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Enter medical observations, treatment recommendations, or follow-up notes..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-0"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setConsultationModalApp(null)}
                  className="rounded-xl border border-white/[0.1] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/[0.05] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={consultationLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2 text-xs font-bold text-white shadow-md glow-emerald-sm hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 transition cursor-pointer"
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
