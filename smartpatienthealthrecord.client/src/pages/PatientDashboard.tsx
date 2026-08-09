import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import DashboardCard from "../components/DashboardCard";
import PatientProfileCard from "../components/PatientProfileCard";
import RecentActivity from "../components/RecentActivity";
import QuickActions from "../components/QuickActions";
import { getPatientProfile } from "../services/patientService";
import type { PatientProfile } from "../types/auth";

export default function PatientDashboard() {
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { getPatientProfile().then((response) => setPatient(response.data)).catch(() => setError("Unable to load your dashboard. Please login again.")); }, []);
  if (error) return <div className="p-10 text-red-700">{error}</div>;
  if (!patient) return <div className="flex min-h-screen items-center justify-center text-gray-500">Loading dashboard...</div>;

  return <div className="flex h-screen bg-gray-100"><Sidebar /><div className="flex flex-1 flex-col overflow-auto"><TopBar patient={patient} /><div className="p-8"><h1 className="text-3xl font-bold">Welcome, {patient.fullName}</h1><p className="mt-2 text-gray-500">Manage your healthcare records securely.</p><div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4"><DashboardCard title="Medical Records" value="0" icon="Records" /><DashboardCard title="Prescriptions" value="0" icon="Rx" /><DashboardCard title="Lab Reports" value="0" icon="Lab" /><DashboardCard title="Appointments" value="0" icon="Appt" /></div><div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3"><div className="xl:col-span-2"><PatientProfileCard patient={patient} /></div><RecentActivity /></div><div className="mt-6"><QuickActions /></div></div></div></div>;
}
