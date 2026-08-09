import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { getMyMedicalRecords, type MedicalRecord } from "../services/medicalRecordService";
import { getPatientProfile } from "../services/patientService";
import type { PatientProfile } from "../types/auth";

export default function MedicalRecords() {
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getPatientProfile(), getMyMedicalRecords()])
      .then(([profileResponse, recordsResponse]) => {
        setPatient(profileResponse.data);
        setRecords(recordsResponse.data);
      })
      .catch(() => setError("Unable to load medical records. Please try again."));
  }, []);

  if (error) return <div className="p-10 text-red-700">{error}</div>;
  if (!patient) return <div className="flex min-h-screen items-center justify-center text-gray-500">Loading medical records...</div>;

  return <div className="flex min-h-screen bg-gray-100"><Sidebar /><div className="flex min-w-0 flex-1 flex-col"><TopBar patient={patient} /><main className="p-8"><h1 className="text-3xl font-bold">Medical Records</h1><p className="mt-2 text-gray-500">Your doctor-created diagnoses and consultation notes.</p>{records.length === 0 ? <div className="mt-8 rounded-2xl bg-white p-8 text-center text-gray-500 shadow-md">No medical records available.</div> : <div className="mt-8 space-y-5">{records.map((record) => <article key={record.medicalRecordId} className="rounded-2xl bg-white p-6 shadow-md"><div className="flex flex-col justify-between gap-2 sm:flex-row"><div><h2 className="text-xl font-bold text-blue-900">{record.diagnosis}</h2><p className="mt-1 text-sm text-gray-500">Dr. {record.doctorName}</p></div><time className="text-sm text-gray-500">{new Date(record.createdAt).toLocaleDateString()}</time></div><div className="mt-5 grid gap-4 md:grid-cols-2"><section><h3 className="font-semibold text-gray-700">Symptoms</h3><p className="mt-1 text-gray-600">{record.symptoms || "Not recorded"}</p></section><section><h3 className="font-semibold text-gray-700">Doctor Notes</h3><p className="mt-1 whitespace-pre-wrap text-gray-600">{record.notes || "No notes provided"}</p></section></div></article>)}</div>}</main></div></div>;
}
