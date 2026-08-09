import { Bell } from "lucide-react";
import type { PatientProfile } from "../types/auth";

interface TopBarProps { patient: PatientProfile; }

export default function TopBar({ patient }: TopBarProps) {
  const age = Math.floor((Date.now() - new Date(patient.dob).getTime()) / 31557600000);

  return <div className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
    <div><h2 className="text-2xl font-bold">Welcome Back</h2><p className="text-gray-500">
  {patient.fullName} · {patient.patientCode} · Age {age}
</p></div>
    <div className="flex items-center gap-6"><Bell size={22} className="text-gray-600" /><div className="text-right"><h3 className="font-semibold">{patient.fullName}</h3><p className="text-sm text-gray-500">Patient</p></div><div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-xl font-bold text-white">{patient.fullName.charAt(0).toUpperCase()}</div></div>
  </div>;
}
