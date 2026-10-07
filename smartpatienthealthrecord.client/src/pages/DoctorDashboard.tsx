import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  FilePlus2,
  FileText,
  FolderOpen,
  RefreshCw,
  Search,
  Stethoscope,
  Users,
} from "lucide-react";
import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import RoleStatCard from "../components/RoleStatCard";
import {
  getDoctorDashboard,
  getDoctorProfile,
  type DoctorDashboardData,
  type DoctorProfile,
} from "../services/doctorService";
import {
  appointmentService,
  isAppointmentUpcoming,
  type AppointmentItem,
} from "../services/appointmentService";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(value));

export default function DoctorDashboard() {
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [dashboard, setDashboard] = useState<DoctorDashboardData | null>(
    null
  );
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [error, setError] = useState("");

  const refreshAppointments = () => {
    appointmentService
      .getDoctorAppointments()
      .then((data) => setAppointments(data))
      .catch(() => {});
  };

  useEffect(() => {
    Promise.all([
      getDoctorProfile(),
      getDoctorDashboard(),
      appointmentService.getDoctorAppointments(),
    ])
      .then(([profile, data, apps]) => {
        setDoctor(profile.data);
        setDashboard(data.data);
        setAppointments(apps);
      })
      .catch(() => setError("Unable to load doctor dashboard."));
  }, []);

  const handleAcceptAppointment = async (id: number) => {
    try {
      await appointmentService.updateAppointmentStatus(id, "Confirmed");
      refreshAppointments();
    } catch {
      alert("Failed to confirm appointment.");
    }
  };

  const handleRejectAppointment = async (id: number) => {
    try {
      await appointmentService.updateAppointmentStatus(id, "Rejected");
      refreshAppointments();
    } catch {
      alert("Failed to reject appointment.");
    }
  };

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-rose-400">
        {error}
      </div>
    );
  }

  if (!doctor || !dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
        Loading clinical workspace...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-7xl p-5 md:p-8 space-y-6">
          {/* Welcome Header */}
          <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-sm">
            <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-400 font-mono uppercase tracking-wider glow-emerald-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Clinical Workspace Active
                </div>

                <h1 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight text-white">
                  Welcome, Dr. {doctor.fullName}
                </h1>

                <p className="mt-1 text-xs sm:text-sm text-slate-400">
                  {doctor.specialization} · Code: <span className="font-mono text-emerald-400">{doctor.doctorCode}</span> · Reg: {doctor.medicalRegistrationNumber}
                  {doctor.hospitalName ? ` · ${doctor.hospitalName}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to="/doctor/medical-records"
                  className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-md glow-emerald-sm hover:from-emerald-500 hover:to-teal-500 transition cursor-pointer flex items-center gap-2"
                >
                  <FilePlus2 size={15} />
                  <span>New Consultation</span>
                </Link>
              </div>
            </div>
          </section>

          {/* Quick actions */}
          <section className="grid gap-4 sm:grid-cols-3">
            <QuickAction
              to="/doctor/patients"
              icon={<Search size={18} />}
              title="Find Patient"
              detail="Search by name, code or phone"
            />

            <QuickAction
              to="/doctor/medical-records"
              icon={<FolderOpen size={18} />}
              title="Medical Records"
              detail="Open the clinical records archive"
            />

            <QuickAction
              to="/doctor/medical-records"
              icon={<FilePlus2 size={18} />}
              title="Upload Document & OCR"
              detail="Upload and extract lab biomarker panels"
            />
          </section>

          {/* Real statistics */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <RoleStatCard
              title="Active Patients"
              value={dashboard.activePatients}
              detail="Patients with your recorded care"
              icon={Users}
              tone="emerald"
            />

            <RoleStatCard
              title="Total Medical Records"
              value={dashboard.totalRecords}
              detail="Consultations you have recorded"
              icon={ClipboardList}
              tone="blue"
            />

            <RoleStatCard
              title="Recent Reports"
              value={dashboard.recentReports.length}
              detail="Latest medical records available"
              icon={FileText}
              tone="indigo"
            />

            <RoleStatCard
              title="Appointments"
              value={
                appointments.filter(
                  (a) => a.status === "Pending" || a.status === "Confirmed"
                ).length
              }
              detail={`${
                appointments.filter((a) => a.status === "Pending").length
              } pending request${
                appointments.filter((a) => a.status === "Pending").length === 1
                  ? ""
                  : "s"
              }`}
              icon={CalendarDays}
              tone="emerald"
            />
          </section>

          {/* Recent reports + AI Clinical Insights */}
          <section className="grid gap-6 xl:grid-cols-3">
            <Panel
              title="Recent Medical Reports"
              className="xl:col-span-2"
            >
              {dashboard.recentReports.length ? (
                <div className="mt-3 divide-y divide-white/[0.05]">
                  {dashboard.recentReports.map((report) => (
                    <div
                      key={report.medicalRecordId}
                      className="flex items-center gap-3 py-3 hover:bg-white/[0.02] px-2 rounded-xl transition"
                    >
                      <span className="rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-2.5 glow-emerald-sm shrink-0">
                        <FileText size={16} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white truncate">
                          {report.diagnosis}
                        </p>

                        <p className="text-xs text-slate-400">
                          {report.patientName} · {formatDate(report.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty text="No reports available yet." />
              )}
            </Panel>

            <article className="rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-[#121929] via-[#0E1420] to-[#121929] p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />
              <div className="flex items-center gap-2 text-cyan-400">
                <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 glow-cyan-sm">
                  <Stethoscope size={18} />
                </span>
                <h2 className="font-bold text-white text-base">AI Clinical Insights</h2>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-300">
                Proactive intelligence synthesizes longitudinal biomarkers across OCR reports and consultations to flag abnormal trends for physician review.
              </p>

              <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Telemetry Engine Ready
                </span>
                <span>v2.4 Active</span>
              </div>
            </article>
          </section>

          {/* Pending Appointment Requests & Upcoming Appointments */}
          <section className="grid gap-6 xl:grid-cols-2">
            <Panel
              title={`Pending Appointment Requests (${
                appointments.filter((a) => a.status === "Pending").length
              })`}
            >
              {appointments.filter((a) => a.status === "Pending").length ? (
                <div className="mt-3 divide-y divide-white/[0.05]">
                  {appointments
                    .filter((a) => a.status === "Pending")
                    .slice(0, 4)
                    .map((app) => (
                      <div
                        key={app.appointmentId}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center hover:bg-white/[0.02] px-2 rounded-xl transition"
                      >
                        <div>
                          <p className="font-semibold text-white">
                            {app.patientName}{" "}
                            <span className="text-xs font-mono text-slate-400">
                              ({app.patientCode})
                            </span>
                          </p>
                          <p className="text-xs text-slate-400">
                            {formatDate(app.appointmentDate)} at {app.appointmentTime}
                          </p>
                          <p className="mt-1 text-xs text-slate-300 line-clamp-1">
                            Reason: {app.reason}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAcceptAppointment(app.appointmentId)}
                            className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 shadow-md glow-emerald-sm transition cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectAppointment(app.appointmentId)}
                            className="rounded-xl bg-rose-500/10 border border-rose-500/20 px-3.5 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <Empty text="No pending appointment requests." />
              )}
              <div className="mt-4 border-t border-white/[0.06] pt-3">
                <Link
                  to="/doctor/appointments"
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition"
                >
                  Manage all appointments →
                </Link>
              </div>
            </Panel>

            <Panel
              title={`Upcoming Appointments (${
                appointments.filter((a) => a.status === "Confirmed" && isAppointmentUpcoming(a)).length
              })`}
            >
              {appointments.filter((a) => a.status === "Confirmed" && isAppointmentUpcoming(a)).length ? (
                <div className="mt-3 divide-y divide-white/[0.05]">
                  {appointments
                    .filter((a) => a.status === "Confirmed" && isAppointmentUpcoming(a))
                    .slice(0, 4)
                    .map((app) => (
                      <div
                        key={app.appointmentId}
                        className="flex items-center justify-between gap-3 py-3.5 hover:bg-white/[0.02] px-2 rounded-xl transition"
                      >
                        <div>
                          <p className="font-semibold text-white">
                            {app.patientName}
                          </p>
                          <p className="text-xs text-slate-400">
                            {formatDate(app.appointmentDate)} · {app.appointmentTime}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-300 line-clamp-1">
                            {app.reason}
                          </p>
                        </div>

                        <span className="rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/25 px-2.5 py-1 text-xs font-semibold glow-cyan-sm">
                          Confirmed
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <Empty text="No upcoming confirmed appointments." />
              )}
              <div className="mt-4 border-t border-white/[0.06] pt-3">
                <Link
                  to="/doctor/appointments"
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition"
                >
                  View full schedule →
                </Link>
              </div>
            </Panel>
          </section>

          {/* Critical Alerts & Follow Ups */}
          <section className="grid gap-6 xl:grid-cols-2">
            <Panel title="Critical Alerts">
              <NotAvailableBlock
                icon={<AlertTriangle size={18} className="text-amber-400" />}
                text="Critical alerts are not available yet."
              />
            </Panel>

            <Panel title="Follow Ups">
              <NotAvailableBlock
                icon={<RefreshCw size={18} className="text-sky-400" />}
                text="Follow-up tracking is not available yet."
              />
            </Panel>
          </section>
        </main>
      </div>
    </div>
  );
}

function Panel({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article className={`rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-sm ${className}`}>
      <h2 className="text-base font-bold text-white tracking-tight">{title}</h2>
      {children}
    </article>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="mt-4 rounded-xl border border-white/[0.05] bg-[#0E121B] p-4 text-xs text-slate-400">
      {text}
    </p>
  );
}

function NotAvailableBlock({
  icon,
  text,
}: {
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.05] bg-[#0E121B] p-4 text-xs text-slate-400">
      <span className="shrink-0">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

function QuickAction({
  to,
  icon,
  title,
  detail,
}: {
  to: string;
  icon: React.ReactNode;
  title: string;
  detail: string;
}) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#131722] p-5 shadow-sm transition-all duration-200 hover:border-emerald-500/30 hover:bg-[#161B28]"
    >
      <span className="rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 p-3 glow-emerald-sm transition group-hover:scale-105 shrink-0">
        {icon}
      </span>

      <span className="min-w-0">
        <span className="block font-bold text-white group-hover:text-emerald-300 transition">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-400">{detail}</span>
      </span>
    </Link>
  );
}