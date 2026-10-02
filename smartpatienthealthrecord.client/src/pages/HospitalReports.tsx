import { useEffect, useMemo, useState } from "react";
import { Activity, FileBarChart, FileText, Stethoscope, Users } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { getHospitalDashboard, getHospitalMedicalRecords, getHospitalProfile, type HospitalDashboardData, type HospitalMedicalRecord, type HospitalProfile } from "../services/hospitalService";

const dayKey = (value: Date) => value.toISOString().slice(0, 10);
const dayLabel = (value: Date) => new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(value);

export default function HospitalReports() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [dashboard, setDashboard] = useState<HospitalDashboardData | null>(null);
  const [records, setRecords] = useState<HospitalMedicalRecord[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getHospitalProfile(), getHospitalDashboard(), getHospitalMedicalRecords()])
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
      .sort((left, right) => right.count - left.count || left.diagnosis.localeCompare(right.diagnosis))
      .slice(0, 5);
  }, [records]);

  if (!hospital && !error) return <Loading />;
  if (error || !hospital || !dashboard) return <Error text={error || "Unable to load hospital analytics."} />;

  const hasRecords = records.length > 0;
  const maxTrend = Math.max(...trend.map((item) => item.count), 1);
  return <div className="flex min-h-screen bg-slate-100"><HospitalSidebar /><div className="min-w-0 flex-1"><HospitalTopBar hospital={hospital} /><main className="mx-auto max-w-7xl p-5 md:p-8"><p className="text-sm font-semibold text-blue-600">HOSPITAL INSIGHTS</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Hospital Analytics</h1><p className="mt-2 text-slate-500">A real-time summary of care recorded by doctors associated with {hospital.hospitalName}.</p><section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric icon={<Users size={22} />} label="Total Patients" value={dashboard.totalPatients} /><Metric icon={<Stethoscope size={22} />} label="Total Doctors" value={dashboard.totalDoctors} /><Metric icon={<FileText size={22} />} label="Total Medical Records" value={dashboard.totalMedicalRecords} /><Metric icon={<Activity size={22} />} label="Patient Visits" value={dashboard.patientVisits} /></section>{!hasRecords ? <EmptyState /> : <section className="mt-6 grid gap-6 lg:grid-cols-2"><Panel title="Visits in the Last 7 Days"><div className="mt-6 flex h-48 items-end justify-between gap-2">{trend.map((item) => <div key={item.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-xs font-semibold text-slate-600">{item.count}</span><div className="w-full max-w-10 rounded-t-md bg-blue-500" style={{ height: `${Math.max((item.count / maxTrend) * 100, item.count ? 8 : 2)}%` }} /><span className="text-xs text-slate-500">{item.label}</span></div>)}</div></Panel><Panel title="Diagnosis Summary">{diagnoses.length ? <div className="mt-3 divide-y divide-slate-100">{diagnoses.map((item) => <div key={item.diagnosis} className="flex items-center justify-between gap-4 py-3"><span className="min-w-0 truncate text-sm font-medium text-slate-800" title={item.diagnosis}>{item.diagnosis}</span><span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">{item.count} record{item.count === 1 ? "" : "s"}</span></div>)}</div> : <Empty text="No diagnoses have been recorded yet." />}</Panel></section>}</main></div></div>;
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) { return <article className="rounded-2xl bg-white p-6 shadow-sm"><span className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">{icon}</span><p className="mt-5 text-sm font-medium text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold text-slate-900">{value}</p></article>; }
function Panel({ title, children }: { title: string; children: React.ReactNode }) { return <article className="rounded-2xl bg-white p-6 shadow-sm"><h2 className="text-lg font-bold text-slate-900">{title}</h2>{children}</article>; }
function Empty({ text }: { text: string }) { return <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">{text}</p>; }
function EmptyState() { return <section className="mt-6 rounded-2xl bg-white p-8 text-center shadow-sm"><FileBarChart className="mx-auto text-blue-600" size={36} /><h2 className="mt-4 text-xl font-bold text-slate-900">No medical-record analytics yet</h2><p className="mt-2 text-slate-500">Trend and diagnosis summaries will appear when hospital-associated doctors create medical records.</p></section>; }
function Loading() { return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">Loading hospital analytics...</div>; }
function Error({ text }: { text: string }) { return <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-red-700">{text}</div>; }
