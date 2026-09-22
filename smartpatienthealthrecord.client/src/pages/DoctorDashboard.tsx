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

const formatDate = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(value));

export default function DoctorDashboard() {
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [dashboard, setDashboard] = useState<DoctorDashboardData | null>(
    null
  );
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getDoctorProfile(), getDoctorDashboard()])
      .then(([profile, data]) => {
        setDoctor(profile.data);
        setDashboard(data.data);
      })
      .catch(() => setError("Unable to load doctor dashboard."));
  }, []);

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

            <NotAvailableCard
              title="Today's Appointments"
              detail="Appointment scheduling is not available yet."
              icon={CalendarDays}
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

function NotAvailableCard({
  title,
  detail,
  icon: Icon,
}: {
  title: string;
  detail: string;
  icon: React.ComponentType<{ size?: number }>;
}) {
  return (
    <article className="rounded-2xl border border-dashed border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-400">
            —
          </p>
        </div>

        <span className="rounded-xl bg-slate-50 p-3 text-slate-400 ring-1 ring-slate-100">
          <Icon size={21} />
        </span>
      </div>

      <p className="mt-3 text-xs text-slate-400">{detail}</p>
    </article>
  );
}