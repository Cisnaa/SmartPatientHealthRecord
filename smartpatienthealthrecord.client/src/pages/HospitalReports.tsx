import { useEffect, useMemo, useState } from "react";
import { Activity, FileBarChart, FileText, Stethoscope, Users } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import {
  getHospitalDashboard,
  getHospitalMedicalRecords,
  getHospitalProfile,
  type HospitalDashboardData,
  type HospitalMedicalRecord,
  type HospitalProfile,
} from "../services/hospitalService";

const dayKey = (value: Date) => value.toISOString().slice(0, 10);
const dayLabel = (value: Date) =>
  new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(value);

export default function HospitalReports() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [dashboard, setDashboard] = useState<HospitalDashboardData | null>(null);
  const [records, setRecords] = useState<HospitalMedicalRecord[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      getHospitalProfile(),
      getHospitalDashboard(),
      getHospitalMedicalRecords(),
    ])
      .then(([profile, dashboardResponse, recordsResponse]) => {
        setHospital(profile.data);
        setDashboard(dashboardResponse.data);
        setRecords(recordsResponse.data);
      })
      .catch(() => setError("Unable to load hospital analytics."));
  }, []);

  const trend = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const counts = new Map<string, number>();
    records.forEach((record) => {
      const date = new Date(record.createdAt);
      date.setHours(0, 0, 0, 0);
      const key = dayKey(date);
      counts.set(key, (counts.get(key) || 0) + 1);
    });
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      return { label: dayLabel(date), count: counts.get(dayKey(date)) || 0 };
    });
  }, [records]);

  const diagnoses = useMemo(() => {
    const counts = new Map<string, number>();
    records.forEach((record) => {
      const diagnosis = record.diagnosis.trim();
      if (diagnosis) counts.set(diagnosis, (counts.get(diagnosis) || 0) + 1);
    });
    return Array.from(counts, ([diagnosis, count]) => ({ diagnosis, count }))
      .sort(
        (left, right) =>
          right.count - left.count || left.diagnosis.localeCompare(right.diagnosis)
      )
      .slice(0, 5);
  }, [records]);

  if (!hospital && !error) return <Loading />;
  if (error || !hospital || !dashboard)
    return <Error text={error || "Unable to load hospital analytics."} />;

  const hasRecords = records.length > 0;
  const maxTrend = Math.max(...trend.map((item) => item.count), 1);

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
            Institutional Intelligence
          </div>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Hospital Analytics & Operational Trends
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            A real-time summary of care and patient intake across {hospital.hospitalName}.
          </p>

          <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric
              icon={<Users size={22} />}
              label="Total Patients"
              value={dashboard.totalPatients}
            />
            <Metric
              icon={<Stethoscope size={22} />}
              label="Total Doctors"
              value={dashboard.totalDoctors}
            />
            <Metric
              icon={<FileText size={22} />}
              label="Consultation Records"
              value={dashboard.totalMedicalRecords}
            />
            <Metric
              icon={<Activity size={22} />}
              label="Recorded Visits"
              value={dashboard.patientVisits}
            />
          </section>

          {!hasRecords ? (
            <EmptyState />
          ) : (
            <section className="mt-6 grid gap-6 lg:grid-cols-2">
              <Panel title="Patient Visits in the Last 7 Days">
                <div className="mt-6 flex h-48 items-end justify-between gap-3">
                  {trend.map((item) => (
                    <div
                      key={item.label}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="font-mono text-xs font-semibold text-cyan-300">
                        {item.count}
                      </span>
                      <div
                        className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-cyan-600 to-cyan-400 shadow-lg shadow-cyan-500/20 glow-cyan-sm transition-all"
                        style={{
                          height: `${Math.max(
                            (item.count / maxTrend) * 100,
                            item.count ? 8 : 4
                          )}%`,
                        }}
                      />
                      <span className="text-[11px] font-medium text-slate-400">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </Panel>

              <Panel title="Top Diagnosis Summary">
                {diagnoses.length ? (
                  <div className="mt-4 divide-y divide-white/[0.06]">
                    {diagnoses.map((item) => (
                      <div
                        key={item.diagnosis}
                        className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-white/[0.01]"
                      >
                        <span
                          className="min-w-0 truncate text-sm font-medium text-slate-200"
                          title={item.diagnosis}
                        >
                          {item.diagnosis}
                        </span>
                        <span className="shrink-0 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                          {item.count} record{item.count === 1 ? "" : "s"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty text="No diagnoses have been recorded yet." />
                )}
              </Panel>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <article className="rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-xl transition-all hover:border-white/[0.14]">
      <span className="inline-flex rounded-xl border border-cyan-500/20 bg-cyan-500/10 p-3 text-cyan-400">
        {icon}
      </span>
      <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className="mt-1 font-mono text-3xl font-bold text-white">{value}</p>
    </article>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl">
      <h2 className="text-base font-bold text-white">{title}</h2>
      {children}
    </article>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="mt-4 rounded-xl border border-white/[0.06] bg-[#0E121B] p-4 text-center text-xs text-slate-400">
      {text}
    </p>
  );
}

function EmptyState() {
  return (
    <section className="mt-6 rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center shadow-xl">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
        <FileBarChart size={30} />
      </div>
      <h2 className="mt-4 text-xl font-bold text-white">
        No medical-record analytics yet
      </h2>
      <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">
        Trend and diagnosis summaries will appear when hospital-associated doctors create consultations and lab records.
      </p>
    </section>
  );
}

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
      <div className="flex items-center gap-3">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
        <span>Loading hospital analytics...</span>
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
