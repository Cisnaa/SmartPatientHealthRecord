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
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-red-700">
        {error}
      </div>
    );
  }

  if (!doctor || !dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-7xl p-5 md:p-8">
          {/* Welcome */}
          <section>
            <p className="text-sm font-semibold text-emerald-600">
              CLINICAL WORKSPACE
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Welcome, Dr. {doctor.fullName}
            </h1>

            <p className="mt-2 text-slate-500">
              {doctor.specialization} · {doctor.doctorCode} · Registration{" "}
              {doctor.medicalRegistrationNumber}
              {doctor.hospitalName ? ` · ${doctor.hospitalName}` : ""}
            </p>
          </section>

          {/* Quick actions */}
          <section className="mt-6 grid gap-4 sm:grid-cols-3">
            <QuickAction
              to="/doctor/patients"
              icon={<Search size={20} />}
              title="Find Patient"
              detail="Search by name, code or phone"
            />

            <QuickAction
              to="/doctor/medical-records"
              icon={<FolderOpen size={20} />}
              title="Medical Records"
              detail="Open the clinical workflow"
            />

            <QuickAction
              to="/doctor/medical-records"
              icon={<FilePlus2 size={20} />}
              title="Upload Medical Document"
              detail="Upload and run OCR on a report"
            />
          </section>

          {/* Real statistics */}
          <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
              tone="indigo"
            />
          </section>

          {/* Recent reports + availability note */}
          <section className="mt-6 grid gap-6 xl:grid-cols-3">
            <Panel
              title="Recent Medical Reports"
              className="xl:col-span-2"
            >
              {dashboard.recentReports.length ? (
                <div className="mt-3 divide-y divide-slate-100">
                  {dashboard.recentReports.map((report) => (
                    <div
                      key={report.medicalRecordId}
                      className="flex items-center gap-3 py-3"
                    >
                      <span className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                        <FileText size={17} />
                      </span>

                      <div>
                        <p className="font-semibold text-slate-800">
                          {report.diagnosis}
                        </p>

                        <p className="text-sm text-slate-500">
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

            <article className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-6">
              <div className="flex items-center gap-2 text-emerald-700">
                <Stethoscope size={19} />
                <h2 className="font-bold">AI Clinical Insights</h2>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                No AI clinical insights are available yet. Insights will only
                appear when supported data is available.
              </p>
            </article>
          </section>

          {/* Pending Appointment Requests & Upcoming Appointments */}
          <section className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel
              title={`Pending Appointment Requests (${
                appointments.filter((a) => a.status === "Pending").length
              })`}
            >
              {appointments.filter((a) => a.status === "Pending").length ? (
                <div className="mt-3 divide-y divide-slate-100">
                  {appointments
                    .filter((a) => a.status === "Pending")
                    .slice(0, 4)
                    .map((app) => (
                      <div
                        key={app.appointmentId}
                        className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {app.patientName}{" "}
                            <span className="text-xs text-slate-400">
                              ({app.patientCode})
                            </span>
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatDate(app.appointmentDate)} at {app.appointmentTime}
                          </p>
                          <p className="mt-1 text-xs text-slate-600 line-clamp-1">
                            Reason: {app.reason}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAcceptAppointment(app.appointmentId)}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectAppointment(app.appointmentId)}
                            className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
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
              <div className="mt-4 border-t border-slate-100 pt-3">
                <Link
                  to="/doctor/appointments"
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                >
                  Manage all appointments →
                </Link>
              </div>
            </Panel>

            <Panel
              title={`Upcoming Appointments (${
                appointments.filter((a) => a.status === "Confirmed").length
              })`}
            >
              {appointments.filter((a) => a.status === "Confirmed").length ? (
                <div className="mt-3 divide-y divide-slate-100">
                  {appointments
                    .filter((a) => a.status === "Confirmed")
                    .slice(0, 4)
                    .map((app) => (
                      <div
                        key={app.appointmentId}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div>
                          <p className="font-semibold text-slate-800">
                            {app.patientName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatDate(app.appointmentDate)} · {app.appointmentTime}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">
                            {app.reason}
                          </p>
                        </div>

                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          Confirmed
                        </span>
                      </div>
                    ))}
                </div>
              ) : (
                <Empty text="No upcoming confirmed appointments." />
              )}
              <div className="mt-4 border-t border-slate-100 pt-3">
                <Link
                  to="/doctor/appointments"
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                >
                  View full schedule →
                </Link>
              </div>
            </Panel>
          </section>

          {/* Honest not-available states */}
          <section className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel title="Critical Alerts">
              <NotAvailableBlock
                icon={<AlertTriangle size={18} />}
                text="Critical alerts are not available yet."
              />
            </Panel>

            <Panel title="Follow Ups">
              <NotAvailableBlock
                icon={<RefreshCw size={18} />}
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
    <article className={`rounded-2xl bg-white p-6 shadow-sm ${className}`}>
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      {children}
    </article>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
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
    <div className="mt-4 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
      <span className="text-slate-400">{icon}</span>
      {text}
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
      className="group flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
    >
      <span className="rounded-xl bg-emerald-50 p-3 text-emerald-600 ring-1 ring-emerald-100 transition group-hover:bg-emerald-100">
        {icon}
      </span>

      <span className="min-w-0">
        <span className="block font-semibold text-slate-800">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-500">{detail}</span>
      </span>
    </Link>
  );
}