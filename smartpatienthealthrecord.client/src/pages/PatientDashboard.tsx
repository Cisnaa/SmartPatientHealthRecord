import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Brain,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  Droplet,
  Download,
  Eye,
  FileText,
  FlaskConical,
  FolderOpen,
  HeartPulse,
  IdCard,
  Info,
  Sparkles,
  Stethoscope,
  TestTube,
  TrendingUp,
  User,
  X,
  type LucideIcon,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { getPatientProfile } from "../services/patientService";
import {
  getMyMedicalRecords,
  type MedicalRecord,
} from "../services/medicalRecordService";
import {
  getMyMedicalDocuments,
  getMedicalTestResults,
  getMedicalSummary,
  type MedicalDocument,
  type MedicalTestResult,
  type MedicalSummary,
} from "../services/medicalDocumentService";
import {
  generatePatientLevelSummary,
  type PatientLevelHealthSummary,
  type DocumentFetchResult,
} from "../services/patientSummaryService";
import type { PatientProfile } from "../types/auth";
import {
  appointmentService,
  getAppointmentDateTime,
  isAppointmentUpcoming,
  type AppointmentItem,
} from "../services/appointmentService";
import PatientReportViewerModal from "../components/PatientReportViewerModal";
import { generateHealthSummaryPdf } from "../utils/healthSummaryPdfGenerator";

// ============================================================================
// FORMATTING HELPERS
// ============================================================================

