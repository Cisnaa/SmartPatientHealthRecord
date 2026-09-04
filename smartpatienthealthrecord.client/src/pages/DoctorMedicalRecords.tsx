import { useState } from "react";
import Sidebar from "../components/DoctorSidebar";
import api from "../services/api";
import {
  Search,
  User,
  Calendar,
  Phone,
  MapPin,
  Droplets,
  Briefcase,
  FileText,
  Plus,
  X,
  Upload,
  Eye,
  AlertCircle,
} from "lucide-react";

interface Patient {
  patientId: number;
  patientCode?: string;
  fullName: string;
  gender?: string;
  dob?: string;
  occupation?: string;
  bloodGroup?: string;
  phone?: string;
  address?: string;
  emergencyContact?: string;
}

interface MedicalRecord {
  medicalRecordId: number;
  patientId: number;
  doctorId: number;
  doctorName: string;
  diagnosis: string;
  symptoms: string;
  notes: string;
  createdAt: string;
}

export default function DoctorMedicalRecords() {
  const [patientId, setPatientId] = useState("");

  const [patient, setPatient] = useState<Patient | null>(null);

  const [records, setRecords] = useState<MedicalRecord[]>([]);

  const [loading, setLoading] = useState(false);
  const [recordsLoading, setRecordsLoading] = useState(false);

  const [error, setError] = useState("");

  const [searched, setSearched] = useState(false);

  const [showForm, setShowForm] = useState(false);

  const [saving, setSaving] = useState(false);

  const [selectedRecord, setSelectedRecord] =
    useState<MedicalRecord | null>(null);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [recordType, setRecordType] =
    useState("Consultation");

  const [formData, setFormData] = useState({
    title: "",
    diagnosis: "",
    symptoms: "",
    notes: "",
  });

  // =========================
  // CALCULATE AGE
  // =========================

  const calculateAge = (dob?: string) => {
    if (!dob) return "-";

    const birthDate = new Date(dob);
    const today = new Date();

    let age =
      today.getFullYear() -
      birthDate.getFullYear();

    const monthDifference =
      today.getMonth() -
      birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 &&
        today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  // =========================
  // PATIENT CODE
  // =========================

  const getPatientCode = () => {
    if (!patient) return "";

    return (
      patient.patientCode ||
      `PT-${String(patient.patientId).padStart(5, "0")}`
    );
  };

  // =========================
  // LOAD MEDICAL RECORDS
  // =========================

  const loadRecords = async (id: number) => {
    try {
      setRecordsLoading(true);

      const response = await api.get(
        `/MedicalRecords/patient/${id}`
      );

      setRecords(response.data);
    } catch (err: any) {
      console.error(err);

      if (err.response?.status === 403) {
        setError(
          "You are not authorized to view these records."
        );
      } else {
        setError(
          "Unable to load medical records."
        );
      }
    } finally {
      setRecordsLoading(false);
    }
  };

  // =========================
  // SEARCH PATIENT
  // =========================

  const searchRecords = async () => {
    if (!patientId.trim()) {
      setError("Please enter a Patient ID.");
      return;
    }

    const id = Number(patientId);

    if (!Number.isInteger(id) || id <= 0) {
      setError("Please enter a valid Patient ID.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSearched(true);
      setShowForm(false);
      setPatient(null);
      setRecords([]);

      // Get patient details
      const patientResponse = await api.get(
        `/Doctor/patients/${id}`
      );

      setPatient(patientResponse.data);

      // Get medical records
      await loadRecords(id);
    } catch (err: any) {
      console.error(err);

      setPatient(null);
      setRecords([]);

      if (err.response?.status === 404) {
        setError("Patient was not found.");
      } else if (err.response?.status === 401) {
        setError(
          "Your session has expired. Please login again."
        );
      } else if (err.response?.status === 403) {
        setError(
          "You are not authorized to view this patient."
        );
      } else {
        setError(
          "Unable to load patient details."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // FORM CHANGE
  // =========================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================
  // CREATE MEDICAL RECORD
  // =========================

  const handleCreateRecord = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!patient) {
      setError("Please search for a patient first.");
      return;
    }

    if (!formData.diagnosis.trim()) {
      setError("Diagnosis is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await api.post("/MedicalRecords", {
        patientId: patient.patientId,
        diagnosis: formData.diagnosis.trim(),
        symptoms: formData.symptoms.trim(),
        notes: formData.notes.trim(),
      });

      setFormData({
        title: "",
        diagnosis: "",
        symptoms: "",
        notes: "",
      });

      setRecordType("Consultation");

      setSelectedFile(null);

      setShowForm(false);

      await loadRecords(patient.patientId);
    } catch (err: any) {
      console.error(err);

      if (err.response?.status === 404) {
        setError("Patient was not found.");
      } else if (err.response?.status === 401) {
        setError(
          "Your session has expired. Please login again."
        );
      } else if (err.response?.status === 403) {
        setError(
          "You are not authorized to create medical records."
        );
      } else {
        setError(
          "Unable to create medical record."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // RESET FORM
  // =========================

  const closeForm = () => {
    setShowForm(false);

    setFormData({
      title: "",
      diagnosis: "",
      symptoms: "",
      notes: "",
    });

    setRecordType("Consultation");

    setSelectedFile(null);

    setError("");
  };

  return (
    <div className="flex h-screen bg-slate-50">

      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">

        <main className="p-6 md:p-8">

          {/* =========================
              HEADER
          ========================= */}

          <div className="mb-8">

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Medical Records
            </h1>

            <p className="mt-2 text-slate-500">
              Search patients, view their medical
              information and manage medical records.
            </p>

          </div>

          {/* =========================
              SEARCH CARD
          ========================= */}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Search size={22} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Search Patient
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter the patient's numeric ID to
                  access their records.
                </p>
              </div>

            </div>

            <div className="mt-6 flex max-w-3xl flex-col gap-3 sm:flex-row">

              <div className="relative flex-1">

                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="number"
                  min="1"
                  placeholder="Patient ID e.g. 1"
                  value={patientId}
                  onChange={(e) =>
                    setPatientId(e.target.value)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      searchRecords();
                    }
                  }}
                  className="h-12 w-full rounded-xl border border-slate-300 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

              </div>

              <button
                onClick={searchRecords}
                disabled={loading}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Search size={18} />

                {loading
                  ? "Searching..."
                  : "Search Patient"}
              </button>

            </div>

            {/* ERROR */}

            {error && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">

                <AlertCircle
                  size={19}
                  className="mt-0.5 shrink-0"
                />

                <span>{error}</span>

              </div>
            )}

          </div>

          {/* =========================
              PATIENT DETAILS
          ========================= */}

          {searched &&
            !loading &&
            !error &&
            patient && (
              <>

                <div className="mb-4 mt-8">

                  <h2 className="text-2xl font-bold text-slate-900">
                    Patient Details
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Complete information of the
                    selected patient.
                  </p>

                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                  {/* PATIENT HEADER */}

                  <div className="border-b border-slate-200 p-6">

                    <div className="flex items-center gap-4">

                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">

                        <User size={32} />

                      </div>

                      <div>

                        <h3 className="text-2xl font-bold text-slate-900">
                          {patient.fullName}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">

                          Patient Code:

                          <span className="ml-1 font-semibold text-blue-600">
                            {getPatientCode()}
                          </span>

                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Patient ID: {patient.patientId}
                        </p>

                      </div>

                    </div>

                  </div>

                  {/* PATIENT INFORMATION */}

                  <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">

                    <InfoItem
                      icon={<User size={18} />}
                      label="Gender"
                      value={patient.gender}
                    />

                    <InfoItem
                      icon={<Calendar size={18} />}
                      label="Age"
                      value={
                        patient.dob
                          ? `${calculateAge(
                              patient.dob
                            )} years`
                          : undefined
                      }
                    />

                    <InfoItem
                      icon={<Droplets size={18} />}
                      label="Blood Group"
                      value={patient.bloodGroup}
                    />

                    <InfoItem
                      icon={<Phone size={18} />}
                      label="Phone"
                      value={patient.phone}
                    />

                    <InfoItem
                      icon={<Briefcase size={18} />}
                      label="Occupation"
                      value={patient.occupation}
                    />

                    <InfoItem
                      icon={<MapPin size={18} />}
                      label="Address"
                      value={patient.address}
                    />

                  </div>

                  {/* EMERGENCY CONTACT */}

                  <div className="mx-6 mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">

                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                      Emergency Contact
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {patient.emergencyContact || "-"}
                    </p>

                  </div>

                </div>

                {/* =========================
                    RECORD HEADER
                ========================= */}

                <div className="mb-4 mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                  <div>

                    <h2 className="text-2xl font-bold text-slate-900">
                      Medical Records
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Medical history of{" "}
                      {patient.fullName}.
                    </p>

                  </div>

                  <button
                    onClick={() => {
                      setError("");
                      setShowForm(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
                  >
                    <Plus size={18} />
                    Add Medical Record
                  </button>

                </div>

                {/* =========================
                    ADD RECORD FORM
                ========================= */}

                {showForm && (
                  <form
                    onSubmit={handleCreateRecord}
                    className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >

                    <div className="mb-6 flex items-start justify-between">

                      <div>

                        <h3 className="text-xl font-bold text-slate-900">
                          Add Medical Record
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Patient:{" "}
                          <span className="font-semibold text-blue-600">
                            {getPatientCode()}
                          </span>{" "}
                          — {patient.fullName}
                        </p>

                      </div>

                      <button
                        type="button"
                        onClick={closeForm}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      >
                        <X size={20} />
                      </button>

                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                      {/* RECORD TYPE */}

                      <div>

                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Record Type
                        </label>

                        <select
                          value={recordType}
                          onChange={(e) =>
                            setRecordType(e.target.value)
                          }
                          className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                          <option>
                            Consultation
                          </option>
                          <option>
                            Lab Report
                          </option>
                          <option>
                            Prescription
                          </option>
                          <option>
                            Diagnosis
                          </option>
                          <option>
                            Other
                          </option>
                        </select>

                      </div>

                      {/* TITLE */}

                      <div>

                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Title
                        </label>

                        <input
                          name="title"
                          value={formData.title}
                          onChange={handleChange}
                          placeholder="e.g. General Consultation"
                          className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                      </div>

                      {/* DIAGNOSIS */}

                      <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Diagnosis{" "}
                          <span className="text-red-500">
                            *
                          </span>
                        </label>

                        <input
                          name="diagnosis"
                          value={formData.diagnosis}
                          onChange={handleChange}
                          placeholder="Enter diagnosis"
                          className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          required
                        />

                      </div>

                      {/* SYMPTOMS */}

                      <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Symptoms
                        </label>

                        <textarea
                          name="symptoms"
                          value={formData.symptoms}
                          onChange={handleChange}
                          placeholder="Enter patient symptoms"
                          rows={4}
                          className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                      </div>

                      {/* NOTES */}

                      <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Clinical Notes
                        </label>

                        <textarea
                          name="notes"
                          value={formData.notes}
                          onChange={handleChange}
                          placeholder="Enter consultation notes"
                          rows={4}
                          className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                      </div>

                      {/* DOCUMENT */}

                      <div className="md:col-span-2">

                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Medical Document
                        </label>

                        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50">

                          <Upload
                            size={30}
                            className="mb-3 text-blue-600"
                          />

                          <p className="text-sm font-semibold text-slate-700">
                            Upload lab report,
                            prescription or medical
                            document
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            PDF, JPG, JPEG or PNG
                          </p>

                          <span className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm ring-1 ring-slate-200">
                            Choose File
                          </span>

                          <input
                            type="file"
                            hidden
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={(e) => {
                              setSelectedFile(
                                e.target.files?.[0] ||
                                  null
                              );
                            }}
                          />

                        </label>

                        {selectedFile && (
                          <div className="mt-3 flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3">

                            <FileText
                              size={20}
                              className="shrink-0 text-blue-600"
                            />

                            <div className="min-w-0 flex-1">

                              <p className="truncate text-sm font-semibold text-slate-800">
                                {selectedFile.name}
                              </p>

                              <p className="text-xs text-slate-500">
                                {(
                                  selectedFile.size /
                                  1024 /
                                  1024
                                ).toFixed(2)}{" "}
                                MB
                              </p>

                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setSelectedFile(null)
                              }
                              className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-600"
                            >
                              <X size={17} />
                            </button>

                          </div>
                        )}

                        <p className="mt-2 text-xs text-slate-500">
                          Document storage and OCR
                          processing will be connected
                          in the next step.
                        </p>

                      </div>

                    </div>

                    {/* ACTIONS */}

                    <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">

                      <button
                        type="button"
                        onClick={closeForm}
                        className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <FileText size={18} />

                        {saving
                          ? "Saving..."
                          : "Save Medical Record"}
                      </button>

                    </div>

                  </form>
                )}

                {/* =========================
                    RECORD LIST
                ========================= */}

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                  {recordsLoading ? (
                    <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
                      Loading medical records...
                    </div>
                  ) : records.length === 0 ? (
                    <div className="flex min-h-72 flex-col items-center justify-center px-6 py-12 text-center">

                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <FileText size={30} />
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-slate-900">
                        No medical records available
                      </h3>

                      <p className="mt-2 max-w-md text-sm text-slate-500">
                        This patient does not have any
                        medical records yet.
                      </p>

                      <button
                        onClick={() =>
                          setShowForm(true)
                        }
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                      >
                        <Plus size={18} />
                        Add First Record
                      </button>

                    </div>
                  ) : (
                    <div className="overflow-x-auto">

                      <table className="min-w-full">

                        <thead className="bg-slate-50">

                          <tr className="border-b border-slate-200">

                            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Date
                            </th>

                            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Diagnosis
                            </th>

                            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Symptoms
                            </th>

                            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Doctor
                            </th>

                            <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Action
                            </th>

                          </tr>

                        </thead>

                        <tbody>

                          {records.map((record) => (

                            <tr
                              key={
                                record.medicalRecordId
                              }
                              className="border-b border-slate-100 hover:bg-slate-50"
                            >

                              <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                                {new Date(
                                  record.createdAt
                                ).toLocaleDateString()}
                              </td>

                              <td className="px-5 py-4">

                                <p className="font-semibold text-slate-800">
                                  {record.diagnosis}
                                </p>

                              </td>

                              <td className="max-w-xs px-5 py-4 text-sm text-slate-600">

                                <p className="line-clamp-2">
                                  {record.symptoms ||
                                    "-"}
                                </p>

                              </td>

                              <td className="px-5 py-4 text-sm text-slate-600">
                                {record.doctorName ||
                                  "-"}
                              </td>

                              <td className="px-5 py-4">

                                <button
                                  onClick={() =>
                                    setSelectedRecord(
                                      record
                                    )
                                  }
                                  className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                >
                                  <Eye size={15} />
                                  View
                                </button>

                              </td>

                            </tr>

                          ))}

                        </tbody>

                      </table>

                    </div>
                  )}

                </div>

              </>
            )}

          {/* =========================
              VIEW RECORD MODAL
          ========================= */}

          {selectedRecord && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">

              <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

                <div className="flex items-start justify-between border-b border-slate-200 p-6">

                  <div>

                    <h2 className="text-xl font-bold text-slate-900">
                      Medical Record
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      {new Date(
                        selectedRecord.createdAt
                      ).toLocaleString()}
                    </p>

                  </div>

                  <button
                    onClick={() =>
                      setSelectedRecord(null)
                    }
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={20} />
                  </button>

                </div>

                <div className="space-y-5 p-6">

                  <DetailBlock
                    label="Diagnosis"
                    value={selectedRecord.diagnosis}
                  />

                  <DetailBlock
                    label="Symptoms"
                    value={
                      selectedRecord.symptoms ||
                      "-"
                    }
                  />

                  <DetailBlock
                    label="Clinical Notes"
                    value={
                      selectedRecord.notes || "-"
                    }
                  />

                  <DetailBlock
                    label="Doctor"
                    value={
                      selectedRecord.doctorName ||
                      "-"
                    }
                  />

                </div>

                <div className="flex justify-end border-t border-slate-200 p-5">

                  <button
                    onClick={() =>
                      setSelectedRecord(null)
                    }
                    className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800"
                  >
                    Close
                  </button>

                </div>

              </div>

            </div>
          )}

        </main>

      </div>

    </div>
  );
}

/* =========================
   INFO ITEM
========================= */

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
}) {
  return (
    <div className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600 shadow-sm">
        {icon}
      </div>

      <div className="min-w-0">

        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "-"}
        </p>

      </div>

    </div>
  );
}

/* =========================
   DETAIL BLOCK
========================= */

function DetailBlock({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>

      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <div className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
        {value}
      </div>

    </div>
  );
}