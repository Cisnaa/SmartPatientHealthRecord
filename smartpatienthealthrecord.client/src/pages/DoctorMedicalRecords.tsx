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
        return "bg-rose-500/15 text-rose-300 border border-rose-500/25";
      case "low":
        return "bg-amber-500/15 text-amber-300 border border-amber-500/25";
      case "normal":
        return "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25";
      default:
        return "bg-white/[0.06] text-slate-300 border border-white/[0.08]";
    }
  };

  const getDocumentStatusClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-emerald-500/15 text-emerald-300 border border-emerald-500/25";
      case "failed":
        return "bg-rose-500/15 text-rose-300 border border-rose-500/25";
      case "processing":
        return "bg-sky-500/15 text-sky-300 border border-sky-500/25";
      default:
        return "bg-amber-500/15 text-amber-300 border border-amber-500/25";
    }
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="relative flex h-screen bg-ambient-canvas text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-cyan-500/5 blur-[140px]" />

      <DoctorSidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-auto">
        {doctor && <DoctorTopBar doctor={doctor} />}

        <main className="mx-auto w-full max-w-6xl p-6 md:p-8">
          {/* HEADER */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 tracking-wider uppercase mb-2">
              Clinical Workflow
            </div>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Medical Records & OCR
            </h1>

            <p className="mt-2 text-sm text-slate-400 max-w-2xl">
              Search patients, review their history, record consultations,
              upload medical documents, run OCR and view extracted results and
              AI summaries.
            </p>
          </div>

          {/* SEARCH */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#131722]/90 backdrop-blur-xl p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                <Search size={22} />
              </div>

              <div>
                <h2 className="text-xl font-bold text-white">
                  Find Patient
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Enter the patient's numeric ID, or use the{" "}
                  <Link
                    to="/doctor/patients"
                    className="font-semibold text-emerald-400 hover:underline"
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
                className="h-11 flex-1 rounded-xl border border-white/[0.1] bg-[#0B0E14] px-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
              />

              <button
                onClick={searchRecords}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 glow-emerald-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Search size={18} />
                {loading ? "Searching..." : "Search"}
              </button>
            </div>
          </div>

          {/* MESSAGES */}
          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
              <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-400" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-400" />
              <p className="text-sm font-medium">{success}</p>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="mt-8 rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center text-slate-400 shadow-xl">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
              <p className="mt-4 text-sm text-slate-400">
                Loading patient information...
              </p>
            </div>
          )}

          {/* PATIENT CONTENT */}
          {searched && !loading && patient && (
            <>
              {/* PATIENT INFORMATION */}
              <div className="mt-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131722] shadow-2xl">
                <div className="border-b border-white/[0.06] bg-[#0E121B]/80 px-6 py-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                        <User size={24} />
                      </div>

                      <div>
                        <h2 className="text-xl font-bold text-white">
                          Patient Information
                        </h2>
                        <p className="mt-1 text-xs text-slate-400 font-mono">
                          {getPatientCode()}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/doctor/patients/${patient.patientId}/trends`}
                      className="inline-flex items-center gap-2 self-start rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-4 py-2.5 text-xs font-semibold text-indigo-300 shadow-sm transition hover:bg-indigo-500/25 sm:self-auto"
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
                  <h2 className="text-2xl font-bold text-white">
                    Medical History
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Clinical consultation records of {patient.fullName}.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setError("");
                    setSuccess("");
                    setShowForm(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 glow-emerald-sm"
                >
                  <Plus size={18} />
                  New Consultation
                </button>
              </div>

              {/* ADD RECORD FORM */}
              {showForm && (
                <form
                  onSubmit={handleCreateRecord}
                  className="mb-8 rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl"
                >
                  <div className="mb-6 flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        New Consultation
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Patient:{" "}
                        <span className="font-semibold text-emerald-400 font-mono">
                          {getPatientCode()}
                        </span>{" "}
                        — {patient.fullName}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={closeForm}
                      className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white transition"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="grid gap-5">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-200">
                        Diagnosis <span className="text-rose-400">*</span>
                      </label>
                      <input
                        name="diagnosis"
                        value={formData.diagnosis}
                        onChange={handleChange}
                        placeholder="Enter primary clinical diagnosis..."
                        required
                        className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] px-4 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-200">
                        Symptoms
                      </label>
                      <textarea
                        name="symptoms"
                        value={formData.symptoms}
                        onChange={handleChange}
                        placeholder="Enter reported patient symptoms..."
                        rows={4}
                        className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] p-4 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-200">
                        Clinical Notes & Treatment Plan
                      </label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Enter consultation notes, prescriptions, follow-up instructions..."
                        rows={4}
                        className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] p-4 text-sm text-white placeholder-slate-500 outline-none focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                      />
                    </div>
                  </div>

                  <div className="mt-7 flex flex-col-reverse gap-3 border-t border-white/[0.06] pt-5 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={closeForm}
                      disabled={saving}
                      className="rounded-xl border border-white/[0.1] bg-[#0E121B] px-5 py-3 font-semibold text-slate-300 hover:bg-white/[0.05] disabled:opacity-50 transition"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 glow-emerald-sm disabled:cursor-not-allowed disabled:opacity-50 transition"
                    >
                      {saving && <Loader2 size={16} className="animate-spin" />}
                      {saving ? "Saving..." : "Save Consultation"}
                    </button>
                  </div>
                </form>
              )}

              {/* MEDICAL HISTORY TABLE */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#131722] shadow-2xl overflow-hidden">
                <div className="border-b border-white/[0.06] bg-[#0E121B]/80 px-6 py-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-white text-base">
                        Consultation Records
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        Previous medical consultations
                      </p>
                    </div>

                    <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                      {records.length}{" "}
                      {records.length === 1 ? "Record" : "Records"}
                    </div>
                  </div>
                </div>

                {recordsLoading ? (
                  <div className="p-12 text-center">
                    <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                    <p className="mt-3 text-sm text-slate-400">
                      Loading records...
                    </p>
                  </div>
                ) : records.length === 0 ? (
                  <div className="p-12 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#0E121B] text-slate-500">
                      <FileText size={24} />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-white">
                      No medical records available
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">
                      This patient does not have any recorded consultations yet.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-white/[0.06] bg-[#0B0E14]/60 text-left">
                          <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Date
                          </th>
                          <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Diagnosis
                          </th>
                          <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Symptoms
                          </th>
                          <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Doctor
                          </th>
                          <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Action
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-white/[0.06]">
                        {records.map((record) => (
                          <tr
                            key={record.medicalRecordId}
                            className="transition-colors hover:bg-white/[0.02]"
                          >
                            <td className="px-6 py-4">
                              <p className="text-sm font-medium text-white">
                                {new Date(record.createdAt).toLocaleDateString()}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {new Date(record.createdAt).toLocaleTimeString(
                                  [],
                                  { hour: "2-digit", minute: "2-digit" }
                                )}
                              </p>
                            </td>

                            <td className="px-6 py-4">
                              <p className="max-w-xs text-sm font-semibold text-white">
                                {record.diagnosis}
                              </p>
                            </td>

                            <td className="px-6 py-4">
                              <p className="max-w-xs truncate text-sm text-slate-300">
                                {record.symptoms || "—"}
                              </p>
                            </td>

                            <td className="px-6 py-4">
                              <p className="text-sm text-slate-300 font-medium">
                                {record.doctorName}
                              </p>
                            </td>

                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => setSelectedRecord(record)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition-all hover:bg-emerald-500/20"
                                >
                                  <Eye size={14} />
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
                                  className="inline-flex items-center justify-center rounded-lg border border-rose-500/20 bg-rose-500/10 p-2 text-rose-400 transition-all hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  {deletingId ===
                                  record.medicalRecordId ? (
                                    <Loader2
                                      size={14}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Trash2 size={14} />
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
                    <h2 className="text-2xl font-bold text-white">
                      Medical Documents & OCR
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      Upload lab reports or prescriptions, run OCR and review
                      extracted results.
                    </p>
                  </div>
                </div>

                {/* UPLOAD CARD */}
                <form
                  id="medical-documents-upload"
                  onSubmit={handleUploadDocument}
                  className="rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                      <Upload size={22} />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-white">
                        Upload Medical Document
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">
                        PDF, JPG, JPEG or PNG · Maximum 10 MB
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-white/[0.15] bg-[#0B0E14] px-4 py-3 text-sm text-slate-300 transition hover:border-emerald-500/50 hover:bg-[#0E121B]">
                      <Upload size={18} className="text-emerald-400 shrink-0" />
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
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#0E121B] px-5 py-3 text-sm font-semibold text-slate-200 hover:border-white/[0.2] transition"
                      >
                        <Upload size={16} />
                        Browse File
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setShowNewFilePreview(true)}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#0E121B] px-4 py-3 text-sm font-semibold text-slate-200 hover:border-white/[0.2]"
                        >
                          <Eye size={16} />
                          Preview
                        </button>

                        <button
                          type="button"
                          onClick={removeSelectedFile}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#0E121B] px-4 py-3 text-sm font-semibold text-rose-300 hover:bg-rose-500/10"
                        >
                          <X size={16} />
                          Remove
                        </button>

                        <button
                          type="submit"
                          disabled={uploading}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400 glow-emerald-sm disabled:opacity-60 shadow-lg shadow-emerald-500/20"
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
                <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#131722] shadow-2xl overflow-hidden">
                  <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#0E121B]/80 px-6 py-5">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-white text-base">
                        Uploaded Documents
                      </h3>
                      {patient && (
                        <Link
                          to={`/doctor/patients/${patient.patientId}/trends`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/25"
                        >
                          <TrendingUp size={13} />
                          <span>Health Trends</span>
                        </Link>
                      )}
                    </div>
                    <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                      {documents.length}{" "}
                      {documents.length === 1 ? "Document" : "Documents"}
                    </span>
                  </div>

                  {documentsLoading ? (
                    <div className="p-12 text-center">
                      <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                      <p className="mt-3 text-sm text-slate-400">
                        Loading documents...
                      </p>
                    </div>
                  ) : documents.length === 0 ? (
                    <div className="p-12 text-center text-sm text-slate-400">
                      No medical documents uploaded for this patient yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-white/[0.06]">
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
                            className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between hover:bg-white/[0.01] transition-colors"
                          >
                            <div className="flex min-w-0 items-start gap-3">
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                                <FileText size={20} />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate font-semibold text-white">
                                  {document.fileName}
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                  {document.fileType} ·{" "}
                                  {new Date(
                                    document.uploadedAt
                                  ).toLocaleString()}
                                </p>

                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span
                                    className={`inline-flex rounded-full px-3 py-0.5 text-xs font-semibold ${getDocumentStatusClass(
                                      document.processingStatus
                                    )}`}
                                  >
                                    {document.processingStatus}
                                  </span>

                                  {isCompleted && (
                                    <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-0.5 text-xs font-medium text-slate-300">
                                      <Activity size={13} className="text-emerald-400" />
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
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0E121B] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-white/[0.2] transition"
                              >
                                <Eye size={14} />
                                View
                              </button>

                              <button
                                onClick={() => handleRunOcr(document)}
                                disabled={
                                  !canRunOcr ||
                                  isRunning ||
                                  ocrRunningId !== null
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 glow-emerald-sm disabled:cursor-not-allowed disabled:opacity-50 transition"
                              >
                                {isRunning ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : isCompleted ? (
                                  <RefreshCw size={14} />
                                ) : (
                                  <ScanText size={14} />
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
                                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40 transition"
                              >
                                <Activity size={14} />
                                View Results
                              </button>

                              <button
                                onClick={() => handleViewSummary(document)}
                                disabled={!isCompleted}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/25 disabled:cursor-not-allowed disabled:opacity-40 transition"
                              >
                                <Brain size={14} />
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
                  className="rounded-xl border border-white/[0.1] bg-white/[0.08] px-5 py-2.5 font-semibold text-white hover:bg-white/[0.14] transition"
                >
                  Close Preview
                </button>
              }
            >
              {previewType === "image" ? (
                <img
                  src={previewUrl}
                  alt="Medical document preview"
                  className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-2xl mx-auto"
                />
              ) : (
                <iframe
                  src={previewUrl}
                  title="Medical document PDF preview"
                  className="h-[75vh] w-full rounded-lg border border-white/[0.1] bg-[#0E121B]"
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
                  className="rounded-xl border border-white/[0.1] bg-white/[0.08] px-5 py-2.5 font-semibold text-white hover:bg-white/[0.14] transition"
                >
                  Close
                </button>
              }
            >
              {documentPreviewType === "image" ? (
                <img
                  src={documentPreviewUrl}
                  alt="Saved medical document"
                  className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-2xl mx-auto"
                />
              ) : (
                <iframe
                  src={documentPreviewUrl}
                  title="Saved medical document"
                  className="h-[75vh] w-full rounded-lg border border-white/[0.1] bg-[#0E121B]"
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
                  className="rounded-xl border border-white/[0.1] bg-white/[0.08] px-5 py-2.5 font-semibold text-white hover:bg-white/[0.14] transition"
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
                  value={selectedRecord.symptoms || "—"}
                />
                <DetailBlock
                  label="Clinical Notes"
                  value={selectedRecord.notes || "—"}
                />
                <DetailBlock
                  label="Doctor"
                  value={selectedRecord.doctorName || "—"}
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
                    className="rounded-xl border border-white/[0.1] bg-[#0E121B] px-5 py-2.5 font-semibold text-slate-300 hover:bg-white/[0.05] disabled:cursor-not-allowed disabled:opacity-50 transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteRecord}
                    disabled={deletingId !== null}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 font-semibold text-white shadow-lg shadow-rose-500/20 hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50 transition"
                  >
                    {deletingId !== null && (
                      <Loader2 size={16} className="animate-spin" />
                    )}
                    {deletingId !== null ? "Deleting..." : "Delete Record"}
                  </button>
                </div>
              }
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
                  <Trash2 size={22} />
                </div>

                <div>
                  <p className="text-base font-semibold text-white">
                    Are you sure you want to delete this medical record?
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    This consultation record will be permanently purged from the system.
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
                      className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-4 py-2.5 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/25"
                    >
                      <TrendingUp size={15} />
                      <span>View Longitudinal Trends for {patient.fullName}</span>
                    </Link>
                  ) : <div />}
                  <button
                    onClick={closeTestResults}
                    className="rounded-xl border border-white/[0.1] bg-white/[0.08] px-5 py-2.5 font-semibold text-white hover:bg-white/[0.14] transition"
                  >
                    Close
                  </button>
                </div>
              }
            >
              {testResultsLoading ? (
                <div className="py-16 text-center">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
                  <p className="mt-4 text-sm text-slate-400">
                    Loading test results...
                  </p>
                </div>
              ) : testResultsError ? (
                <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
                  <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-400" />
                  <p className="text-sm font-medium">{testResultsError}</p>
                </div>
              ) : testResults.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No structured test results were extracted from this document.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-white/[0.06] bg-[#0E121B]">
                  <table className="w-full text-left">
                    <thead className="border-b border-white/[0.06] bg-[#0B0E14] text-xs uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-4 py-3">Test</th>
                        <th className="px-4 py-3">Result</th>
                        <th className="px-4 py-3">Unit</th>
                        <th className="px-4 py-3">Reference Range</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-white/[0.06]">
                      {testResults.map((result) => (
                        <tr key={result.medicalTestResultId} className="hover:bg-white/[0.02] transition-colors">
                          <td className="px-4 py-3 text-sm font-semibold text-white">
                            {result.testName}
                          </td>
                          <td className="px-4 py-3 text-sm font-mono text-emerald-400">
                            {result.resultValue}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-400">
                            {result.unit || "—"}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-400 font-mono">
                            {result.referenceRange || "—"}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getTestStatusClass(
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
                  className="rounded-xl border border-white/[0.1] bg-white/[0.08] px-5 py-2.5 font-semibold text-white hover:bg-white/[0.14] transition"
                >
                  Close
                </button>
              }
            >
              {summaryLoading ? (
                <div className="py-16 text-center">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                  <p className="mt-4 text-sm text-slate-400">
                    Generating AI medical summary...
                  </p>
                </div>
              ) : summaryError ? (
                <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300">
                  <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-400" />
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
                    <p className="text-xs text-slate-400">
                      {medicalSummary.unknownTests} result(s) could not be
                      classified against a numeric reference range.
                    </p>
                  )}

                  <div className="rounded-xl border border-white/[0.08] bg-[#0E121B] p-5 text-sm leading-6 text-slate-200 shadow-inner">
                    {medicalSummary.summary}
                  </div>

                  {medicalSummary.abnormalResults?.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Results outside reference ranges
                      </p>

                      <ul className="space-y-2">
                        {medicalSummary.abnormalResults.map((item, index) => (
                          <li
                            key={index}
                            className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-300"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex items-start gap-3 rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-4">
                    <AlertCircle
                      size={18}
                      className="mt-0.5 shrink-0 text-indigo-400"
                    />
                    <p className="text-xs leading-5 text-indigo-200/90">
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
      className={`fixed inset-0 ${zIndex} flex items-center justify-center bg-black/80 backdrop-blur-md p-4`}
    >
      <div
        className={`flex max-h-[95vh] w-full flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#131722] text-slate-100 shadow-2xl ${
          wide ? "max-w-5xl" : "max-w-2xl"
        }`}
      >
        <div className="flex items-start justify-between border-b border-white/[0.06] bg-[#0E121B]/80 px-6 py-5">
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-white">{title}</h2>
            {subtitle && (
              <p className="mt-1 truncate text-xs text-slate-400 font-mono">{subtitle}</p>
            )}
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.06] hover:text-white transition"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">{children}</div>

        {footer && (
          <div className="flex justify-end border-t border-white/[0.06] bg-[#0E121B]/60 p-5">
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
    <div className="flex gap-3 rounded-xl border border-white/[0.08] bg-[#0E121B] p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 shadow-sm">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-white">
          {value || "—"}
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
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <div className="rounded-xl border border-white/[0.08] bg-[#0E121B] p-4 text-sm leading-6 text-slate-200">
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
    slate: "bg-[#0E121B] border border-white/[0.08] text-white",
    green: "bg-emerald-500/15 border border-emerald-500/25 text-emerald-300",
    red: "bg-rose-500/15 border border-rose-500/25 text-rose-300",
    orange: "bg-amber-500/15 border border-amber-500/25 text-amber-300",
  };

  return (
    <div className={`rounded-xl p-4 ${tones[tone]}`}>
      <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold font-mono">{value}</p>
    </div>
  );
}