import { useEffect, useState } from "react";
import { Building2, CalendarDays, FileText, Stethoscope, Users } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import RoleStatCard from "../components/RoleStatCard";
import { getHospitalDashboard, getHospitalProfile, type HospitalDashboardData } from "../services/hospitalService";
interface HospitalProfile { hospitalId: number; hospitalCode: string; hospitalName: string; licenseNumber: string; registrationId: string; location: string; phone: string; email: string; }
const date = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
export default function HospitalDashboard() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null); const [dashboard, setDashboard] = useState<HospitalDashboardData | null>(null); const [error, setError] = useState("");
  useEffect(() => { Promise.all([getHospitalProfile(), getHospitalDashboard()]).then(([profile, data]) => { setHospital(profile.data); setDashboard(data.data); }).catch(() => setError("Unable to load hospital dashboard.")); }, []);
  if (error) return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-red-700">{error}</div>;
  if (!hospital || !dashboard) return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">Loading hospital dashboard...</div>;
  return <div className="flex min-h-screen bg-slate-100"><HospitalSidebar/><div className="min-w-0 flex-1"><HospitalTopBar hospital={hospital}/><main className="mx-auto max-w-7xl p-5 md:p-8"><section><p className="text-sm font-semibold text-blue-600">HOSPITAL OPERATIONS</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">{hospital.hospitalName}</h1><p className="mt-2 text-slate-500">Hospital code {hospital.hospitalCode} · Operational overview</p></section>
    <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><RoleStatCard title="Total Patients" value={dashboard.totalPatients} detail="Patients with recorded care at this hospital" icon={Users} tone="blue"/><RoleStatCard title="Appointments" value="—" detail="Not available yet" icon={CalendarDays} tone="blue"/><RoleStatCard title="Total Doctors" value={dashboard.totalDoctors} detail="Doctors associated with this hospital" icon={Stethoscope} tone="blue"/><RoleStatCard title="Departments" value="—" detail="No departments configured yet" icon={Building2} tone="blue"/></section>
    <section className="mt-6 grid gap-6 xl:grid-cols-3"><Panel title="Patient Visit Overview" className="xl:col-span-2">{dashboard.recentVisits.length ? <div className="mt-3 divide-y divide-slate-100">{dashboard.recentVisits.map(visit => <div key={visit.medicalRecordId} className="flex gap-3 py-3"><span className="rounded-lg bg-blue-50 p-2 text-blue-600"><FileText size={17}/></span><div><p className="font-semibold text-slate-800">{visit.diagnosis}</p><p className="text-sm text-slate-500">{visit.patientName} · {date(visit.createdAt)}</p></div></div>)}</div> : <Empty text="No patient visit data available yet."/>}</Panel><Panel title="Department Distribution"><Empty text="No departments configured yet."/></Panel></section>
    <section className="mt-6 grid gap-6 xl:grid-cols-2"><Panel title="Recent Admissions"><Empty text="No admissions recorded yet."/></Panel><Panel title="Hospital Alerts"><Empty text="No hospital alerts."/></Panel></section>
  </main></div></div>;
}
function Panel({ title, className = "", children }: { title: string; className?: string; children: React.ReactNode }) { return <article className={`rounded-2xl bg-white p-6 shadow-sm ${className}`}><h2 className="text-lg font-bold text-slate-900">{title}</h2>{children}</article>; }
function Empty({ text }: { text: string }) { return <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">{text}</p>; }
