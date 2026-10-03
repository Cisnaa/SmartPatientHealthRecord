import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../services/api";
import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import {
  getDoctorProfile,
  type DoctorProfile,
} from "../services/doctorService";
import {
  getMedicalSummary,
  getMedicalTestResults,
  runOcr,
  type MedicalDocument,
  type MedicalSummary,
  type MedicalTestResult,
} from "../services/medicalDocumentService";
import {
  Activity,
  AlertCircle,
  Brain,
  Briefcase,
  Calendar,
  CheckCircle2,
  Droplets,
  Eye,
  FileText,
  Loader2,
  MapPin,
  Phone,
  Plus,
  RefreshCw,
  ScanText,
  Search,
  Trash2,
  TrendingUp,
  Upload,
  User,
  X,
} from "lucide-react";

interface Patient {
  patientId: number;
  fullName: string;
  gender?: string;
  dob?: string;
  bloodGroup?: string;
  phone?: string;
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
  const [searchParams, setSearchParams] = useSearchParams();

  // =========================================================
  // PATIENT / RECORD STATES
  // =========================================================

  const [patientId, setPatientId] = useState(
    searchParams.get("patientId") ?? ""
  );

  const [patient, setPatient] = useState<Patient | null>(null);

  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);

  const [records, setRecords] = useState<MedicalRecord[]>([]);

  const [loading, setLoading] = useState(false);

  const [recordsLoading, setRecordsLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [searched, setSearched] = useState(false);

  const [showForm, setShowForm] = useState(false);

  const [saving, setSaving] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(
    null
  );

  const [recordToDelete, setRecordToDelete] = useState<MedicalRecord | null>(
    null
  );

  const [deletingId, setDeletingId] = useState<number | null>(null);

  // =========================================================
  // SAVED DOCUMENT STATES
  // =========================================================

  const [documents, setDocuments] = useState<MedicalDocument[]>([]);

  const [documentsLoading, setDocumentsLoading] = useState(false);

  const [documentPreviewUrl, setDocumentPreviewUrl] = useState<string | null>(
    null
  );

  const [documentPreviewType, setDocumentPreviewType] = useState<
    "image" | "pdf" | null
  >(null);

  const [documentPreviewName, setDocumentPreviewName] = useState("");

  // =========================================================
  // NEW FILE UPLOAD STATES
  // =========================================================

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [previewType, setPreviewType] = useState<"image" | "pdf" | null>(null);

  const [showNewFilePreview, setShowNewFilePreview] = useState(false);

  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // =========================================================
  // OCR STATE
  // =========================================================

  const [ocrRunningId, setOcrRunningId] = useState<number | null>(null);

  // =========================================================
  // TEST RESULTS STATE
  // =========================================================

  const [showTestResults, setShowTestResults] = useState(false);

  const [testResults, setTestResults] = useState<MedicalTestResult[]>([]);

  const [testResultsLoading, setTestResultsLoading] = useState(false);

  const [testResultsError, setTestResultsError] = useState("");

  const [testResultsDocumentName, setTestResultsDocumentName] = useState("");

  // =========================================================
  // AI SUMMARY STATE
  // =========================================================

  const [showSummary, setShowSummary] = useState(false);

  const [medicalSummary, setMedicalSummary] = useState<MedicalSummary | null>(
    null
  );

  const [summaryLoading, setSummaryLoading] = useState(false);

  const [summaryError, setSummaryError] = useState("");

  const [summaryDocumentName, setSummaryDocumentName] = useState("");

  // =========================================================
  // FORM STATES
  // =========================================================

  const [formData, setFormData] = useState({
    diagnosis: "",
    symptoms: "",
    notes: "",
  });

  // =========================================================
  // LOAD DOCTOR PROFILE (for sidebar/topbar)
  // =========================================================

  useEffect(() => {
    getDoctorProfile()
      .then((response) => setDoctor(response.data))
      .catch(() => {
        /* Header simply won't render; page remains usable. */
      });
  }, []);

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

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference = today.getMonth() - birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  };

  const getPatientCode = () => {
    if (!patient) return "";
    return `PT-${String(patient.patientId).padStart(5, "0")}`;
  };

  // =========================================================
  // LOAD MEDICAL RECORDS
  // =========================================================

  const loadRecords = useCallback(async (id: number) => {
    try {
      setRecordsLoading(true);

      const response = await api.get(`/MedicalRecords/patient/${id}`);

      setRecords(response.data);
    } catch (err: any) {
      console.error("Load medical records error:", err);
      setRecords([]);

      if (err.response?.status === 403) {
        setError("You are not authorized to view these records.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else {
        setError("Unable to load medical records.");
      }
    } finally {
      setRecordsLoading(false);
    }
  }, []);

  // =========================================================
  // DELETE MEDICAL RECORD
  // =========================================================

  const handleDeleteRecord = async () => {
    if (!recordToDelete) {
      return;
    }

    const recordId = recordToDelete.medicalRecordId;

    try {
      setDeletingId(recordId);
      setError("");
      setSuccess("");

      await api.delete(`/MedicalRecords/${recordId}`);

      setRecords((previous) =>
        previous.filter((record) => record.medicalRecordId !== recordId)
      );

      setSelectedRecord((previous) =>
        previous?.medicalRecordId === recordId ? null : previous
      );

      setRecordToDelete(null);

      setSuccess("Medical record deleted successfully.");
    } catch (err: any) {
      console.error("Delete medical record error:", err);

      if (err.response?.status === 404) {
        setError("Medical record was not found.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You are not authorized to delete medical records.");
      } else if (err.response?.status === 409) {
        setError(
          err.response?.data ||
            "This medical record has linked medical documents and cannot be deleted."
        );
      } else {
        setError("Unable to delete the medical record.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  // =========================================================
  // LOAD SAVED MEDICAL DOCUMENTS
  // =========================================================

  const loadDocuments = useCallback(async (id: number) => {
    try {
      setDocumentsLoading(true);

      const response = await api.get(`/MedicalDocuments/patient/${id}`);

      setDocuments(response.data);
    } catch (err: any) {
      console.error("Load medical documents error:", err);
      setDocuments([]);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You are not authorized to view these documents.");
      } else {
        setError("Unable to load medical documents.");
      }
    } finally {
      setDocumentsLoading(false);
    }
  }, []);

  // =========================================================
  // SEARCH PATIENT
  // =========================================================

  const loadPatient = useCallback(
    async (rawId: string) => {
      setError("");
      setSuccess("");
      setShowForm(false);
      setSelectedRecord(null);
      setPatient(null);
      setRecords([]);
      setDocuments([]);

      if (!rawId.trim()) {
        setError("Please enter a Patient ID.");
        setSearched(false);
        return;
      }

      const id = Number(rawId);

      if (!Number.isInteger(id) || id <= 0) {
        setError("Please enter a valid Patient ID.");
        setSearched(false);
        return;
      }

      try {
        setLoading(true);
        setSearched(true);

        const patientResponse = await api.get(`/Doctor/patients/${id}`);

        setPatient(patientResponse.data);

        await loadRecords(id);
        await loadDocuments(id);
      } catch (err: any) {
        console.error("Search patient error:", err);

        setPatient(null);
        setRecords([]);
        setDocuments([]);

        if (err.response?.status === 404) {
          setError("Patient was not found.");
        } else if (err.response?.status === 401) {
          setError("Your session has expired. Please login again.");
        } else if (err.response?.status === 403) {
          setError("You are not authorized to view this patient.");
        } else {
          setError("Unable to load patient details.");
        }
      } finally {
        setLoading(false);
      }
    },
    [loadRecords, loadDocuments]
  );

  // Auto-load when arriving with ?patientId=
  useEffect(() => {
    const idFromUrl = searchParams.get("patientId");

    if (idFromUrl) {
      setPatientId(idFromUrl);
      loadPatient(idFromUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get("patientId")]);

  // Auto-scroll to upload section if requested
  useEffect(() => {
    if (patient && searchParams.get("action") === "upload") {
      const timer = setTimeout(() => {
        const el = document.getElementById("medical-documents-upload");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [patient, searchParams]);

  const searchRecords = () => {
    setSearchParams(
      patientId.trim() ? { patientId: patientId.trim() } : {},
      { replace: true }
    );

    loadPatient(patientId);
  };

  // =========================================================
  // FORM CHANGE
  // =========================================================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    setError("");
    setSuccess("");

    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      setError("File size must be less than or equal to 10 MB.");
      e.target.value = "";
      return;
    }

    const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];
    const fileName = file.name.toLowerCase();

    const isAllowed = allowedExtensions.some((extension) =>
      fileName.endsWith(extension)
    );

    if (!isAllowed) {
      setError("Only PDF, JPG, JPEG and PNG files are allowed.");
      e.target.value = "";
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);

    setSelectedFile(file);
    setPreviewUrl(objectUrl);
    setPreviewType(file.type === "application/pdf" ? "pdf" : "image");
    setShowNewFilePreview(false);
  };

  const removeSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setSelectedFile(null);
    setPreviewUrl(null);
    setPreviewType(null);
    setShowNewFilePreview(false);
  };

  const closeDocumentPreview = () => {
    setShowNewFilePreview(false);
  };

  // =========================================================
  // VIEW SAVED DOCUMENT
  // =========================================================

  const handleViewSavedDocument = async (document: MedicalDocument) => {
    try {
      setError("");

      const response = await api.get(
        `/MedicalDocuments/${document.medicalDocumentId}/file`,
        { responseType: "blob" }
      );

      const blob = new Blob([response.data], { type: document.fileType });
      const url = URL.createObjectURL(blob);

      setDocumentPreviewUrl(url);
      setDocumentPreviewName(document.fileName);
      setDocumentPreviewType(
        document.fileType === "application/pdf" ? "pdf" : "image"
      );
    } catch (err) {
      console.error("View saved document error:", err);
      setError("Unable to open the saved document.");
    }
  };

  const closeSavedDocumentPreview = () => {
    if (documentPreviewUrl) {
      URL.revokeObjectURL(documentPreviewUrl);
    }

    setDocumentPreviewUrl(null);
    setDocumentPreviewType(null);
    setDocumentPreviewName("");
  };

  // =========================================================
  // UPLOAD MEDICAL DOCUMENT (standalone)
  // =========================================================

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!patient) {
      setError("Please search for a patient first.");
      return;
    }

    if (!selectedFile) {
      setError("Please choose a medical document to upload.");
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const documentFormData = new FormData();
      documentFormData.append("PatientId", String(patient.patientId));
      documentFormData.append("File", selectedFile);

      await api.post("/MedicalDocuments", documentFormData);

      removeSelectedFile();

      setSuccess(
        "Medical document uploaded successfully. You can now run OCR on it."
      );

      await loadDocuments(patient.patientId);
    } catch (err: any) {
      console.error("Upload medical document error:", err);

      if (err.response?.status === 400) {
        setError(
          err.response?.data?.message ||
            err.response?.data ||
            "Invalid medical document."
        );
      } else if (err.response?.status === 404) {
        setError("Patient was not found.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You are not authorized to upload documents.");
      } else {
        setError("Unable to upload the medical document.");
      }
    } finally {
      setUploading(false);
    }
  };

  // =========================================================
  // RUN OCR
  // =========================================================

  const handleRunOcr = async (document: MedicalDocument) => {
    try {
      setOcrRunningId(document.medicalDocumentId);
      setError("");
      setSuccess("");

      const response = await runOcr(document.medicalDocumentId);

      const status = response.data?.processingStatus;

      if (status === "Completed") {
        setSuccess(
          `OCR completed for "${document.fileName}". Test results are ready to view.`
        );
      } else {
        setSuccess(`OCR finished for "${document.fileName}".`);
      }

      if (patient) {
        await loadDocuments(patient.patientId);
      }
    } catch (err: any) {
      console.error("Run OCR error:", err);

      if (err.response?.status === 400) {
        setError(
          err.response?.data?.message ||
            err.response?.data ||
            "OCR completed but no text could be extracted from the document."
        );
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You are not authorized to run OCR on this document.");
      } else if (err.response?.status === 404) {
        setError("The document file could not be found on the server.");
      } else {
        setError("Medical document processing failed. Please try again.");
      }

      if (patient) {
        await loadDocuments(patient.patientId);
      }
    } finally {
      setOcrRunningId(null);
    }
  };

  // =========================================================
  // VIEW TEST RESULTS
  // =========================================================

  const handleViewTestResults = async (document: MedicalDocument) => {
    setShowTestResults(true);
    setTestResultsDocumentName(document.fileName);
    setTestResults([]);
    setTestResultsError("");
    setTestResultsLoading(true);

    try {
      const response = await getMedicalTestResults(
        document.medicalDocumentId
      );

      setTestResults(response.data);
    } catch (err) {
      console.error("Unable to load medical test results:", err);
      setTestResultsError("Unable to load extracted test results.");
    } finally {
      setTestResultsLoading(false);
    }
  };

  const closeTestResults = () => {
    setShowTestResults(false);
    setTestResults([]);
    setTestResultsError("");
    setTestResultsDocumentName("");
  };

  // =========================================================
  // VIEW AI SUMMARY
  // =========================================================

  const handleViewSummary = async (document: MedicalDocument) => {
    setShowSummary(true);
    setSummaryDocumentName(document.fileName);
    setMedicalSummary(null);
    setSummaryError("");
    setSummaryLoading(true);

    try {
      const response = await getMedicalSummary(document.medicalDocumentId);

      setMedicalSummary(response.data);
    } catch (err) {
      console.error("Unable to load medical summary:", err);
      setSummaryError("Unable to load the AI medical summary.");
    } finally {
      setSummaryLoading(false);
    }
  };

  const closeSummary = () => {
    setShowSummary(false);
    setMedicalSummary(null);
    setSummaryError("");
    setSummaryDocumentName("");
  };

  // =========================================================
  // CREATE MEDICAL RECORD
  // =========================================================

  const handleCreateRecord = async (e: React.FormEvent) => {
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
      setSuccess("");

      await api.post<MedicalRecord>("/MedicalRecords", {
        patientId: patient.patientId,
        diagnosis: formData.diagnosis.trim(),
        symptoms: formData.symptoms.trim(),
        notes: formData.notes.trim(),
      });

      setFormData({ diagnosis: "", symptoms: "", notes: "" });
      setShowForm(false);

      setSuccess("Medical record saved successfully.");

      await loadRecords(patient.patientId);
    } catch (err: any) {
      console.error("Create medical record error:", err);

      if (err.response?.status === 400) {
        setError(
          err.response?.data?.message ||
            err.response?.data ||
            "Invalid medical record."
        );
      } else if (err.response?.status === 404) {
        setError("Patient was not found.");
      } else if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You are not authorized to create medical records.");
      } else {
        setError("Unable to save the medical record.");
      }
    } finally {
      setSaving(false);
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setFormData({ diagnosis: "", symptoms: "", notes: "" });
    setError("");
  };

  // =========================================================
  // STATUS HELPERS
  // =========================================================

  const getTestStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-700";
      case "low":
        return "bg-orange-100 text-orange-700";
      case "normal":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getDocumentStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "failed":
        return "bg-red-100 text-red-700";
      case "processing":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="flex h-screen bg-slate-100">
      <DoctorSidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-auto">
        {doctor && <DoctorTopBar doctor={doctor} />}

        <main className="mx-auto w-full max-w-6xl p-6 md:p-8">
          {/* HEADER */}
          <div className="mb-8">
            <p className="text-sm font-semibold text-emerald-600">
              CLINICAL WORKFLOW
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Medical Records
            </h1>

            <p className="mt-2 text-slate-500">
              Search patients, review their history, record consultations,
              upload medical documents, run OCR and view extracted results and
              AI summaries.
            </p>
          </div>

          {/* SEARCH */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Search size={22} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Find Patient
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter the patient's numeric ID, or use the{" "}
                  <Link
                    to="/doctor/patients"
                    className="font-semibold text-emerald-700 hover:underline"
                  >
                    Patients
                  </Link>{" "}
                  page to search by name, code or phone.
                </p>
              </div>
            </div>

            <div className="mt-5 flex max-w-2xl flex-col gap-3 sm:flex-row">
              <input
                type="number"
                min="1"
                placeholder="Patient ID e.g. 1"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    searchRecords();
                  }
                }}
                className="h-11 flex-1 rounded-xl border border-slate-300 px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />

              <button
                onClick={searchRecords}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Search size={18} />
                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>

          {/* MESSAGES */}
          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
              <AlertCircle size={20} className="mt-0.5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-700">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
              <p className="text-sm font-medium">{success}</p>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading patient information...
              </p>
            </div>
          )}

          {/* PATIENT CONTENT */}
          {searched && !loading && patient && (
            <>
              {/* PATIENT INFORMATION */}
              <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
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

                    <Link
                      to={`/doctor/patients/${patient.patientId}/trends`}
                      className="inline-flex items-center gap-2 self-start rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-700 shadow-2xs transition hover:bg-indigo-100 sm:self-auto"
                    >
                      <TrendingUp size={16} />
                      <span>View Health Trends</span>
                    </Link>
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
                    value={String(calculateAge(patient.dob))}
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
                    label="Patient Code"
                    value={getPatientCode()}
                  />
                  <InfoItem
                    icon={<MapPin size={18} />}
                    label="Address"
                    value="Not provided"
                  />
                </div>
              </div>

              {/* MEDICAL HISTORY */}
              <div className="mb-4 mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Medical History
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Medical records of {patient.fullName}.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setError("");
                    setSuccess("");
                    setShowForm(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  <Plus size={18} />
                  New Consultation
                </button>
              </div>

              {/* ADD RECORD FORM */}
              {showForm && (
                <form
                  onSubmit={handleCreateRecord}
                  className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="mb-6 flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">
                        New Consultation
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Patient:{" "}
                        <span className="font-semibold text-emerald-600">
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

                  <div className="grid gap-5">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Diagnosis <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="diagnosis"
                        value={formData.diagnosis}
                        onChange={handleChange}
                        placeholder="Enter diagnosis"
                        required
                        className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Symptoms
                      </label>
                      <textarea
                        name="symptoms"
                        value={formData.symptoms}
                        onChange={handleChange}
                        placeholder="Enter patient symptoms"
                        rows={4}
                        className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Clinical Notes
                      </label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Enter consultation notes"
                        rows={4}
                        className="w-full rounded-xl border border-slate-300 px-3 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                      />
                    </div>
                  </div>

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
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving && <Loader2 size={16} className="animate-spin" />}
                      {saving ? "Saving..." : "Save Consultation"}
                    </button>
                  </div>
                </form>
              )}

              {/* MEDICAL HISTORY TABLE */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-6 py-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Consultation Records
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        Previous medical records
                      </p>
                    </div>

                    <div className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
                      {records.length}{" "}
                      {records.length === 1 ? "Record" : "Records"}
                    </div>
                  </div>
                </div>

                {recordsLoading ? (
                  <div className="p-10 text-center">
                    <div className="mx-auto h-7 w-7 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
                    <p className="mt-3 text-sm text-slate-500">
                      Loading records...
                    </p>
                  </div>
                ) : records.length === 0 ? (
                  <div className="p-10 text-center">
                    <div className="text-5xl">📁</div>
                    <h3 className="mt-4 text-xl font-bold text-slate-900">
                      No medical records available
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                      This patient does not have any medical records yet.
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
                        {records.map((record) => (
                          <tr
                            key={record.medicalRecordId}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="px-6 py-4">
                              <p className="text-sm font-medium text-slate-800">
                                {new Date(record.createdAt).toLocaleDateString()}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                {new Date(record.createdAt).toLocaleTimeString(
                                  [],
                                  { hour: "2-digit", minute: "2-digit" }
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
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setSelectedRecord(record)}
                                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                >
                                  <Eye size={15} />
                                  View
                                </button>

                                <button
                                  onClick={() => {
                                    setError("");
                                    setSuccess("");
                                    setRecordToDelete(record);
                                  }}
                                  disabled={
                                    deletingId === record.medicalRecordId
                                  }
                                  aria-label="Delete medical record"
                                  title="Delete medical record"
                                  className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {deletingId ===
                                  record.medicalRecordId ? (
                                    <Loader2
                                      size={15}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Trash2 size={15} />
                                  )}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* MEDICAL DOCUMENTS */}
              <div className="mt-8">
                <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      Medical Documents
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Upload lab reports or prescriptions, run OCR and review
                      extracted results.
                    </p>
                  </div>
                </div>

                {/* UPLOAD CARD */}
                <form
                  id="medical-documents-upload"
                  onSubmit={handleUploadDocument}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <Upload size={22} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Upload Medical Document
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        PDF, JPG, JPEG or PNG · Maximum 10 MB
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50">
                      <Upload size={18} className="text-emerald-600 shrink-0" />
                      <span className="truncate">
                        {selectedFile
                          ? `${selectedFile.name} (${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)`
                          : "Choose a file to upload (click or drag & drop)"}
                      </span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        hidden
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleFileChange}
                      />
                    </label>

                    {!selectedFile ? (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                      >
                        <Upload size={16} />
                        Browse File
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setShowNewFilePreview(true)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye size={16} />
                          Preview
                        </button>

                        <button
                          type="button"
                          onClick={removeSelectedFile}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <X size={16} />
                          Remove
                        </button>

                        <button
                          type="submit"
                          disabled={uploading}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 shadow-sm"
                        >
                          {uploading && (
                            <Loader2 size={16} className="animate-spin" />
                          )}
                          {uploading ? "Uploading..." : "Upload Document"}
                        </button>
                      </>
                    )}
                  </div>
                </form>

                {/* DOCUMENT LIST */}
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-slate-900">
                        Uploaded Documents
                      </h3>
                      {patient && (
                        <Link
                          to={`/doctor/patients/${patient.patientId}/trends`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 shadow-2xs transition hover:bg-indigo-100"
                        >
                          <TrendingUp size={13} />
                          <span>Health Trends</span>
                        </Link>
                      )}
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
                      {documents.length}{" "}
                      {documents.length === 1 ? "Document" : "Documents"}
                    </span>
                  </div>

                  {documentsLoading ? (
                    <div className="p-10 text-center">
                      <div className="mx-auto h-7 w-7 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
                      <p className="mt-3 text-sm text-slate-500">
                        Loading documents...
                      </p>
                    </div>
                  ) : documents.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No medical documents uploaded for this patient yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {documents.map((document) => {
                        const isCompleted =
                          document.processingStatus.toLowerCase() ===
                          "completed";

                        const isRunning =
                          ocrRunningId === document.medicalDocumentId;

                        const canRunOcr =
                          document.processingStatus.toLowerCase() !==
                          "processing";

                        return (
                          <div
                            key={document.medicalDocumentId}
                            className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between"
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                <FileText size={20} />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate font-semibold text-slate-800">
                                  {document.fileName}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {document.fileType} ·{" "}
                                  {new Date(
                                    document.uploadedAt
                                  ).toLocaleString()}
                                </p>

                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getDocumentStatusClass(
                                      document.processingStatus
                                    )}`}
                                  >
                                    {document.processingStatus}
                                  </span>

                                  {isCompleted && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                      <Activity size={13} />
                                      Results available
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                onClick={() =>
                                  handleViewSavedDocument(document)
                                }
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <Eye size={15} />
                                View
                              </button>

                              <button
                                onClick={() => handleRunOcr(document)}
                                disabled={
                                  !canRunOcr ||
                                  isRunning ||
                                  ocrRunningId !== null
                                }
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {isRunning ? (
                                  <Loader2 size={15} className="animate-spin" />
                                ) : isCompleted ? (
                                  <RefreshCw size={15} />
                                ) : (
                                  <ScanText size={15} />
                                )}

                                {isRunning
                                  ? "Running OCR..."
                                  : isCompleted
                                  ? "Re-run OCR"
                                  : "Run OCR"}
                              </button>

                              <button
                                onClick={() => handleViewTestResults(document)}
                                disabled={!isCompleted}
                                className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Activity size={15} />
                                View Results
                              </button>

                              <button
                                onClick={() => handleViewSummary(document)}
                                disabled={!isCompleted}
                                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <Brain size={15} />
                                AI Summary
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* NEW FILE PREVIEW MODAL */}
          {showNewFilePreview && previewUrl && previewType && (
            <Modal
              title="Document Preview"
              subtitle={selectedFile?.name}
              onClose={closeDocumentPreview}
              zIndex="z-[60]"
              footer={
                <button
                  type="button"
                  onClick={closeDocumentPreview}
                  className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800"
                >
                  Close Preview
                </button>
              }
            >
              {previewType === "image" ? (
                <img
                  src={previewUrl}
                  alt="Medical document preview"
                  className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-lg"
                />
              ) : (
                <iframe
                  src={previewUrl}
                  title="Medical document PDF preview"
                  className="h-[75vh] w-full rounded-lg border border-slate-300 bg-white"
                />
              )}
            </Modal>
          )}

          {/* SAVED DOCUMENT PREVIEW MODAL */}
          {documentPreviewUrl && documentPreviewType && (
            <Modal
              title="Saved Medical Document"
              subtitle={documentPreviewName}
              onClose={closeSavedDocumentPreview}
              zIndex="z-[70]"
              footer={
                <button
                  type="button"
                  onClick={closeSavedDocumentPreview}
                  className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800"
                >
                  Close
                </button>
              }
            >
              {documentPreviewType === "image" ? (
                <img
                  src={documentPreviewUrl}
                  alt="Saved medical document"
                  className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-lg"
                />
              ) : (
                <iframe
                  src={documentPreviewUrl}
                  title="Saved medical document"
                  className="h-[75vh] w-full rounded-lg border border-slate-300 bg-white"
                />
              )}
            </Modal>
          )}

          {/* MEDICAL RECORD MODAL */}
          {selectedRecord && (
            <Modal
              title="Medical Record"
              subtitle={new Date(selectedRecord.createdAt).toLocaleString()}
              onClose={() => setSelectedRecord(null)}
              footer={
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800"
                >
                  Close
                </button>
              }
            >
              <div className="space-y-5">
                <DetailBlock
                  label="Diagnosis"
                  value={selectedRecord.diagnosis}
                />
                <DetailBlock
                  label="Symptoms"
                  value={selectedRecord.symptoms || "-"}
                />
                <DetailBlock
                  label="Clinical Notes"
                  value={selectedRecord.notes || "-"}
                />
                <DetailBlock
                  label="Doctor"
                  value={selectedRecord.doctorName || "-"}
                />
              </div>
            </Modal>
          )}

          {/* DELETE CONFIRMATION MODAL */}
          {recordToDelete && (
            <Modal
              title="Delete Medical Record"
              subtitle={new Date(recordToDelete.createdAt).toLocaleString()}
              onClose={() => {
                if (deletingId === null) {
                  setRecordToDelete(null);
                }
              }}
              zIndex="z-[80]"
              footer={
                <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setRecordToDelete(null)}
                    disabled={deletingId !== null}
                    className="rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteRecord}
                    disabled={deletingId !== null}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId !== null && (
                      <Loader2 size={16} className="animate-spin" />
                    )}
                    {deletingId !== null ? "Deleting..." : "Delete"}
                  </button>
                </div>
              }
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Trash2 size={22} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Are you sure you want to delete this medical record?
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    This action cannot be undone.
                  </p>
                </div>
              </div>
            </Modal>
          )}

          {/* TEST RESULTS MODAL */}
          {showTestResults && (
            <Modal
              title="Extracted Medical Test Results"
              subtitle={testResultsDocumentName}
              onClose={closeTestResults}
              wide
              footer={
                <div className="flex w-full items-center justify-between">
                  {patient ? (
                    <Link
                      to={`/doctor/patients/${patient.patientId}/trends`}
                      className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-700 shadow-2xs transition hover:bg-indigo-100"
                    >
                      <TrendingUp size={15} />
                      <span>View Longitudinal Trends for {patient.fullName}</span>
                    </Link>
                  ) : <div />}
                  <button
                    onClick={closeTestResults}
                    className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800"
                  >
                    Close
                  </button>
                </div>
              }
            >
              {testResultsLoading ? (
                <div className="py-16 text-center">
                  <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" />
                  <p className="mt-4 text-sm text-slate-500">
                    Loading test results...
                  </p>
                </div>
              ) : testResultsError ? (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                  <AlertCircle size={20} className="mt-0.5 shrink-0" />
                  <p className="text-sm font-medium">{testResultsError}</p>
                </div>
              ) : testResults.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  No structured test results were extracted from this document.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Test</th>
                        <th className="px-4 py-3">Result</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3">Reference Range</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {testResults.map((result) => (
                        <tr key={result.medicalTestResultId}>
                          <td className="px-4 py-3 text-sm font-semibold text-slate-800">
                            {result.testName}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">
                            {result.resultValue}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {result.unit || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {result.referenceRange || "-"}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getTestStatusClass(
                                result.status
                              )}`}
                            >
                              {result.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Modal>
          )}

          {/* AI SUMMARY MODAL */}
          {showSummary && (
            <Modal
              title="AI Medical Summary"
              subtitle={summaryDocumentName}
              onClose={closeSummary}
              wide
              footer={
                <button
                  onClick={closeSummary}
                  className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800"
                >
                  Close
                </button>
              }
            >
              {summaryLoading ? (
                <div className="py-16 text-center">
                  <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />
                  <p className="mt-4 text-sm text-slate-500">
                    Generating AI medical summary...
                  </p>
                </div>
              ) : summaryError ? (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
                  <AlertCircle size={20} className="mt-0.5 shrink-0" />
                  <p className="text-sm font-medium">{summaryError}</p>
                </div>
              ) : medicalSummary ? (
                <div className="space-y-5">
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <SummaryStat
                      label="Total Tests"
                      value={medicalSummary.totalTests}
                    />
                    <SummaryStat
                      label="Normal"
                      value={medicalSummary.normalTests}
                      tone="green"
                    />
                    <SummaryStat
                      label="High"
                      value={medicalSummary.highTests}
                      tone="red"
                    />
                    <SummaryStat
                      label="Low"
                      value={medicalSummary.lowTests}
                      tone="orange"
                    />
                  </div>

                  {medicalSummary.unknownTests > 0 && (
                    <p className="text-sm text-slate-500">
                      {medicalSummary.unknownTests} result(s) could not be
                      classified against a numeric reference range.
                    </p>
                  )}

                  <div className="rounded-xl bg-slate-50 p-5 text-sm leading-6 text-slate-700">
                    {medicalSummary.summary}
                  </div>

                  {medicalSummary.abnormalResults?.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Results outside reference ranges
                      </p>

                      <ul className="space-y-2">
                        {medicalSummary.abnormalResults.map((item, index) => (
                          <li
                            key={index}
                            className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                    <AlertCircle
                      size={18}
                      className="mt-0.5 shrink-0 text-indigo-600"
                    />
                    <p className="text-xs leading-5 text-slate-600">
                      AI-generated summary for informational/clinical assistance
                      only. It is not a diagnosis and should be reviewed by a
                      qualified healthcare professional.
                    </p>
                  </div>
                </div>
              ) : null}
            </Modal>
          )}
        </main>
      </div>
    </div>
  );
}

/* =========================================================
   REUSABLE MODAL
========================================================= */

function Modal({
  title,
  subtitle,
  onClose,
  children,
  footer,
  wide = false,
  zIndex = "z-50",
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
  zIndex?: string;
}) {
  return (
    <div
      className={`fixed inset-0 ${zIndex} flex items-center justify-center bg-slate-900/60 p-4`}
    >
      <div
        className={`flex max-h-[95vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${
          wide ? "max-w-5xl" : "max-w-2xl"
        }`}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-slate-900">{title}</h2>
            {subtitle && (
              <p className="mt-1 truncate text-sm text-slate-500">{subtitle}</p>
            )}
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">{children}</div>

        {footer && (
          <div className="flex justify-end border-t border-slate-200 p-5">
            {footer}
          </div>
        )}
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
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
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

function DetailBlock({ label, value }: { label: string; value: string }) {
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

/* =========================================================
   SUMMARY STAT
========================================================= */

function SummaryStat({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: number;
  tone?: "slate" | "green" | "red" | "orange";
}) {
  const tones = {
    slate: "bg-slate-50 text-slate-800",
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700",
    orange: "bg-orange-50 text-orange-700",
  };

  return (
    <div className={`rounded-xl p-4 ${tones[tone]}`}>
      <p className="text-xs font-medium uppercase tracking-wide opacity-80">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}