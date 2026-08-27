import { useEffect, useState } from "react";
import { FileBarChart, Stethoscope, Users, FileText } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { getHospitalDashboard, getHospitalProfile, type HospitalDashboardData, type HospitalProfile } from "../services/hospitalService";

export default function HospitalReports() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null); const [dashboard, setDashboard] = useState<HospitalDashboardData | null>(null); const [error, setError] = useState("");
  useEffect(() => { Promise.all([getHospitalProfile(), getHospitalDashboard()]).then(([profile, data]) => { setHospital(profile.data); setDashboard(data.data); }).catch(() => setError("Unable to load hospital analytics.")); }, []);
  if (!hospital && !error) return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">Loading reports...</div>;
  if (!hospital || !dashboard) return <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-red-700">{error || "Unable to load hospital analytics."}</div>;
  const hasData = dashboard.totalDoctors > 0 || dashboard.totalPatients > 0 || dashboard.patientVisits > 0;
  return <div className="flex min-h-screen bg-slate-100"><HospitalSidebar/><div className="min-w-0 flex-1"><HospitalTopBar hospital={hospital}/><main className="mx-auto max-w-7xl p-5 md:p-8"><p className="text-sm font-semibold text-blue-600">HOSPITAL INSIGHTS</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Reports &amp; Analytics</h1><p className="mt-2 text-slate-500">A real-time summary of recorded care associated with {hospital.hospitalName}.</p>{!hasData ? <section className="mt-7 rounded-2xl bg-white p-8 text-center shadow-sm"><FileBarChart className="mx-auto text-blue-600" size={36}/><h2 className="mt-4 text-xl font-bold text-slate-900">Not enough data is available to generate hospital analytics yet.</h2><p className="mt-2 text-slate-500">Metrics will appear as doctors and hospital medical records are added.</p></section> : <section className="mt-7 grid gap-5 md:grid-cols-3"><Metric icon={<Stethoscope size={22}/>} label="Associated Doctors" value={dashboard.totalDoctors}/><Metric icon={<Users size={22}/>} label="Patients with Recorded Care" value={dashboard.totalPatients}/><Metric icon={<FileText size={22}/>} label="Medical Records" value={dashboard.patientVisits}/></section>}</main></div></div>;
}
function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) { return <article className="rounded-2xl bg-white p-6 shadow-sm"><span className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">{icon}</span><p className="mt-5 text-sm font-medium text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold text-slate-900">{value}</p></article>; }