const formatDate = (value?: string | null): string => {
  if (!value) return "—";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(d);
  } catch {
    return value;
  }
};

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const calculateAge = (dobString?: string | null): number | null => {
  if (!dobString) return null;
  const birthDate = new Date(dobString);
  if (Number.isNaN(birthDate.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age >= 0 && age < 125 ? age : null;
};

const getTestStatusBadge = (status: string) => {
  const s = (status || "").toLowerCase().trim();
  switch (s) {
    case "high":
      return "border-rose-500/30 bg-rose-500/10 text-rose-400 glow-rose-sm";
    case "low":
      return "border-amber-500/30 bg-amber-500/10 text-amber-400 glow-amber-sm";
    case "normal":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 glow-emerald-sm";
    default:
      return "border-white/10 bg-white/5 text-slate-300";
  }
};

const getDocStatusDetails = (status: string) => {
  const s = (status || "").toLowerCase().trim();
  switch (s) {
    case "completed":
      return {
        className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 glow-emerald-sm",
        icon: <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />,
        label: "Completed",
      };
    case "failed":
      return {
        className: "border-rose-500/30 bg-rose-500/10 text-rose-400 glow-rose-sm",
        icon: <AlertCircle size={13} className="text-rose-400 shrink-0" />,
        label: "Failed",
      };
    case "processing":
      return {
        className: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400 glow-cyan-sm",
        icon: <Clock size={13} className="text-cyan-400 shrink-0" />,
        label: "Processing",
      };
    default:
      return {
        className: "border-amber-500/30 bg-amber-500/10 text-amber-400 glow-amber-sm",
        icon: <Clock size={13} className="text-amber-400 shrink-0" />,
        label: status || "Pending",
      };
  }
};

// ============================================================================
// TYPES
// ============================================================================

interface ActivityItem {
  id: string;
  type: "consultation" | "document" | "lab";
  title: string;
  subtitle: string;
  date: string;
  rawDate: number;
  icon: LucideIcon;
  badge?: string;
  badgeClass?: string;
  to?: string;
  onAction?: () => void;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function PatientDashboard() {
  // Core data states
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [upcomingAppointment, setUpcomingAppointment] = useState<AppointmentItem | null>(null);
  const [selectedReportDoc, setSelectedReportDoc] = useState<MedicalDocument | null>(null);

  // Aggregated intelligence across ALL completed medical documents
  const [allTests, setAllTests] = useState<MedicalTestResult[]>([]);
  const [aggregatedSummary, setAggregatedSummary] = useState<MedicalSummary | null>(null);
  const [patientSummary, setPatientSummary] = useState<PatientLevelHealthSummary | null>(null);
  const [modalPatientSummary, setModalPatientSummary] = useState<PatientLevelHealthSummary | null>(null);

  // Status & loading
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  // ==========================================================================
  // MODAL STATES (Document Preview, Extracted Test Results, AI Summary)
  // ==========================================================================

  // Document Preview Modal
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewType, setPreviewType] = useState("");
  const [previewName, setPreviewName] = useState("");

  // Extracted Test Results Modal
  const [showTestModal, setShowTestModal] = useState(false);
  const [testModalDocName, setTestModalDocName] = useState("");
  const [modalTestResults, setModalTestResults] = useState<MedicalTestResult[]>([]);
  const [modalTestLoading, setModalTestLoading] = useState(false);
  const [modalTestError, setModalTestError] = useState("");

  // AI Medical Summary Modal
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [summaryModalDocName, setSummaryModalDocName] = useState("");
  const [modalSummary, setModalSummary] = useState<MedicalSummary | null>(null);
  const [modalSummaryLoading, setModalSummaryLoading] = useState(false);
  const [modalSummaryError, setModalSummaryError] = useState("");
  const [showAllModalTests, setShowAllModalTests] = useState(false);

  // ==========================================================================
  // DATA FETCHING
  // ==========================================================================

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // Concurrently fetch profile, records, documents, and appointments
        const [profileRes, recordsRes, docsRes, appsRes] = await Promise.allSettled([
          getPatientProfile(),
          getMyMedicalRecords(),
          getMyMedicalDocuments(),
          appointmentService.getMyPatientAppointments(),
        ]);

        if (!isMounted) return;

        if (profileRes.status === "fulfilled") {
          setPatient(profileRes.value.data);
        } else {
          throw new Error("Unable to load patient profile.");
        }

        if (appsRes.status === "fulfilled" && Array.isArray(appsRes.value)) {
          const now = new Date();
          const upcoming = appsRes.value
            .filter((a) => (a.status === "Confirmed" || a.status === "Pending"))
            .filter((a) => isAppointmentUpcoming(a, now))
            .sort((a, b) => {
              const dtA = getAppointmentDateTime(a.appointmentDate, a.appointmentTime)?.getTime() ?? 0;
              const dtB = getAppointmentDateTime(b.appointmentDate, b.appointmentTime)?.getTime() ?? 0;
              return dtA - dtB;
            });

          setUpcomingAppointment(upcoming.length > 0 ? upcoming[0] : null);
        } else {
          setUpcomingAppointment(null);
        }

        const loadedRecords = recordsRes.status === "fulfilled" ? recordsRes.value.data : [];
        const loadedDocs = docsRes.status === "fulfilled" ? docsRes.value.data : [];

        setRecords(loadedRecords);
        setDocuments(loadedDocs);

        // Filter ALL completed documents dynamically
        const completed = loadedDocs
          .filter((d) => (d.processingStatus || "").toLowerCase() === "completed")
          .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

        setSummaryLoading(true);
        setSummaryError("");

        try {
          let perDocData: DocumentFetchResult[] = [];

          if (completed.length > 0) {
            // Process all completed documents in parallel with Promise.all
            perDocData = await Promise.all(
              completed.map(async (doc) => {
                const [testRes, sumRes] = await Promise.allSettled([
                  getMedicalTestResults(doc.medicalDocumentId),
                  getMedicalSummary(doc.medicalDocumentId),
                ]);

                return {
                  doc,
                  tests: testRes.status === "fulfilled" ? testRes.value.data || [] : [],
                  summary: sumRes.status === "fulfilled" ? sumRes.value.data || null : null,
                };
              })
            );
          }

          if (!isMounted) return;

          // Generate patient-level, quality-aware summary combining:
          // 1. Consultation Records, 2. Medical Documents, 3. Reliable Test Results, 4. Existing Summaries
          const summaryData = generatePatientLevelSummary(loadedRecords, loadedDocs, perDocData);
          setPatientSummary(summaryData);
          setAllTests(summaryData.reliableTestResults);

          const aggregatedSummaryData: MedicalSummary = {
            medicalDocumentId: completed.length > 0 ? completed[0].medicalDocumentId : 0,
            totalTests: summaryData.totalTests,
            normalTests: summaryData.normalTests,
            highTests: summaryData.highTests,
            lowTests: summaryData.lowTests,
            unknownTests: summaryData.unknownTests,
            abnormalResults: summaryData.abnormalResults,
            summary: summaryData.dashboardSummary,
          };

          setAggregatedSummary(aggregatedSummaryData);
        } catch (aggErr) {
          console.error("Failed to generate health summary:", aggErr);
          if (isMounted) {
            setSummaryError("Unable to load the health summary.");
          }
        } finally {
          if (isMounted) {
            setSummaryLoading(false);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error("Dashboard failed to load:", err);
          setError("Unable to load dashboard data. Please try again or re-authenticate.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Real-time expiry: automatically clear upcoming appointment once its date & time has passed
  useEffect(() => {
    if (!upcomingAppointment) return;

    const checkExpiry = () => {
      if (!isAppointmentUpcoming(upcomingAppointment)) {
        setUpcomingAppointment(null);
      }
    };

    checkExpiry();
    const interval = setInterval(checkExpiry, 15000);
    return () => clearInterval(interval);
  }, [upcomingAppointment]);

  // ==========================================================================
  // MODAL HANDLERS
  // ==========================================================================

  const handleViewDocument = (doc: MedicalDocument) => {
    setSelectedReportDoc(doc);
  };

  const handleDownloadPdf = () => {
    if (!patient) return;
    generateHealthSummaryPdf({
      patient,
      records,
      documents,
      testResults: allTests,
      summary: patientSummary,
    });
  };

  const closeDocumentPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl("");
    setPreviewType("");
    setPreviewName("");
  };

  const handleOpenAllTestResultsModal = () => {
    setShowTestModal(true);
    setTestModalDocName("All Available Diagnostic Reports");
    setModalTestResults(allTests);
    setModalTestLoading(false);
    setModalTestError("");
  };

  const handleOpenTestResultsModal = async (doc: MedicalDocument) => {
    setShowTestModal(true);
    setTestModalDocName(doc.fileName);
    setModalTestResults([]);
    setModalTestError("");
    setModalTestLoading(true);

    try {
      const response = await getMedicalTestResults(doc.medicalDocumentId);
      setModalTestResults(response.data);
    } catch (err) {
      console.error("Failed to load test results:", err);
      setModalTestError("Unable to load extracted test results for this document.");
    } finally {
      setModalTestLoading(false);
    }
  };

  const closeTestModal = () => {
    setShowTestModal(false);
    setTestModalDocName("");
    setModalTestResults([]);
    setModalTestError("");
  };

  const handleOpenAggregatedSummaryModal = () => {
    if (!patientSummary) return;
    setShowSummaryModal(true);
    setSummaryModalDocName("Overall Patient Health Record");
    setModalPatientSummary(patientSummary);
    setModalSummary(null);
    setModalSummaryLoading(false);
    setModalSummaryError("");
  };

  const handleOpenSummaryModal = async (doc: MedicalDocument) => {
    setShowSummaryModal(true);
    setSummaryModalDocName(doc.fileName);
    setModalPatientSummary(null);
    setModalSummary(null);
    setModalSummaryError("");
    setModalSummaryLoading(true);

    try {
      const response = await getMedicalSummary(doc.medicalDocumentId);
      setModalSummary(response.data);
    } catch (err) {
      console.error("Failed to load AI summary:", err);
      setModalSummaryError("Unable to load the AI medical summary for this document.");
    } finally {
      setModalSummaryLoading(false);
    }
  };

  const closeSummaryModal = () => {
    setShowSummaryModal(false);
    setSummaryModalDocName("");
    setModalSummary(null);
    setModalPatientSummary(null);
    setModalSummaryError("");
    setShowAllModalTests(false);
  };

  const handleViewTestResults = handleOpenTestResultsModal;
  const handleViewSummary = handleOpenSummaryModal;

  // ==========================================================================
  // COMPUTED VALUES (Section 2, 3, 4, 8)
  // ==========================================================================

  // Abnormal results (High + Low) across ALL completed documents
  const abnormalTests = allTests.filter((test) => {
    const s = (test.status || "").toLowerCase().trim();
    return s === "high" || s === "low";
  });

  const abnormalCount = abnormalTests.length;
  const hasTests = allTests.length > 0;

  // Build Recent Medical Activity (Section 4) - Clinical events only (consultations, diagnoses, doctor visits)
  const clinicalActivityItems: ActivityItem[] = [];

  records.forEach((record) => {
    clinicalActivityItems.push({
      id: `record-${record.medicalRecordId}`,
      type: "consultation",
      title: `Consultation: ${record.diagnosis || "General Review"}`,
      subtitle: `Recorded by Dr. ${record.doctorName || "Attending Physician"}${
        record.symptoms ? ` • Symptoms: ${record.symptoms}` : ""
      }`,
      date: formatDate(record.createdAt),
      rawDate: new Date(record.createdAt).getTime() || 0,
      icon: Stethoscope,
      badge: "Clinical Record",
      badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
      to: "/medical-records",
    });
  });

  // Sort activities by date descending, take top 4
  const sortedActivities = clinicalActivityItems
    .sort((a, b) => b.rawDate - a.rawDate)
    .slice(0, 4);

  // Recent 3 documents (Section 6)
  const recentDocuments = [...documents]
    .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
    .slice(0, 3);

  // Patient demographic details
  const age = calculateAge(patient?.dob);

  // ==========================================================================
  // LOADING / ERROR SCREENS
  // ==========================================================================

  if (loading) {
    return (
      <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
        <Sidebar />
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-400 glow-emerald-sm" />
            <p className="mt-4 font-medium text-slate-200">Loading your health overview...</p>
            <p className="mt-1 text-xs text-slate-500">Securely retrieving records and intelligence</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
        <Sidebar />
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/20 bg-[#121622] p-8 text-center shadow-xl glow-rose-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <AlertCircle size={28} />
            </div>
            <h2 className="mt-4 text-xl font-bold text-white">Health Portal Unavailable</h2>
            <p className="mt-2 text-sm text-slate-400">
              {error || "Unable to retrieve patient profile."}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg glow-emerald-sm transition hover:from-emerald-400 hover:to-teal-500"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER MAIN DASHBOARD
  // ==========================================================================

  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar patient={patient} />

        <main className="mx-auto w-full max-w-7xl space-y-7 p-4 sm:p-6 md:p-8">
          {/* =================================================================
              SECTION 1 — WELCOME / PATIENT HEADER
          ================================================================== */}
          <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl sm:p-6 backdrop-blur-md">
            <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300 glow-emerald-sm">
                  <Activity size={13} className="text-emerald-400" />
                  Patient Health Portal
                </div>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {getGreeting()}, {patient.fullName}
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Here is your latest health overview.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg glow-emerald-sm transition hover:from-emerald-400 hover:to-teal-500"
                >
                  <Download size={16} />
                  <span>Download Health Summary</span>
                </button>
                <Link
                  to="/health-trends"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#181D2A] px-4 py-2.5 text-sm font-semibold text-slate-200 shadow-sm transition hover:border-emerald-500/40 hover:bg-[#1E2538] hover:text-white"
                >
                  <TrendingUp size={16} />
                  <span>View Health Trends</span>
                </Link>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#181D2A] px-4 py-2.5 text-sm font-semibold text-slate-200 shadow-sm transition hover:border-emerald-500/40 hover:bg-[#1E2538] hover:text-white"
                >
                  <User size={16} />
                  <span>View Profile</span>
                </Link>
              </div>
            </div>

            {/* Patient demographic chips (Only shown if value exists in API) */}
            <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2.5 border-t border-white/[0.08] pt-4">
              {Boolean(patient.patientCode?.trim()) && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#161B28] px-3 py-1.5 text-xs font-medium text-slate-300">
                  <IdCard size={14} className="text-emerald-400" />
                  <span className="text-slate-400">Patient ID:</span>
                  <span className="font-semibold text-white">{patient.patientCode}</span>
                </div>
              )}

              {Boolean(patient.bloodGroup?.trim()) && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300">
                  <Droplet size={14} className="text-rose-400" />
                  <span className="text-rose-400">Blood Group:</span>
                  <span className="font-bold text-white">{patient.bloodGroup}</span>
                </div>
              )}

              {Boolean(patient.dob?.trim()) && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#161B28] px-3 py-1.5 text-xs font-medium text-slate-300">
                  <Calendar size={14} className="text-cyan-400" />
                  <span className="text-slate-400">DOB:</span>
                  <span className="font-semibold text-white">
                    {formatDate(patient.dob)}
                    {age !== null ? ` (${age} yrs)` : ""}
                  </span>
                </div>
              )}

              {Boolean(patient.gender?.trim()) && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#161B28] px-3 py-1.5 text-xs font-medium text-slate-300">
                  <User size={14} className="text-violet-400" />
                  <span className="text-slate-400">Gender:</span>
                  <span className="font-semibold capitalize text-white">
                    {patient.gender}
                  </span>
                </div>
              )}
            </div>
          </section>



          {/* =================================================================
              UPCOMING APPOINTMENT SECTION
          ================================================================== */}
          {upcomingAppointment && (
            <section className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-[#12201F] via-[#121622] to-[#121622] p-5 shadow-xl sm:p-6 glow-emerald-sm animate-fade-in">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <Calendar size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        Upcoming Appointment
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          upcomingAppointment.status === "Confirmed"
                            ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                            : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        Status: {upcomingAppointment.status}
                      </span>
                    </div>

                    <h3 className="mt-1 text-lg font-bold text-white">
                      Dr. {upcomingAppointment.doctorName}
                    </h3>
                    <p className="text-xs font-medium text-slate-400">
                      {upcomingAppointment.doctorSpecialization}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-emerald-400" />
                        {new Date(upcomingAppointment.appointmentDate).toLocaleDateString(undefined, {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} className="text-emerald-400" />
                        {upcomingAppointment.appointmentTime}
                      </span>
                      {upcomingAppointment.reason && (
                        <span className="text-slate-400">
                          • {upcomingAppointment.reason}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to="/appointments"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md glow-emerald-sm transition hover:from-emerald-400 hover:to-teal-500"
                  >
                    <span>View Appointment</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* =================================================================
              SECTION 2 — HEALTH OVERVIEW CARDS
          ================================================================== */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Medical Records */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-lg transition hover:border-white/20 hover:bg-[#161B28]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Medical Records
                </p>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                  <ClipboardList size={20} />
                </div>
              </div>
              <p className="mt-2 text-3xl font-extrabold text-white">
                {records.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {records.length === 1
                  ? "1 consultation record"
                  : `${records.length} consultation records`}
              </p>
            </div>

            {/* Card 2: Medical Documents */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-lg transition hover:border-white/20 hover:bg-[#161B28]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Medical Documents
                </p>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <FileText size={20} />
                </div>
              </div>
              <p className="mt-2 text-3xl font-extrabold text-white">
                {documents.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {documents.length === 1
                  ? "1 document uploaded"
                  : `${documents.length} uploaded medical documents`}
              </p>
            </div>

            {/* Card 3: Recent Lab Results */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-lg transition hover:border-white/20 hover:bg-[#161B28]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Recent Lab Results
                </p>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 glow-emerald-sm">
                  <Activity size={20} />
                </div>
              </div>
              <p className="mt-2 text-3xl font-extrabold text-white">
                {hasTests ? allTests.length : "0"}
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-2">
                <p className="text-xs text-slate-400">
                  {hasTests
                    ? "Extracted from diagnostic reports"
                    : "No lab report processed"}
                </p>
                <Link
                  to="/health-trends"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition"
                >
                  <span>Trends</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>

            {/* Card 4: Abnormal Results */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-lg transition hover:border-white/20 hover:bg-[#161B28]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Abnormal Results
                </p>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    abnormalCount > 0
                      ? "bg-amber-500/10 text-amber-400 border border-amber-500/30 glow-amber-sm"
                      : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  }`}
                >
                  <HeartPulse size={20} />
                </div>
              </div>
              <p
                className={`mt-2 text-3xl font-extrabold ${
                  abnormalCount > 0 ? "text-amber-400" : "text-white"
                }`}
              >
                {abnormalCount}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {abnormalCount > 0
                  ? "Results outside provided reference ranges"
                  : "All test parameters within normal range"}
              </p>
            </div>
          </section>

          {/* =================================================================
              SECTION 3 — HEALTH ALERT
          ================================================================== */}
          <section>
            {hasTests && abnormalCount > 0 ? (
              <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-[#201815] to-[#16141F] p-5 shadow-xl md:p-6 glow-amber-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      <AlertTriangle size={21} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-white">
                          Results Outside Reference Range
                        </h2>
                        <span className="rounded-full border border-amber-500/30 bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                          {abnormalCount} Outside Range
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-300">
                        {abnormalCount} result{abnormalCount === 1 ? "" : "s"} are outside the provided reference ranges.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenAllTestResultsModal}
                    className="inline-flex items-center gap-2 self-start rounded-xl border border-amber-500/30 bg-[#1E1925] px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-sm transition hover:bg-[#2A2033]"
                  >
                    <TestTube size={15} className="text-amber-400" />
                    <span>View Test Results</span>
                  </button>
                </div>

                {/* Abnormal Test Results Grid */}
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {abnormalTests.map((test) => (
                    <div
                      key={test.medicalTestResultId}
                      className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#121622] p-3.5 shadow-sm"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="truncate text-xs font-bold uppercase tracking-wide text-slate-300">
                          {test.testName}
                        </p>
                        <p className="mt-1 text-base font-extrabold text-white">
                          {test.resultValue}{" "}
                          <span className="text-xs font-medium text-slate-400">
                            {test.unit || ""}
                          </span>
                        </p>
                        {test.referenceRange && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            Ref: {test.referenceRange}
                          </p>
                        )}
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${getTestStatusBadge(
                          test.status
                        )}`}
                      >
                        {test.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3.5 flex items-center gap-2 text-xs text-slate-400">
                  <Info size={14} className="shrink-0 text-slate-500" />
                  <span>
                    Values reflect laboratory extraction status. This is not a diagnosis. Please review with your healthcare provider.
                  </span>
                </div>
              </div>
            ) : hasTests ? (
              <div className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-[#0F1C1B] to-[#121622] p-5 shadow-xl glow-emerald-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      <CheckCircle2 size={21} />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        All Results Within Reference Range
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-400">
                        All currently available test results are within the provided reference ranges.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenAllTestResultsModal}
                    className="inline-flex items-center gap-1.5 self-start rounded-xl border border-emerald-500/30 bg-[#162220] px-3.5 py-2 text-xs font-semibold text-emerald-200 shadow-sm transition hover:bg-[#1E302D] sm:self-auto"
                  >
                    <TestTube size={14} />
                    <span>View Test Results</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-lg text-slate-400">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#181D2A] text-slate-400 border border-white/[0.06]">
                  <TestTube size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">No lab results yet</p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Lab results will appear here when your doctor uploads and processes a report.
                  </p>
                </div>
                <Link
                  to="/medical-records"
                  className="hidden text-xs font-semibold text-emerald-400 hover:text-emerald-300 sm:inline-flex"
                >
                  Go to Records →
                </Link>
              </div>
            )}
          </section>

          {/* =================================================================
              ARRANGEMENT 1 — BALANCED 2-COLUMN SPLIT WORKSPACE
              Left Column (lg:col-span-7): Health Timeline -> Recent Medical Activity -> Recent Medical Documents
              Right Column (lg:col-span-5): Quick Access -> AI Health Summary
          ================================================================== */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* ===============================================================
                LEFT COLUMN (lg:col-span-7 space-y-6)
            ================================================================ */}
            <div className="space-y-6 lg:col-span-7">
              {/* =============================================================
                  SECTION 8 — HEALTH TIMELINE
              ============================================================== */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Health Timeline
                    </h2>
                    <p className="text-xs text-slate-400">
                      Chronological progression of clinical care
                    </p>
                  </div>

                  <Link
                    to="/medical-timeline"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                  >
                    <span>View Full Timeline</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>

                {sortedActivities.length > 0 ? (
                  <div className="relative mt-6 pl-6 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-0.5 before:bg-white/10">
                    <div className="space-y-6">
                      {sortedActivities.map((milestone, idx) => (
                        <div key={milestone.id} className="relative">
                          {/* Dot indicator */}
                          <div
                            className={`absolute -left-[27px] top-1 h-3.5 w-3.5 rounded-full border-2 border-[#121622] ${
                              idx === 0
                                ? "bg-emerald-400 ring-4 ring-emerald-500/20 glow-emerald-sm"
                                : "bg-slate-600 ring-2 ring-white/10"
                            }`}
                          />

                          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between">
                            <p className="text-xs font-bold text-white">
                              {milestone.title}
                            </p>
                            <span className="text-[11px] font-medium text-slate-400">
                              {milestone.date}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            {milestone.subtitle}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#161B28] p-8 text-center">
                    <Clock size={28} className="mx-auto text-slate-500" />
                    <p className="mt-3 text-sm font-semibold text-white">No timeline entries recorded yet</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Consultations and report processing milestones will appear in sequence here.
                    </p>
                  </div>
                )}
              </div>

              {/* =============================================================
                  SECTION 4 — RECENT MEDICAL ACTIVITY
              ============================================================== */}
              <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Recent Medical Activity
                    </h2>
                    <p className="text-xs text-slate-400">
                      Recent consultations, diagnoses, and doctor visits
                    </p>
                  </div>

                  <Link
                    to="/medical-records"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                  >
                    <span>View Medical Records</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>

                {sortedActivities.length > 0 ? (
                  <div className="mt-5 space-y-3">
                    {sortedActivities.map((act) => {
                      const IconComp = act.icon;
                      return (
                        <div
                          key={act.id}
                          className="group flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-[#161B28] p-3.5 transition hover:border-emerald-500/30 hover:bg-[#1A2132]"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                            <IconComp size={17} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <p className="truncate text-sm font-semibold text-white">
                                {act.title}
                              </p>
                              <span className="text-xs text-slate-400">
                                {act.date}
                              </span>
                            </div>

                            <p className="mt-1 text-xs text-slate-400">
                              {act.subtitle}
                            </p>

                            {act.badge && (
                              <span
                                className="mt-2 inline-block rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium capitalize text-violet-300"
                              >
                                {act.badge}
                              </span>
                            )}
                          </div>

                          {act.onAction && (
                            <button
                              type="button"
                              onClick={act.onAction}
                              title="Preview file"
                              className="self-center rounded-lg p-2 text-slate-400 opacity-80 transition hover:bg-white/10 hover:text-white group-hover:opacity-100"
                            >
                              <Eye size={16} />
                            </button>
                          )}
                          {act.to && (
                            <Link
                              to={act.to}
                              title="View details"
                              className="self-center rounded-lg p-2 text-slate-400 opacity-80 transition hover:bg-white/10 hover:text-white group-hover:opacity-100"
                            >
                              <ArrowRight size={16} />
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="my-auto flex flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-[#161B28] py-10 text-center">
                    <Stethoscope size={32} className="text-slate-500" />
                    <p className="mt-3 text-sm font-semibold text-white">No recent clinical activity available.</p>
                    <p className="mt-1 max-w-sm text-xs text-slate-400">
                      Your consultation history, clinical diagnoses, and doctor visits will appear here once recorded.
                    </p>
                  </div>
                )}
              </div>

              {/* =============================================================
                  SECTION 6 — RECENT MEDICAL DOCUMENTS
              ============================================================== */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Recent Medical Documents
                    </h2>
                    <p className="text-xs text-slate-400">
                      Uploaded diagnostic reports, laboratory tests, and clinical files
                    </p>
                  </div>

                  <Link
                    to="/medical-records"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                  >
                    <span>View All Medical Records</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>

                {recentDocuments.length > 0 ? (
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {recentDocuments.map((doc) => {
                      const isCompleted = doc.processingStatus.toLowerCase() === "completed";
                      const statusInfo = getDocStatusDetails(doc.processingStatus);

                      return (
                        <div
                          key={doc.medicalDocumentId}
                          className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#161B28] p-5 shadow-md transition hover:border-emerald-500/30 hover:bg-[#1A2132]"
                        >
                          <div>
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                <FileText size={20} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p
                                  className="truncate text-sm font-semibold text-white"
                                  title={doc.fileName}
                                >
                                  {doc.fileName}
                                </p>

                                <p className="mt-0.5 text-xs text-slate-400">
                                  Uploaded {formatDate(doc.uploadedAt)}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Status indicator and compact icon-based actions */}
                          <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3.5">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusInfo.className}`}
                            >
                              {statusInfo.icon}
                              <span>{statusInfo.label}</span>
                            </span>

                            <div className="flex items-center gap-1.5">
                              {/* 1. View Document */}
                              <button
                                type="button"
                                onClick={() => handleViewDocument(doc)}
                                title="View Document"
                                aria-label={`View Document ${doc.fileName}`}
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#121622] text-slate-300 shadow-sm transition hover:border-cyan-500/40 hover:bg-[#1E2538] hover:text-cyan-300"
                              >
                                <Eye size={16} />
                              </button>

                              {/* 2. View Test Results */}
                              <button
                                type="button"
                                onClick={() => isCompleted && handleViewTestResults(doc)}
                                disabled={!isCompleted}
                                title={isCompleted ? "View Test Results" : "Test Results available once processing completes"}
                                aria-label={isCompleted ? `View Test Results for ${doc.fileName}` : "Test Results disabled"}
                                className={`flex h-8 w-8 items-center justify-center rounded-lg border shadow-sm transition ${
                                  isCompleted
                                    ? "border-white/10 bg-[#121622] text-emerald-400 hover:border-emerald-500/40 hover:bg-[#1E2538] hover:text-emerald-300 cursor-pointer"
                                    : "border-white/5 bg-[#121622]/40 text-slate-600 cursor-not-allowed"
                                }`}
                              >
                                <FlaskConical size={16} />
                              </button>

                              {/* 3. AI Medical Summary */}
                              <button
                                type="button"
                                onClick={() => isCompleted && handleViewSummary(doc)}
                                disabled={!isCompleted}
                                title={isCompleted ? "AI Medical Summary" : "AI Summary available once processing completes"}
                                aria-label={isCompleted ? `AI Medical Summary for ${doc.fileName}` : "AI Summary disabled"}
                                className={`flex h-8 w-8 items-center justify-center rounded-lg border shadow-sm transition ${
                                  isCompleted
                                    ? "border-white/10 bg-[#121622] text-violet-400 hover:border-violet-500/40 hover:bg-[#1E2538] hover:text-violet-300 cursor-pointer"
                                    : "border-white/5 bg-[#121622]/40 text-slate-600 cursor-not-allowed"
                                }`}
                              >
                                <Sparkles size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl bg-[#161B28] p-8 text-center border border-white/[0.06]">
                    <FileText size={32} className="mx-auto text-slate-500" />
                    <p className="mt-3 text-sm font-semibold text-white">No medical documents yet</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Documents uploaded by your doctor will appear here.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* ===============================================================
                RIGHT COLUMN (lg:col-span-5 space-y-6)
            ================================================================ */}
            <div className="space-y-6 lg:col-span-5">
              {/* =============================================================
                  SECTION 7 — QUICK ACCESS
              ============================================================== */}
              <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl sm:p-6">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Quick Access
                  </h2>
                  <p className="text-xs text-slate-400">
                    Essential health shortcuts and portals
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {/* Medical Records */}
                    <Link
                      to="/medical-records"
                      className="flex flex-col items-start rounded-xl border border-white/[0.06] bg-[#161B28] p-3.5 transition hover:border-violet-500/30 hover:bg-[#1A2132]"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20 shadow-xs">
                        <FolderOpen size={20} />
                      </div>
                      <p className="mt-3 text-xs font-bold text-white">
                        Medical Records
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Consultations & tests
                      </p>
                    </Link>

                    {/* My Profile */}
                    <Link
                      to="/profile"
                      className="flex flex-col items-start rounded-xl border border-white/[0.06] bg-[#161B28] p-3.5 transition hover:border-cyan-500/30 hover:bg-[#1A2132]"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shadow-xs">
                        <User size={20} />
                      </div>
                      <p className="mt-3 text-xs font-bold text-white">
                        My Profile
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Demographics & contacts
                      </p>
                    </Link>

                    {/* AI Summary */}
                    {aggregatedSummary ? (
                      <button
                        type="button"
                        onClick={handleOpenAggregatedSummaryModal}
                        className="flex flex-col items-start rounded-xl border border-white/[0.06] bg-[#161B28] p-3.5 text-left transition hover:border-emerald-500/30 hover:bg-[#1A2132] cursor-pointer"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-xs glow-emerald-sm">
                          <Brain size={20} />
                        </div>
                        <p className="mt-3 text-xs font-bold text-white">
                          AI Summary
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Aggregated intelligence
                        </p>
                      </button>
                    ) : (
                      <Link
                        to="/ai-summary"
                        className="flex flex-col items-start rounded-xl border border-white/[0.06] bg-[#161B28] p-3.5 transition hover:border-emerald-500/30 hover:bg-[#1A2132]"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-xs">
                          <Brain size={20} />
                        </div>
                        <p className="mt-3 text-xs font-bold text-white">
                          AI Summary
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Latest intelligence
                        </p>
                      </Link>
                    )}

                    {/* Medical Timeline */}
                    <Link
                      to="/medical-timeline"
                      className="flex flex-col items-start rounded-xl border border-white/[0.06] bg-[#161B28] p-3.5 transition hover:border-teal-500/30 hover:bg-[#1A2132]"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 shadow-xs">
                        <Clock size={20} />
                      </div>
                      <p className="mt-3 text-xs font-bold text-white">
                        Care Timeline
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Chronological history
                      </p>
                    </Link>
                  </div>

                  {/* Health Trends Entry */}
                  <div className="mt-3.5 rounded-xl border border-emerald-500/25 bg-gradient-to-r from-[#12201F] via-[#161B28] to-[#161B28] p-3.5 transition hover:border-emerald-500/40 glow-emerald-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-md">
                          <TrendingUp size={20} />
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-white">
                            Health Trends
                          </h3>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            Track your laboratory results over time.
                          </p>
                        </div>
                      </div>

                      <Link
                        to="/health-trends"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-1.5 text-xs font-semibold text-white shadow-md glow-emerald-sm transition hover:from-emerald-400 hover:to-teal-500"
                      >
                        <span>View Trends</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-white/[0.06] bg-[#161B28] p-3.5">
                  <p className="text-xs text-slate-400">
                    <strong className="text-slate-200">Need help?</strong> Contact your healthcare provider or visit our{" "}
                    <Link to="/help" className="font-semibold text-emerald-400 hover:underline">
                      Help & FAQs
                    </Link>{" "}
                    page.
                  </p>
                </div>
              </div>

              {/* =============================================================
                  SECTION 5 — AI HEALTH SUMMARY
              ============================================================== */}
              <div className="relative overflow-hidden flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-[#12201F] via-[#121622] to-[#181326] p-5 shadow-xl sm:p-6 glow-emerald-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white shadow-md glow-emerald-sm">
                        <Sparkles size={18} />
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-white">
                          AI Health Summary
                        </h2>
                        <p className="text-[11px] font-medium text-emerald-400">
                          Based on available medical records
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      AI Analysis
                    </span>
                  </div>

                  {summaryLoading ? (
                    <div className="my-8 flex flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-[#161B28] p-6 text-center">
                      <div className="h-7 w-7 animate-spin rounded-full border-3 border-emerald-500/20 border-t-emerald-400" />
                      <p className="mt-3 text-xs font-semibold text-slate-300">
                        Generating health summary...
                      </p>
                    </div>
                  ) : summaryError ? (
                    <div className="my-8 flex flex-col items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center">
                      <AlertCircle size={26} className="text-rose-400" />
                      <p className="mt-2 text-xs font-semibold text-rose-300">
                        {summaryError}
                      </p>
                    </div>
                  ) : patientSummary ? (
                    <div className="mt-5 space-y-3.5">
                      {/* Dynamic 2-3 Line Overall Summary */}
                      <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-3.5 shadow-sm">
                        <p className="text-xs leading-relaxed text-slate-200">
                          {patientSummary.dashboardSummary}
                        </p>
                      </div>

                      {/* Compact Statistics (Consultations, Documents, Total Tests, Abnormal) */}
                      <div className="grid grid-cols-4 gap-2">
                        <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-2.5 text-center shadow-sm">
                          <p className="text-[11px] font-medium text-slate-400">Consultations</p>
                          <p className="mt-0.5 text-base font-bold text-white">
                            {patientSummary.consultationCount}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-2.5 text-center shadow-sm">
                          <p className="text-[11px] font-medium text-slate-400">Documents</p>
                          <p className="mt-0.5 text-base font-bold text-white">
                            {patientSummary.documentCount}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-2.5 text-center shadow-sm">
                          <p className="text-[11px] font-medium text-slate-400">Total Tests</p>
                          <p className="mt-0.5 text-base font-bold text-white">
                            {patientSummary.totalTests}
                          </p>
                        </div>

                        <div
                          className={`rounded-xl border p-2.5 text-center shadow-sm ${
                            patientSummary.abnormalCount > 0
                              ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          }`}
                        >
                          <p
                            className={`text-[11px] font-medium ${
                              patientSummary.abnormalCount > 0
                                ? "text-amber-400"
                                : "text-emerald-400"
                            }`}
                          >
                            Abnormal
                          </p>
                          <p
                            className={`mt-0.5 text-base font-bold ${
                              patientSummary.abnormalCount > 0
                                ? "text-amber-300"
                                : "text-emerald-300"
                            }`}
                          >
                            {patientSummary.abnormalCount}
                          </p>
                        </div>
                      </div>

                      {/* Secondary Test Breakdown: Normal, High, Low (when reliable tests exist) */}
                      {patientSummary.totalTests > 0 && (
                        <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#161B28] px-3 py-1.5 text-xs text-slate-300">
                          <span className="text-[11px] font-medium text-slate-400">Test Status:</span>
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-emerald-400">Normal: {patientSummary.normalTests}</span>
                            <span className="font-semibold text-rose-400">High: {patientSummary.highTests}</span>
                            <span className="font-semibold text-amber-400">Low: {patientSummary.lowTests}</span>
                          </div>
                        </div>
                      )}

                      {/* Data Quality Notice (if incomplete/unreliable extraction exists) */}
                      {patientSummary.hasQualityIssues && (
                        <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200">
                          <AlertTriangle size={14} className="shrink-0 text-amber-400" />
                          <span>{patientSummary.qualityNotice}</span>
                        </div>
                      )}

                      {/* Results Outside Reference Range (if available) */}
                      {patientSummary.abnormalResults && patientSummary.abnormalResults.length > 0 && (
                        <div className="rounded-xl border border-amber-500/30 bg-[#1E1925] p-3">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                            <AlertTriangle size={14} className="text-amber-400" />
                            <span>Results Outside Reference Range</span>
                          </div>
                          <ul className="mt-2 space-y-1">
                            {patientSummary.abnormalResults.map((item, idx) => (
                              <li
                                key={idx}
                                className="text-xs font-medium text-amber-200/90"
                              >
                                • {item.includes(":") ? item.replace(":", " —") : item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="my-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#161B28] p-6 text-center">
                      <Brain size={30} className="text-emerald-400" />
                      <p className="mt-3 text-sm font-semibold text-white">
                        No AI health summary available yet.
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        A summary will appear after medical records or documents are available.
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-5 border-t border-white/[0.08] pt-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    {/* Clear Disclaimer */}
                    <p className="text-[11px] leading-snug text-slate-400 italic">
                      AI-generated summary based on available medical records.
                      <br />
                      Not a medical diagnosis.
                    </p>

                    {/* View Full Summary Action */}
                    {patientSummary ? (
                      <button
                        type="button"
                        onClick={handleOpenAggregatedSummaryModal}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md glow-emerald-sm transition hover:from-emerald-400 hover:to-teal-500 cursor-pointer"
                      >
                        <span>View Full Summary →</span>
                      </button>
                    ) : (
                      <Link
                        to="/medical-records"
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
                      >
                        <span>Medical Records</span>
                        <ArrowRight size={13} />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* =====================================================================
          DOCUMENT PREVIEW MODAL
      ====================================================================== */}
      {previewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121622] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div className="min-w-0 pr-4">
                <h3 className="truncate text-base font-bold text-white" title={previewName}>
                  {previewName}
                </h3>
                <p className="text-xs text-slate-400">Medical Document Preview</p>
              </div>

              <button
                type="button"
                onClick={closeDocumentPreview}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-[#090C12] p-4">
              {previewType === "application/pdf" ? (
                <iframe
                  src={previewUrl}
                  title={previewName}
                  className="h-[72vh] w-full rounded-xl border border-white/10 bg-white"
                />
              ) : (
                <div className="flex min-h-[60vh] items-center justify-center">
                  <img
                    src={previewUrl}
                    alt={previewName}
                    className="max-h-[72vh] max-w-full rounded-xl object-contain shadow-md"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-white/[0.08] px-6 py-3.5 bg-[#121622]">
              <button
                type="button"
                onClick={closeDocumentPreview}
                className="rounded-xl border border-white/10 bg-[#181D2A] px-5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-[#202636] hover:text-white"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          EXTRACTED TEST RESULTS MODAL
      ====================================================================== */}
      {showTestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121622] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
              <div className="min-w-0 pr-4">
                <div className="flex items-center gap-2">
                  <TestTube size={18} className="text-emerald-400" />
                  <h3 className="text-lg font-bold text-white">
                    Extracted Medical Test Results
                  </h3>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-400" title={testModalDocName}>
                  Source: {testModalDocName}
                </p>
              </div>

              <button
                type="button"
                onClick={closeTestModal}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6 bg-[#0D1017]">
              {modalTestLoading ? (
                <div className="flex min-h-[260px] items-center justify-center">
                  <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-400" />
                    <p className="mt-4 text-xs font-medium text-slate-400">Loading extracted test results...</p>
                  </div>
                </div>
              ) : modalTestError ? (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-300">
                  {modalTestError}
                </div>
              ) : modalTestResults.length === 0 ? (
                <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-10 text-center">
                  <ClipboardList size={36} className="mx-auto text-slate-500" />
                  <p className="mt-3 text-sm font-semibold text-white">No test results extracted</p>
                  <p className="mt-1 text-xs text-slate-400">
                    No diagnostic laboratory parameters were extracted from this document.
                  </p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#121622]">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-white/[0.08]">
                      <thead className="bg-[#161B28]">
                        <tr>
                          <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Test Parameter
                          </th>
                          <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Result Value
                          </th>
                          <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Unit
                          </th>
                          <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Reference Range
                          </th>
                          <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] bg-[#0D1017]">
                        {modalTestResults.map((result) => (
                          <tr key={result.medicalTestResultId} className="transition hover:bg-white/[0.03]">
                            <td className="whitespace-nowrap px-5 py-3.5 text-sm font-semibold text-white">
                              {result.testName}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-sm font-bold text-emerald-400">
                              {result.resultValue}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-400">
                              {result.unit || "—"}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-400">
                              {result.referenceRange || "—"}
                            </td>
                            <td className="whitespace-nowrap px-5 py-3.5">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${getTestStatusBadge(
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
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4 bg-[#121622]">
              <p className="text-xs text-slate-400">
                {!modalTestLoading && modalTestResults.length > 0
                  ? `${modalTestResults.length} test parameter(s) extracted`
                  : ""}
              </p>
              <button
                type="button"
                onClick={closeTestModal}
                className="rounded-xl border border-white/10 bg-[#181D2A] px-5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-[#202636] hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          AI MEDICAL SUMMARY MODAL
      ====================================================================== */}
      {showSummaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121622] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
              <div className="min-w-0 pr-4">
                <div className="flex items-center gap-2">
                  <Sparkles size={19} className="text-emerald-400" />
                  <h3 className="text-lg font-bold text-white">
                    AI Health Summary
                  </h3>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-400" title={summaryModalDocName}>
                  Source: {summaryModalDocName}
                </p>
              </div>

              <button
                type="button"
                onClick={closeSummaryModal}
                className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6 bg-[#0D1017]">
              {modalSummaryLoading ? (
                <div className="flex min-h-[260px] items-center justify-center">
                  <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-400" />
                    <p className="mt-4 text-xs font-medium text-slate-400">Generating AI health summary...</p>
                  </div>
                </div>
              ) : modalSummaryError ? (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-300">
                  {modalSummaryError}
                </div>
              ) : modalPatientSummary ? (
                <div className="space-y-6">
                  {/* 1. OVERALL HEALTH SUMMARY */}
                  <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-[#12201F] to-[#121622] p-5 shadow-lg glow-emerald-sm">
                    <div className="flex items-center gap-2 text-emerald-400">
                      <Brain size={18} />
                      <h4 className="font-bold text-base text-white">Overall Patient Health Summary</h4>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                      {modalPatientSummary.overallSummary}
                    </p>

                    {/* Summary Statistics Breakdown */}
                    <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-3 text-center shadow-sm">
                        <p className="text-xl font-bold text-white">{modalPatientSummary.consultationCount}</p>
                        <p className="mt-0.5 text-xs text-slate-400">Consultations</p>
                      </div>
                      <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-3 text-center shadow-sm">
                        <p className="text-xl font-bold text-white">{modalPatientSummary.documentCount}</p>
                        <p className="mt-0.5 text-xs text-slate-400">Medical Reports</p>
                      </div>
                      <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-3 text-center shadow-sm">
                        <p className="text-xl font-bold text-white">{modalPatientSummary.totalTests}</p>
                        <p className="mt-0.5 text-xs text-slate-400">Structured Tests</p>
                      </div>
                      <div
                        className={`rounded-xl border p-3 text-center shadow-sm ${
                          modalPatientSummary.abnormalCount > 0
                            ? "border-amber-500/30 bg-amber-500/10"
                            : "border-emerald-500/30 bg-emerald-500/10"
                        }`}
                      >
                        <p
                          className={`text-xl font-bold ${
                            modalPatientSummary.abnormalCount > 0 ? "text-amber-300" : "text-emerald-300"
                          }`}
                        >
                          {modalPatientSummary.abnormalCount}
                        </p>
                        <p
                          className={`mt-0.5 text-xs ${
                            modalPatientSummary.abnormalCount > 0 ? "text-amber-400" : "text-emerald-400"
                          }`}
                        >
                          Abnormal Tests
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 2. DATA QUALITY NOTICE */}
                  {modalPatientSummary.hasQualityIssues && (
                    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 shadow-sm">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-400" />
                        <div>
                          <h4 className="text-sm font-bold text-amber-300">Data Quality &amp; Extraction Notice</h4>
                          <p className="mt-1 text-xs leading-relaxed text-amber-200">
                            {modalPatientSummary.qualityNotice} To maintain clinical data accuracy, unparsed, blurred, or corrupted report text has been excluded from the structured diagnostic results.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. RECENT CONSULTATIONS */}
                  <div>
                    <div className="flex items-center justify-between pb-2.5">
                      <div className="flex items-center gap-2 text-white">
                        <Stethoscope size={17} className="text-emerald-400" />
                        <h4 className="font-bold text-sm">Recent Consultations ({modalPatientSummary.consultationCount})</h4>
                      </div>
                      <span className="text-xs text-slate-400">Clinical History</span>
                    </div>

                    {modalPatientSummary.consultations.length === 0 ? (
                      <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-4 text-center text-xs text-slate-400">
                        No consultation records on file.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {modalPatientSummary.consultations.map((rec) => (
                          <div
                            key={rec.medicalRecordId}
                            className="rounded-xl border border-white/[0.08] bg-[#161B28] p-4 shadow-sm transition hover:border-emerald-500/30"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <span className="inline-flex items-center gap-1.5 rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-xs font-bold text-violet-300">
                                Consultation
                              </span>
                              <span className="text-xs text-slate-400">{formatDate(rec.createdAt)}</span>
                            </div>
                            <h5 className="mt-2 text-sm font-bold text-white">
                              {rec.diagnosis || "General Review"}
                            </h5>
                            {rec.symptoms && (
                              <p className="mt-1.5 text-xs text-slate-300">
                                <span className="font-semibold text-slate-200">Symptoms: </span>
                                {rec.symptoms}
                              </p>
                            )}
                            {rec.notes && (
                              <p className="mt-1 text-xs text-slate-400 italic">
                                <span className="font-semibold text-slate-300 not-italic">Notes: </span>
                                {rec.notes}
                              </p>
                            )}
                            <p className="mt-2 text-[11px] font-medium text-slate-400">
                              Recorded by Dr. {rec.doctorName || "Attending Physician"}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 4. MEDICAL REPORTS */}
                  <div>
                    <div className="flex items-center justify-between pb-2.5">
                      <div className="flex items-center gap-2 text-white">
                        <FileText size={17} className="text-cyan-400" />
                        <h4 className="font-bold text-sm">Medical Reports ({modalPatientSummary.documentCount})</h4>
                      </div>
                      <span className="text-xs text-slate-400">Diagnostic Uploads</span>
                    </div>

                    {modalPatientSummary.documentBreakdowns.length === 0 ? (
                      <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-4 text-center text-xs text-slate-400">
                        No medical documents uploaded yet.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {modalPatientSummary.documentBreakdowns.map((docItem) => (
                          <div
                            key={docItem.medicalDocumentId}
                            className="rounded-xl border border-white/[0.08] bg-[#161B28] p-4 shadow-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <span className="text-sm font-bold text-white">{docItem.fileName}</span>
                              <span className="text-xs text-slate-400">{formatDate(docItem.uploadedAt)}</span>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span className="rounded-md border border-white/10 bg-[#121622] px-2 py-0.5 text-[11px] text-slate-300 uppercase">
                                {docItem.fileType || "Report"}
                              </span>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                                  docItem.isReliable
                                    ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                                    : "bg-white/5 text-slate-400 border border-white/10"
                                }`}
                              >
                                {docItem.isReliable ? "Structured Data Extracted" : "Extraction Unavailable"}
                              </span>
                              {docItem.testCount > 0 && (
                                <span className="text-xs text-slate-400 font-medium">
                                  {docItem.testCount} tests ({docItem.normalCount} normal, {docItem.highCount} high, {docItem.lowCount} low)
                                </span>
                              )}
                            </div>
                            {docItem.summaryText && (
                              <p className="mt-2 rounded-lg bg-[#121622] border border-white/[0.06] p-2.5 text-xs text-slate-300">
                                {docItem.summaryText}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 5. TEST RESULTS */}
                  <div>
                    <div className="flex items-center justify-between pb-2.5">
                      <div className="flex items-center gap-2 text-white">
                        <TestTube size={17} className="text-emerald-400" />
                        <h4 className="font-bold text-sm">Reliable Structured Test Results ({modalPatientSummary.totalTests})</h4>
                      </div>
                      <span className="text-xs text-slate-400">Validated Parameters</span>
                    </div>

                    {modalPatientSummary.reliableTestResults.length === 0 ? (
                      <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-6 text-center text-xs text-slate-400">
                        No structured diagnostic laboratory parameters extracted.
                      </div>
                    ) : (
                      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#121622]">
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-white/[0.08]">
                            <thead className="bg-[#161B28]">
                              <tr>
                                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-400 uppercase">Test Parameter</th>
                                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-400 uppercase">Result Value</th>
                                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-400 uppercase">Unit</th>
                                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-400 uppercase">Reference Range</th>
                                <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-400 uppercase">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.06] bg-[#0D1017]">
                              {(modalPatientSummary.reliableTestResults.length <= 10 || showAllModalTests
                                ? modalPatientSummary.reliableTestResults
                                : modalPatientSummary.reliableTestResults.slice(0, 10)
                              ).map((t) => (
                                <tr key={t.medicalTestResultId} className="hover:bg-white/[0.03]">
                                  <td className="whitespace-nowrap px-4 py-3 text-sm font-semibold text-white">{t.testName}</td>
                                  <td className="whitespace-nowrap px-4 py-3 text-sm font-bold text-emerald-400">{t.resultValue}</td>
                                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">{t.unit || "—"}</td>
                                  <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">{t.referenceRange || "—"}</td>
                                  <td className="whitespace-nowrap px-4 py-3">
                                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${getTestStatusBadge(t.status)}`}>
                                      {t.status}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {modalPatientSummary.reliableTestResults.length > 10 && (
                          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 border-t border-white/[0.06] bg-[#161B28]">
                            <p className="text-xs text-slate-400 font-mono">
                              Showing {showAllModalTests ? modalPatientSummary.reliableTestResults.length : 10} of {modalPatientSummary.reliableTestResults.length} laboratory results
                            </p>
                            <button
                              type="button"
                              onClick={() => setShowAllModalTests((prev) => !prev)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#121622] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/30 hover:bg-white/[0.04] hover:text-white transition shadow-sm cursor-pointer"
                            >
                              {showAllModalTests ? (
                                <>
                                  <span>Show Less</span>
                                  <ChevronUp size={14} className="text-emerald-400" />
                                </>
                              ) : (
                                <>
                                  <span>Show More</span>
                                  <ChevronDown size={14} className="text-emerald-400" />
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 6. RESULTS OUTSIDE REFERENCE RANGE */}
                  <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-white">
                      <AlertTriangle size={17} className={modalPatientSummary.abnormalCount > 0 ? "text-amber-400" : "text-emerald-400"} />
                      <h4 className="font-bold text-sm">Results Outside Reference Range</h4>
                    </div>
                    {modalPatientSummary.abnormalCount > 0 ? (
                      <ul className="mt-2.5 space-y-1.5">
                        {modalPatientSummary.abnormalResults.map((item, idx) => (
                          <li key={idx} className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-200">
                            • {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-emerald-300 font-medium bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2.5">
                        ✓ All available extracted test results are within the provided reference ranges.
                      </p>
                    )}
                  </div>

                  {/* 7. SAFETY NOTICE / DISCLAIMER */}
                  <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-4 text-xs leading-relaxed text-slate-400">
                    <p className="font-semibold text-slate-200">Important Safety Notice:</p>
                    <p className="mt-0.5">
                      AI-generated summary based on available medical records. Not a medical diagnosis. Please review with your physician.
                    </p>
                  </div>
                </div>
              ) : !modalSummary ? (
                <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-10 text-center">
                  <Brain size={36} className="mx-auto text-slate-500" />
                  <p className="mt-3 text-sm font-semibold text-white">No AI summary generated</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Summary Text Card */}
                  <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-[#12201F] to-[#121622] p-5 shadow-lg">
                    <div className="flex items-center gap-2 text-emerald-400">
                      <Brain size={18} />
                      <h4 className="font-bold text-white">Clinical Report Overview</h4>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                      {modalSummary.summary}
                    </p>
                  </div>

                  {/* Summary Statistics */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-4 text-center">
                      <p className="text-2xl font-bold text-white">{modalSummary.totalTests}</p>
                      <p className="mt-1 text-xs text-slate-400">Total Tests</p>
                    </div>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
                      <p className="text-2xl font-bold text-emerald-300">{modalSummary.normalTests}</p>
                      <p className="mt-1 text-xs text-emerald-400">Normal</p>
                    </div>

                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-center">
                      <p className="text-2xl font-bold text-rose-300">{modalSummary.highTests}</p>
                      <p className="mt-1 text-xs text-rose-400">High</p>
                    </div>

                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
                      <p className="text-2xl font-bold text-amber-300">{modalSummary.lowTests}</p>
                      <p className="mt-1 text-xs text-amber-400">Low</p>
                    </div>
                  </div>

                  {/* Abnormal Results */}
                  {modalSummary.abnormalResults && modalSummary.abnormalResults.length > 0 && (
                    <div className="rounded-2xl border border-amber-500/30 bg-[#1E1925] p-5">
                      <div className="flex items-center gap-2 text-amber-300">
                        <AlertTriangle size={18} className="text-amber-400" />
                        <h4 className="font-bold">Results Outside Reference Range</h4>
                      </div>
                      <div className="mt-3 space-y-2">
                        {modalSummary.abnormalResults.map((item, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-xs"
                          >
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Disclaimer */}
                  <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-4 text-xs leading-relaxed text-slate-400">
                    <p className="font-semibold text-slate-200">Important Safety Notice:</p>
                    <p className="mt-0.5">
                      AI-generated summary based on available medical records. Not a medical diagnosis. Please review with your physician.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-white/[0.08] px-6 py-4 bg-[#121622]">
              <button
                type="button"
                onClick={closeSummaryModal}
                className="rounded-xl border border-white/10 bg-[#181D2A] px-5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-[#202636] hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Professional Medical Report Viewer Modal */}
      <PatientReportViewerModal
        document={selectedReportDoc}
        onClose={() => setSelectedReportDoc(null)}
      />
    </div>
  );
}