import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { getHospitalProfile, type HospitalProfile } from "../services/hospitalService";

export default function HospitalAppointments() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { getHospitalProfile().then(response => setHospital(response.data)).catch(() => setError("Unable to load hospital information.")); }, []);
  if (!hospital) return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">{error || "Loading appointments..."}</div>;
  return <div className="flex min-h-screen bg-slate-100"><HospitalSidebar /><div className="min-w-0 flex-1"><HospitalTopBar hospital={hospital} /><main className="mx-auto max-w-7xl p-5 md:p-8"><p className="text-sm font-semibold text-blue-600">CARE SCHEDULING</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Appointments</h1><section className="mt-7 rounded-2xl bg-white p-8 text-center shadow-sm"><CalendarDays className="mx-auto text-blue-600" size={36}/><h2 className="mt-4 text-xl font-bold text-slate-900">Appointment management is not configured yet.</h2><p className="mt-2 text-slate-500">Appointments will appear here once this capability is configured.</p></section></main></div></div>;
}
