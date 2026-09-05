import { useEffect, useState } from "react";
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

interface MedicalDocument {
  medicalDocumentId: number;
  patientId: number;
  uploadedByDoctorId: number;
  fileName: string;
  fileType: string;
  filePath: string;
  uploadedAt: string;
  processingStatus: string;
  ocrText?: string | null;
}

export default function DoctorMedicalRecords() {
  // =========================================================
  // PATIENT / RECORD STATES
  // =========================================================

  const [patientId, setPatientId] = useState("");

  const [patient, setPatient] =
    useState<Patient | null>(null);

  const [records, setRecords] =
    useState<MedicalRecord[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [recordsLoading, setRecordsLoading] =
    useState(false);

  const [error, setError] = useState("");

  const [searched, setSearched] =
    useState(false);

  const [showForm, setShowForm] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [selectedRecord, setSelectedRecord] =
    useState<MedicalRecord | null>(null);

  // =========================================================
  // SAVED DOCUMENT STATES
  // =========================================================

  const [documents, setDocuments] =
    useState<MedicalDocument[]>([]);

  const [documentsLoading, setDocumentsLoading] =
    useState(false);

  const [documentPreviewUrl, setDocumentPreviewUrl] =
    useState<string | null>(null);

  const [documentPreviewType, setDocumentPreviewType] =
    useState<"image" | "pdf" | null>(null);

  const [documentPreviewName, setDocumentPreviewName] =
    useState("");

  // =========================================================
  // NEW FILE UPLOAD STATES
  // =========================================================

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] =
    useState<string | null>(null);

  const [previewType, setPreviewType] =
    useState<"image" | "pdf" | null>(null);

  // =========================================================
  // FORM STATES
  // =========================================================

  const [recordType, setRecordType] =
    useState("Consultation");

  const [formData, setFormData] = useState({
    title: "",
    diagnosis: "",
    symptoms: "",
    notes: "",
  });

  // =========================================================
  // CLEANUP: NEW FILE PREVIEW
  // =========================================================

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // =========================================================
  // CLEANUP: SAVED DOCUMENT PREVIEW
  // =========================================================

  useEffect(() => {
    return () => {
      if (documentPreviewUrl) {
        URL.revokeObjectURL(documentPreviewUrl);
      }
    };
  }, [documentPreviewUrl]);

  // =========================================================
  // CALCULATE AGE
  // =========================================================

  const calculateAge = (dob?: string) => {
    if (!dob) {
      return "-";
    }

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

  // =========================================================
  // PATIENT CODE
  // =========================================================

  const getPatientCode = () => {
    if (!patient) {
      return "";
    }

    return (
      patient.patientCode ||
      `PT-${String(patient.patientId).padStart(5, "0")}`
    );
  };

  // =========================================================
  // LOAD MEDICAL RECORDS
  // =========================================================

  const loadRecords = async (id: number) => {
    try {
      setRecordsLoading(true);

      const response = await api.get(
        `/MedicalRecords/patient/${id}`
      );

      setRecords(response.data);
    } catch (err: any) {
      console.error(
        "Load medical records error:",
        err
      );

      setRecords([]);

      if (err.response?.status === 403) {
        setError(
          "You are not authorized to view these records."
        );
      } else if (err.response?.status === 401) {
        setError(
          "Your session has expired. Please login again."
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

  // =========================================================
  // LOAD SAVED MEDICAL DOCUMENTS
  // =========================================================

  const loadDocuments = async (id: number) => {
    try {
      setDocumentsLoading(true);

      const response = await api.get(
        `/MedicalDocuments/patient/${id}`
      );

      setDocuments(response.data);
    } catch (err: any) {
      console.error(
        "Load medical documents error:",
        err
      );

      setDocuments([]);

      if (err.response?.status === 401) {
        setError(
          "Your session has expired. Please login again."
        );
      } else if (err.response?.status === 403) {
        setError(
          "You are not authorized to view these documents."
        );
      } else {
        setError(
          "Unable to load medical documents."
        );
      }
    } finally {
      setDocumentsLoading(false);
    }
  };

  // =========================================================
  // SEARCH PATIENT
  // =========================================================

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
      setSelectedRecord(null);

      setPatient(null);
      setRecords([]);
      setDocuments([]);

      const patientResponse = await api.get(
        `/Doctor/patients/${id}`
      );

      setPatient(patientResponse.data);

      // Load records and documents
      await loadRecords(id);
      await loadDocuments(id);
    } catch (err: any) {
      console.error(
        "Search patient error:",
        err
      );

      setPatient(null);
      setRecords([]);
      setDocuments([]);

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

  // =========================================================
  // FORM CHANGE
  // =========================================================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // SELECT FILE
  // =========================================================

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");

    // Maximum 10 MB
    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      setError(
        "File size must be less than or equal to 10 MB."
      );

      e.target.value = "";
      return;
    }

    // Allowed extensions
    const allowedExtensions = [
      ".pdf",
      ".jpg",
      ".jpeg",
      ".png",
    ];

    const fileName =
      file.name.toLowerCase();

    const isAllowed =
      allowedExtensions.some(
        (extension) =>
          fileName.endsWith(extension)
      );

    if (!isAllowed) {
      setError(
        "Only PDF, JPG, JPEG and PNG files are allowed."
      );

      e.target.value = "";
      return;
    }

    // Remove previous preview URL
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl =
      URL.createObjectURL(file);

    setSelectedFile(file);
    setPreviewUrl(objectUrl);

    if (
      file.type ===
      "application/pdf"
    ) {
      setPreviewType("pdf");
    } else {
      setPreviewType("image");
    }
  };

  // =========================================================
  // VIEW FILE BEFORE SAVING
  // =========================================================

  const handleViewDocument = () => {
    if (!selectedFile) {
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl =
      URL.createObjectURL(selectedFile);

    setPreviewUrl(objectUrl);

    if (
      selectedFile.type ===
      "application/pdf"
    ) {
      setPreviewType("pdf");
    } else {
      setPreviewType("image");
    }
  };

  // =========================================================
  // REMOVE SELECTED FILE
  // =========================================================

  const removeSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(null);
    setPreviewUrl(null);
    setPreviewType(null);
  };

  // =========================================================
  // CLOSE NEW FILE PREVIEW
  // =========================================================

  const closeDocumentPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(null);
    setPreviewType(null);
  };

  // =========================================================
  // VIEW SAVED DOCUMENT
  // =========================================================

  const handleViewSavedDocument = async (
    document: MedicalDocument
  ) => {
    try {
      setError("");

      const response = await api.get(
        `/MedicalDocuments/${document.medicalDocumentId}/file`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob(
        [response.data],
        {
          type: document.fileType,
        }
      );

      const url =
        URL.createObjectURL(blob);

      setDocumentPreviewUrl(url);

      setDocumentPreviewName(
        document.fileName
      );

      if (
        document.fileType ===
        "application/pdf"
      ) {
        setDocumentPreviewType("pdf");
      } else {
        setDocumentPreviewType("image");
      }
    } catch (err: any) {
      console.error(
        "View saved document error:",
        err
      );

      setError(
        "Unable to open the saved document."
      );
    }
  };

  // =========================================================
  // CLOSE SAVED DOCUMENT PREVIEW
  // =========================================================

  const closeSavedDocumentPreview = () => {
    if (documentPreviewUrl) {
      URL.revokeObjectURL(
        documentPreviewUrl
      );
    }

    setDocumentPreviewUrl(null);
    setDocumentPreviewType(null);
    setDocumentPreviewName("");
  };

  // =========================================================
  // CREATE MEDICAL RECORD + UPLOAD DOCUMENT
  // =========================================================

  const handleCreateRecord = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!patient) {
      setError(
        "Please search for a patient first."
      );
      return;
    }

    if (!formData.diagnosis.trim()) {
      setError("Diagnosis is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      // =====================================================
      // STEP 1: CREATE MEDICAL RECORD
      // =====================================================

      await api.post("/MedicalRecords", {
        patientId: patient.patientId,
        diagnosis:
          formData.diagnosis.trim(),
        symptoms:
          formData.symptoms.trim(),
        notes:
          formData.notes.trim(),
      });

      // =====================================================
      // STEP 2: UPLOAD MEDICAL DOCUMENT
      // =====================================================

      if (selectedFile) {
        const documentFormData =
          new FormData();

        documentFormData.append(
          "PatientId",
          String(patient.patientId)
        );

        documentFormData.append(
          "File",
          selectedFile
        );

        await api.post(
          "/MedicalDocuments",
          documentFormData,
          {
            headers: {
              "Content-Type":
                "multipart/form-data",
            },
          }
        );
      }

      // =====================================================
      // STEP 3: RESET FORM
      // =====================================================

      setFormData({
        title: "",
        diagnosis: "",
        symptoms: "",
        notes: "",
      });

      setRecordType("Consultation");

      removeSelectedFile();

      setShowForm(false);

      // =====================================================
      // STEP 4: RELOAD RECORDS + DOCUMENTS
      // =====================================================

      await loadRecords(
        patient.patientId
      );

      await loadDocuments(
        patient.patientId
      );
    } catch (err: any) {
      console.error(
        "Create medical record error:",
        err
      );

      if (err.response?.status === 400) {
        setError(
          err.response?.data?.message ||
            err.response?.data ||
            "Invalid medical record or document."
        );
      } else if (
        err.response?.status === 404
      ) {
        setError(
          "Patient was not found."
        );
      } else if (
        err.response?.status === 401
      ) {
        setError(
          "Your session has expired. Please login again."
        );
      } else if (
        err.response?.status === 403
      ) {
        setError(
          "You are not authorized to create medical records or upload documents."
        );
      } else {
        setError(
          "Unable to save the medical record or upload the document."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // CLOSE FORM
  // =========================================================

  const closeForm = () => {
    setShowForm(false);

    setFormData({
      title: "",
      diagnosis: "",
      symptoms: "",
      notes: "",
    });

    setRecordType("Consultation");

    removeSelectedFile();

    setError("");
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="flex h-screen bg-slate-50">

      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">

        <main className="p-6 md:p-8">

          {/* =================================================
              HEADER
          ================================================= */}

          <div className="mb-8">

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Medical Records
            </h1>

            <p className="mt-2 text-slate-500">
              Search patients, view their medical
              information and manage medical records.
            </p>

          </div>

          {/* =================================================
              SEARCH
          ================================================= */}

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

            <div className="mt-5 flex max-w-2xl gap-3">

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
                className="h-11 flex-1 rounded-xl border border-slate-300 px-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <button
                onClick={searchRecords}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Search size={18} />

                {loading
                  ? "Searching..."
                  : "Search"}
              </button>

            </div>

          </div>

          {/* =================================================
              ERROR
          ================================================= */}

          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">

              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0"
              />

              <p className="text-sm font-medium">
                {error}
              </p>

            </div>
          )}

          {/* =================================================
              PATIENT CONTENT
          ================================================= */}

          {loading && (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">

              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

              <p className="mt-4 text-sm text-slate-500">
                Loading patient information...
              </p>

            </div>
          )}

          {searched &&
            !loading &&
            patient && (
              <>

                {/* =================================================
                    PATIENT INFORMATION
                ================================================= */}

                <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                  <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">

                    <div className="flex items-center gap-3">

                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                        <User size={24} />
                      </div>

                      <div>

                        <h2 className="text-xl font-bold text-slate-900">
                          Patient Information
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                          {getPatientCode()}
                        </p>

                      </div>

                    </div>

                  </div>

                  <div className="grid gap-4 p-6 md:grid-cols-2 lg:grid-cols-3">

                    <InfoItem
                      icon={<User size={18} />}
                      label="Full Name"
                      value={patient.fullName}
                    />

                    <InfoItem
                      icon={<User size={18} />}
                      label="Gender"
                      value={patient.gender}
                    />

                    <InfoItem
                      icon={<Calendar size={18} />}
                      label="Age"
                      value={String(
                        calculateAge(patient.dob)
                      )}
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

                  <div className="mx-6 mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">

                    <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                      Emergency Contact
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-800">
                      {patient.emergencyContact || "-"}
                    </p>

                  </div>

                </div>

                {/* =================================================
                    MEDICAL RECORD HEADER
                ================================================= */}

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

                {/* =================================================
                    ADD MEDICAL RECORD FORM
                ================================================= */}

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
                          </span>

                          {" "}— {patient.fullName}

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

                    <div className="grid gap-5 md:grid-cols-2">

                      {/* RECORD TYPE */}

                      <div>

                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Record Type
                        </label>

                        <select
                          value={recordType}
                          onChange={(e) =>
                            setRecordType(
                              e.target.value
                            )
                          }
                          className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >

                          <option value="Consultation">
                            Consultation
                          </option>

                          <option value="Lab Report">
                            Lab Report
                          </option>

                          <option value="Prescription">
                            Prescription
                          </option>

                          <option value="Discharge Summary">
                            Discharge Summary
                          </option>

                          <option value="Medical Report">
                            Medical Report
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
                          required
                          className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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

                      {/* =================================================
                          FILE UPLOAD
                      ================================================= */}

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

                          <p className="mt-1 text-xs text-slate-400">
                            Maximum file size: 10 MB
                          </p>

                          <span className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-blue-600 shadow-sm ring-1 ring-slate-200">
                            Choose File
                          </span>

                          <input
                            type="file"
                            hidden
                            accept=".pdf,.jpg,.jpeg,.png"
                            onChange={handleFileChange}
                          />

                        </label>

                        {/* SELECTED FILE */}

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
                              onClick={
                                handleViewDocument
                              }
                              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                            >
                              <Eye size={15} />
                              View
                            </button>

                            <button
                              type="button"
                              onClick={
                                removeSelectedFile
                              }
                              className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-red-600"
                              title="Remove file"
                            >
                              <X size={18} />
                            </button>

                          </div>
                        )}

                      </div>

                    </div>

                    {/* FORM BUTTONS */}

                    <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">

                      <button
                        type="button"
                        onClick={closeForm}
                        disabled={saving}
                        className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {saving
                          ? selectedFile
                            ? "Saving & Uploading..."
                            : "Saving..."
                          : "Save Medical Record"}
                      </button>

                    </div>

                  </form>
                )}

                {/* =================================================
                    MEDICAL HISTORY TABLE
                ================================================= */}

                <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

                  <div className="border-b border-slate-200 px-6 py-5">

                    <div className="flex items-center justify-between">

                      <div>

                        <h3 className="font-bold text-slate-900">
                          Medical History
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          Previous medical records
                        </p>

                      </div>

                      <div className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">

                        {records.length}{" "}

                        {records.length === 1
                          ? "Record"
                          : "Records"}

                      </div>

                    </div>

                  </div>

                  {recordsLoading ? (

                    <div className="p-10 text-center">

                      <div className="mx-auto h-7 w-7 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

                      <p className="mt-3 text-sm text-slate-500">
                        Loading records...
                      </p>

                    </div>

                  ) : records.length === 0 ? (

                    <div className="p-10 text-center">

                      <div className="text-5xl">
                        📁
                      </div>

                      <h3 className="mt-4 text-xl font-bold text-slate-900">
                        No medical records available
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        This patient does not have any
                        medical records yet.
                      </p>

                    </div>

                  ) : (

                    <div className="overflow-x-auto">

                      <table className="w-full">

                        <thead>

                          <tr className="border-b border-slate-200 bg-slate-50 text-left">

                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Date
                            </th>

                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Diagnosis
                            </th>

                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Symptoms
                            </th>

                            <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Doctor
                            </th>

                            <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                              Action
                            </th>

                          </tr>

                        </thead>

                        <tbody className="divide-y divide-slate-100">

                          {records.map(
                            (record) => (

                              <tr
                                key={
                                  record.medicalRecordId
                                }
                                className="transition hover:bg-slate-50"
                              >

                                <td className="px-6 py-4">

                                  <p className="text-sm font-medium text-slate-800">
                                    {new Date(
                                      record.createdAt
                                    ).toLocaleDateString()}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-400">
                                    {new Date(
                                      record.createdAt
                                    ).toLocaleTimeString(
                                      [],
                                      {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      }
                                    )}
                                  </p>

                                </td>

                                <td className="px-6 py-4">

                                  <p className="max-w-xs text-sm font-semibold text-slate-800">
                                    {record.diagnosis}
                                  </p>

                                </td>

                                <td className="px-6 py-4">

                                  <p className="max-w-xs truncate text-sm text-slate-600">
                                    {record.symptoms || "-"}
                                  </p>

                                </td>

                                <td className="px-6 py-4">

                                  <p className="text-sm text-slate-700">
                                    {record.doctorName}
                                  </p>

                                </td>

                                <td className="px-6 py-4 text-right">

                                  <button
                                    onClick={() =>
                                      setSelectedRecord(
                                        record
                                      )
                                    }
                                    className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                                  >

                                    <Eye
                                      size={15}
                                    />

                                    View

                                  </button>

                                </td>

                              </tr>

                            )
                          )}

                        </tbody>

                      </table>

                    </div>

                  )}

                </div>

              </>
            )}

          {/* =================================================
              NEW FILE PREVIEW MODAL
          ================================================= */}

          {previewUrl && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/70 p-4">

              <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">

                  <div className="flex min-w-0 items-center gap-3">

                    <FileText
                      size={20}
                      className="shrink-0 text-blue-600"
                    />

                    <div className="min-w-0">

                      <h2 className="truncate text-lg font-bold text-slate-900">
                        Document Preview
                      </h2>

                      {selectedFile && (
                        <p className="truncate text-xs text-slate-500">
                          {selectedFile.name}
                        </p>
                      )}

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={
                      closeDocumentPreview
                    }
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={20} />
                  </button>

                </div>

                <div className="flex min-h-[60vh] flex-1 items-center justify-center overflow-auto bg-slate-100 p-4">

                  {previewType === "image" && (
                    <img
                      src={previewUrl}
                      alt="Medical document preview"
                      className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-lg"
                    />
                  )}

                  {previewType === "pdf" && (
                    <iframe
                      src={previewUrl}
                      title="Medical document PDF preview"
                      className="h-[75vh] w-full rounded-lg border border-slate-300 bg-white"
                    />
                  )}

                </div>

                <div className="flex justify-end border-t border-slate-200 p-4">

                  <button
                    type="button"
                    onClick={
                      closeDocumentPreview
                    }
                    className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800"
                  >
                    Close Preview
                  </button>

                </div>

              </div>

            </div>
          )}

          {/* =================================================
              MEDICAL RECORD MODAL
          ================================================= */}

          {selectedRecord && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">

              <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

                {/* HEADER */}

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

                {/* CONTENT */}

                <div className="space-y-5 p-6">

                  <DetailBlock
                    label="Diagnosis"
                    value={
                      selectedRecord.diagnosis
                    }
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
                      selectedRecord.notes ||
                      "-"
                    }
                  />

                  <DetailBlock
                    label="Doctor"
                    value={
                      selectedRecord.doctorName ||
                      "-"
                    }
                  />

                  {/* =================================================
                      SAVED MEDICAL DOCUMENTS
                  ================================================= */}

                  <div>

                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Medical Documents
                    </p>

                    {documentsLoading ? (

                      <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                        Loading documents...
                      </div>

                    ) : documents.length === 0 ? (

                      <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                        No medical documents uploaded.
                      </div>

                    ) : (

                      <div className="space-y-3">

                        {documents.map(
                          (document) => (

                            <div
                              key={
                                document.medicalDocumentId
                              }
                              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                            >

                              {/* ICON */}

                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">

                                <FileText
                                  size={21}
                                />

                              </div>

                              {/* DETAILS */}

                              <div className="min-w-0 flex-1">

                                <p className="truncate text-sm font-semibold text-slate-800">
                                  {document.fileName}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">

                                  {document.fileType}

                                  {" • "}

                                  {new Date(
                                    document.uploadedAt
                                  ).toLocaleString()}

                                </p>

                                <p className="mt-1 text-xs font-medium text-amber-600">

                                  Processing Status:{" "}

                                  {document.processingStatus}

                                </p>

                              </div>

                              {/* VIEW BUTTON */}

                              <button
                                type="button"
                                onClick={() =>
                                  handleViewSavedDocument(
                                    document
                                  )
                                }
                                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                              >

                                <Eye
                                  size={15}
                                />

                                View Document

                              </button>

                            </div>

                          )
                        )}

                      </div>

                    )}

                  </div>

                </div>

                {/* FOOTER */}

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

          {/* =================================================
              SAVED DOCUMENT PREVIEW MODAL
          ================================================= */}

          {documentPreviewUrl && (
            <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/80 p-4">

              <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

                {/* HEADER */}

                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">

                  <div className="flex min-w-0 items-center gap-3">

                    <FileText
                      size={20}
                      className="shrink-0 text-blue-600"
                    />

                    <div className="min-w-0">

                      <h2 className="text-lg font-bold text-slate-900">
                        Saved Medical Document
                      </h2>

                      <p className="truncate text-xs text-slate-500">
                        {documentPreviewName}
                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={
                      closeSavedDocumentPreview
                    }
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={20} />
                  </button>

                </div>

                {/* DOCUMENT */}

                <div className="flex min-h-[60vh] flex-1 items-center justify-center overflow-auto bg-slate-100 p-4">

                  {documentPreviewType ===
                    "image" && (

                    <img
                      src={
                        documentPreviewUrl
                      }
                      alt="Saved medical document"
                      className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-lg"
                    />

                  )}

                  {documentPreviewType ===
                    "pdf" && (

                    <iframe
                      src={
                        documentPreviewUrl
                      }
                      title="Saved medical document"
                      className="h-[75vh] w-full rounded-lg border border-slate-300 bg-white"
                    />

                  )}

                </div>

                {/* FOOTER */}

                <div className="flex justify-end border-t border-slate-200 p-4">

                  <button
                    type="button"
                    onClick={
                      closeSavedDocumentPreview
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

/* =========================================================
   INFO ITEM
========================================================= */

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

/* =========================================================
   DETAIL BLOCK
========================================================= */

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