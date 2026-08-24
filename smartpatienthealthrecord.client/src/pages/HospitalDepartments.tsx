import { Building2, CirclePlus, Info } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { getHospitalProfile, type HospitalProfile } from "../services/hospitalService";
import { useEffect, useState } from "react";

export default function HospitalDepartments() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  useEffect(() => { getHospitalProfile().then(response => setHospital(response.data)).catch(() => setHospital(null)); }, []);
  if (!hospital) return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">Loading departments...</div>;
  return <div className="flex min-h-screen bg-slate-100"><HospitalSidebar/><div className="min-w-0 flex-1"><HospitalTopBar hospital={hospital}/><main className="mx-auto max-w-5xl p-5 md:p-8"><div><p className="text-sm font-semibold text-blue-600">HOSPITAL STRUCTURE</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Departments</h1><p className="mt-2 text-slate-500">Organise clinical and operational departments as your hospital grows.</p></div><section className="mt-7 rounded-2xl bg-white p-6 shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 pb-5"><div className="flex items-center gap-3"><span className="rounded-xl bg-blue-50 p-3 text-blue-600"><Building2 size={22}/></span><div><h2 className="font-bold text-slate-900">Department Directory</h2><p className="text-sm text-slate-500">Department names, descriptions, and associated doctors will appear here.</p></div></div></div><div className="py-14 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400"><Info size={26}/></span><h3 className="mt-5 text-lg font-bold text-slate-800">No departments have been configured yet.</h3><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Department management will be available here when the hospital department module is added.</p><span className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-400"><CirclePlus size={16}/> Department management coming soon</span></div></section></main></div></div>;
}
