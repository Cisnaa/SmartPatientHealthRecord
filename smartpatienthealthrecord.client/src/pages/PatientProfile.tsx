import { useEffect, useState } from "react";
import { getPatientProfile, updatePatientProfile } from "../services/patientService";
import type { PatientProfile as PatientProfileType } from "../types/auth";

export default function PatientProfile() {
  const [patient, setPatient] = useState<PatientProfileType | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getPatientProfile().then((response) => setPatient(response.data)).catch(() => {
      setError("Unable to load patient information. Please login again.");
    });
  }, []);

  const setField = (field: keyof PatientProfileType, value: string) => {
    if (patient) setPatient({ ...patient, [field]: value });
  };

  const save = async () => {
    if (!patient) return;
    setSaving(true);
    setError("");
    try {
      const response = await updatePatientProfile({
        fullName: patient.fullName, gender: patient.gender, dob: patient.dob,
        bloodGroup: patient.bloodGroup, phone: patient.phone, email: patient.email ?? "",
        address: patient.address, emergencyContact: patient.emergencyContact,
      });
      setPatient(response.data);
      setEditing(false);
    } catch {
      setError("Unable to save your profile. Please check the entered information.");
    } finally {
      setSaving(false);
    }
  };

  if (error && !patient) return <div className="p-10"><div className="rounded-xl bg-red-100 p-5 text-red-700">{error}</div></div>;
  if (!patient) return <div className="flex min-h-screen items-center justify-center"><h2 className="text-xl text-gray-500">Loading patient profile...</h2></div>;

  const fields: Array<[string, keyof PatientProfileType, string]> = [
    ["Full Name", "fullName", "text"], ["Gender", "gender", "text"], ["Blood Group", "bloodGroup", "text"],
    ["Date of Birth", "dob", "date"], ["Phone", "phone", "tel"], ["Email", "email", "email"],
    ["Emergency Contact", "emergencyContact", "tel"],
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-10">
      <h1 className="mb-8 text-3xl font-bold">My Profile</h1>
      {error && <div className="mb-4 rounded-xl bg-red-100 p-4 text-red-700">{error}</div>}
      <div className="max-w-4xl rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 flex items-start justify-between">
          <div><div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white">{patient.fullName.charAt(0)}</div><h2 className="mt-4 text-2xl font-bold">{patient.fullName}</h2><p className="text-gray-500">
  Patient ID: {patient.patientCode}
</p></div>
          <button onClick={() => editing ? save() : setEditing(true)} disabled={saving} className="rounded-lg bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-60">{editing ? (saving ? "Saving..." : "Save Profile") : "Edit Profile"}</button>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
  <label className="font-semibold">Patient ID</label>
  <p>{patient.patientCode}</p>
</div>
          {fields.map(([label, field, type]) => <div key={field}><label className="font-semibold">{label}</label>{editing ? <input type={type} value={type === "date" ? String(patient[field]).slice(0, 10) : String(patient[field] ?? "")} onChange={(e) => setField(field, e.target.value)} className="mt-1 w-full rounded border p-2" /> : <p>{type === "date" ? new Date(String(patient[field])).toLocaleDateString() : String(patient[field] ?? "Not provided")}</p>}</div>)}
          <div className="sm:col-span-2"><label className="font-semibold">Address</label>{editing ? <textarea value={patient.address} onChange={(e) => setField("address", e.target.value)} className="mt-1 w-full rounded border p-2" /> : <p>{patient.address}</p>}</div>
        </div>
      </div>
    </div>
  );
}
