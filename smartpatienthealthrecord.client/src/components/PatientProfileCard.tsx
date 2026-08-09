import type { PatientProfile } from "../types/auth";

interface Props { patient: PatientProfile; }

export default function PatientProfileCard({ patient }: Props) {
  const age = Math.floor((Date.now() - new Date(patient.dob).getTime()) / 31557600000);
  return <div className="rounded-2xl bg-white p-6 shadow-md"><div className="flex items-center gap-5"><div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white">{patient.fullName.charAt(0).toUpperCase()}</div><div><h2 className="text-2xl font-bold">{patient.fullName}</h2>
  <p className="text-gray-500">
  Patient ID: {patient.patientCode}
</p><p className="text-gray-500">Blood Group: {patient.bloodGroup || "Not provided"}</p></div></div><div className="mt-6 grid grid-cols-2 gap-5"><div><p className="text-gray-400">Age</p><p>{age}</p></div><div><p className="text-gray-400">Phone</p><p>{patient.phone}</p></div><div><p className="text-gray-400">Email</p><p>{patient.email || "Not provided"}</p></div></div></div>;
}
