import { useState } from "react";
import Sidebar from "../components/DoctorSidebar";
import api from "../services/api";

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

  const [records, setRecords] = useState<MedicalRecord[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [searched, setSearched] = useState(false);

  const [showForm, setShowForm] = useState(false);

  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    diagnosis: "",
    symptoms: "",
    notes: "",
  });

  // =========================
  // SEARCH PATIENT RECORDS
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

      const response = await api.get(
        `/MedicalRecords/patient/${id}`
      );

      setRecords(response.data);
    } catch (err: any) {
      console.error(err);

      setRecords([]);

      if (err.response?.status === 404) {
        setError("Patient was not found.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You are not authorized to view these records.");
      } else {
        setError("Unable to load medical records.");
      }
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // FORM CHANGE
  // =========================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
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

    const id = Number(patientId);

    if (!id) {
      setError("Please enter a valid Patient ID.");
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
        patientId: id,
        diagnosis: formData.diagnosis,
        symptoms: formData.symptoms,
        notes: formData.notes,
      });

      // Clear form
      setFormData({
        diagnosis: "",
        symptoms: "",
        notes: "",
      });

      setShowForm(false);

      // Reload records
      const response = await api.get(
        `/MedicalRecords/patient/${id}`
      );

      setRecords(response.data);
    } catch (err: any) {
      console.error(err);

      if (err.response?.status === 404) {
        setError("Patient was not found.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError(
          "You are not authorized to create medical records."
        );
      } else {
        setError("Unable to create medical record.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">

      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">

        <main className="p-8">

          {/* HEADER */}

          <div>
            <h1 className="text-3xl font-bold">
              Medical Records
            </h1>

            <p className="mt-2 text-gray-500">
              Search and manage medical records of your patients.
            </p>
          </div>

          {/* SEARCH */}

          <div className="mt-8 rounded-2xl bg-white p-6 shadow">

            <h2 className="text-xl font-bold">
              Search Patient
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the patient's numeric ID.
            </p>

            <div className="mt-5 flex max-w-2xl gap-3">

              <input
                type="number"
                min="1"
                placeholder="Patient ID e.g. 1"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="flex-1 rounded-lg border p-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <button
                onClick={searchRecords}
                disabled={loading}
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Searching..." : "Search"}
              </button>

            </div>

          </div>

          {/* ERROR */}

          {error && (
            <div className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          {/* RESULTS */}

          {searched && !loading && !error && (
            <div className="mt-8">

              <div className="mb-5 flex items-center justify-between">

                <div>
                  <h2 className="text-2xl font-bold">
                    Patient #{patientId}
                  </h2>

                  <p className="text-gray-500">
                    Medical Records
                  </p>
                </div>

                <button
                  onClick={() => setShowForm(!showForm)}
                  className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  {showForm
                    ? "Cancel"
                    : "+ Add Medical Record"}
                </button>

              </div>

              {/* ADD RECORD FORM */}

              {showForm && (
                <form
                  onSubmit={handleCreateRecord}
                  className="mb-8 rounded-2xl bg-white p-6 shadow"
                >

                  <h3 className="text-xl font-bold">
                    Add Medical Record
                  </h3>

                  <div className="mt-6">

                    <label className="block text-sm font-medium text-gray-700">
                      Diagnosis
                    </label>

                    <input
                      name="diagnosis"
                      value={formData.diagnosis}
                      onChange={handleChange}
                      placeholder="Enter diagnosis"
                      className="mt-2 w-full rounded-lg border p-3"
                      required
                    />

                  </div>

                  <div className="mt-5">

                    <label className="block text-sm font-medium text-gray-700">
                      Symptoms
                    </label>

                    <textarea
                      name="symptoms"
                      value={formData.symptoms}
                      onChange={handleChange}
                      placeholder="Enter patient symptoms"
                      rows={4}
                      className="mt-2 w-full rounded-lg border p-3"
                    />

                  </div>

                  <div className="mt-5">

                    <label className="block text-sm font-medium text-gray-700">
                      Notes
                    </label>

                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      placeholder="Enter consultation notes"
                      rows={4}
                      className="mt-2 w-full rounded-lg border p-3"
                    />

                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="mt-6 rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : "Save Medical Record"}
                  </button>

                </form>
              )}

              {/* NO RECORDS */}

              {records.length === 0 && (
                <div className="rounded-2xl bg-white p-10 text-center shadow">

                  <div className="text-5xl">
                    📁
                  </div>

                  <h3 className="mt-4 text-xl font-bold">
                    No medical records available
                  </h3>

                  <p className="mt-2 text-gray-500">
                    This patient does not have any medical
                    records yet.
                  </p>

                </div>
              )}

              {/* RECORD LIST */}

              <div className="space-y-5">

                {records.map((record) => (
                  <div
                    key={record.medicalRecordId}
                    className="rounded-2xl bg-white p-6 shadow"
                  >

                    <div className="flex items-start justify-between">

                      <div>
                        <h3 className="text-xl font-bold">
                          {record.diagnosis}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          Added by Dr. {record.doctorName}
                        </p>
                      </div>

                      <span className="text-sm text-gray-500">
                        {new Date(
                          record.createdAt
                        ).toLocaleDateString()}
                      </span>

                    </div>

                    {record.symptoms && (
                      <div className="mt-5">

                        <h4 className="font-semibold">
                          Symptoms
                        </h4>

                        <p className="mt-1 text-gray-600">
                          {record.symptoms}
                        </p>

                      </div>
                    )}

                    {record.notes && (
                      <div className="mt-5">

                        <h4 className="font-semibold">
                          Notes
                        </h4>

                        <p className="mt-1 text-gray-600">
                          {record.notes}
                        </p>

                      </div>
                    )}

                    <div className="mt-5 border-t pt-4 text-sm text-gray-400">
                      Medical Record ID:{" "}
                      {record.medicalRecordId}
                    </div>

                  </div>
                ))}

              </div>

            </div>
          )}

        </main>

      </div>

    </div>
  );
}