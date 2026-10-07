import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";

import {
  getMyMedicalRecords,
  type MedicalRecord,
  type MedicalRecordDocument,
} from "../services/medicalRecordService";

import {
  getMyMedicalDocuments,
  getMedicalTestResults,
  type MedicalDocument,
  type MedicalTestResult,
} from "../services/medicalDocumentService";

import { getPatientProfile } from "../services/patientService";
import type { PatientProfile } from "../types/auth";

import {
  Activity,
  FileText,
  FolderOpen,
  Search,
  X,
  Eye,
  ClipboardList,
  AlertCircle,
  Download,
  Loader2,
  Stethoscope,
  AlertTriangle,
} from "lucide-react";
import PatientReportViewerModal from "../components/PatientReportViewerModal";
import { generateHealthSummaryPdf } from "../utils/healthSummaryPdfGenerator";

type RecordFilter = "all" | "consultation" | "lab" | "document";

export default function MedicalRecords() {
  // =========================================================
  // PATIENT / RECORD / DOCUMENT STATE
  // =========================================================
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [docTestsMap, setDocTestsMap] = useState<Record<number, MedicalTestResult[]>>({});

  // =========================================================
  // GENERAL STATE
  // =========================================================
  const [error, setError] = useState("");
  const [documentsLoading, setDocumentsLoading] = useState(true);

  // =========================================================
  // SEARCH / FILTER
  // =========================================================
  const [searchTerm, setSearchTerm] = useState("");
  const [recordFilter, setRecordFilter] = useState<RecordFilter>("all");

  // =========================================================
  // DOCUMENT PREVIEW & REPORT VIEWER STATE
  // =========================================================
  const [selectedViewerDoc, setSelectedViewerDoc] = useState<MedicalDocument | null>(null);
  const [downloadingSummary, setDownloadingSummary] = useState(false);

  // =========================================================
  // LOAD DATA
  // =========================================================
  useEffect(() => {
    Promise.all([
      getPatientProfile(),
      getMyMedicalRecords(),
      getMyMedicalDocuments(),
    ])
      .then(([profileResponse, recordsResponse, documentsResponse]) => {
        setPatient(profileResponse.data);
        setRecords(recordsResponse.data);
        const docs = documentsResponse.data;
        setDocuments(docs);

        // Preload tests for completed documents to display inline on Encounter Cards
        const completed = docs.filter(
          (d) => (d.processingStatus || "").toLowerCase() === "completed"
        );
        completed.forEach(async (doc) => {
          try {
            const res = await getMedicalTestResults(doc.medicalDocumentId);
            setDocTestsMap((prev) => ({
              ...prev,
              [doc.medicalDocumentId]: res.data,
            }));
          } catch (e) {
            console.error("Failed to preload tests for doc:", doc.medicalDocumentId, e);
          }
        });
      })
      .catch(() => {
        setError("Unable to load medical records. Please try again.");
      })
      .finally(() => {
        setDocumentsLoading(false);
      });
  }, []);

  // =========================================================
  // SEARCH / FILTERED RECORDS
  // =========================================================
  const filteredRecords = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    return records.filter((record) => {
      const matchesSearch =
        !search ||
        record.diagnosis.toLowerCase().includes(search) ||
        record.symptoms.toLowerCase().includes(search) ||
        record.notes.toLowerCase().includes(search) ||
        record.doctorName.toLowerCase().includes(search);

      const matchesFilter =
        recordFilter === "all" || recordFilter === "consultation";

      return matchesSearch && matchesFilter;
    });
  }, [records, searchTerm, recordFilter]);

  const filteredDocuments = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    return documents.filter((document) => {
      const matchesSearch =
        !search ||
        document.fileName.toLowerCase().includes(search) ||
        document.fileType.toLowerCase().includes(search) ||
        document.processingStatus.toLowerCase().includes(search);

      const matchesFilter =
        recordFilter === "all" ||
        recordFilter === "lab" ||
        recordFilter === "document";

      return matchesSearch && matchesFilter;
    });
  }, [documents, searchTerm, recordFilter]);

  // =========================================================
  // VIEW REPORT (PROFESSIONAL REPORT VIEWER)
  // =========================================================
  const handleViewDocument = (document: MedicalDocument) => {
    setSelectedViewerDoc(document);
  };

  // =========================================================
  // DOWNLOAD HEALTH SUMMARY PDF
  // =========================================================
  const handleDownloadSummary = async () => {
    if (!patient || downloadingSummary) return;
    try {
      setDownloadingSummary(true);
      const allTests = Object.values(docTestsMap).flat();
      generateHealthSummaryPdf({
        patient,
        records,
        documents,
        testResults: allTests,
        summary: null,
      });
    } catch (err) {
      console.error("Failed to generate PDF summary:", err);
      alert("Failed to generate health summary PDF. Please try again.");
    } finally {
      setDownloadingSummary(false);
    }
  };

  // =========================================================
  // ERROR & LOADING SCREENS
  // =========================================================
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ambient-canvas p-10 text-rose-400">
        <div className="rounded-2xl border border-rose-500/20 bg-[#121622] p-8 text-center shadow-xl glow-rose-sm">
          <AlertCircle size={32} className="mx-auto text-rose-400" />
          <p className="mt-3 font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ambient-canvas text-slate-400">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-400 glow-emerald-sm" />
          <p className="mt-4 text-sm font-medium text-slate-300">Loading medical records...</p>
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN UI — CHOICE 1: ENCOUNTER STREAM WITH INLINE TESTS
  // =========================================================
  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar patient={patient} />

        <main className="mx-auto w-full max-w-7xl p-5 md:p-8 space-y-6">
          {/* =================================================
              PAGE HEADER
          ================================================= */}
          <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl sm:p-6 backdrop-blur-md">
            <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3 text-emerald-400 shadow-md glow-emerald-sm">
                  <FolderOpen size={24} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Medical Records
                  </h1>
                  <p className="mt-1 text-sm text-slate-400">
                    Your physician consultations, laboratory reports, and clinical documents in one place.
                  </p>
                </div>
              </div>

              {/* PDF EXPORT ACTION */}
              <button
                type="button"
                onClick={handleDownloadSummary}
                disabled={downloadingSummary}
                className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg glow-emerald-sm transition hover:from-emerald-400 hover:to-teal-500 disabled:opacity-60 active:scale-95 cursor-pointer"
              >
                {downloadingSummary ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Download size={15} />
                )}
                <span>{downloadingSummary ? "Generating PDF..." : "Download Health Summary"}</span>
              </button>
            </div>
          </section>

          {/* =================================================
              3 STAT COUNTERS STRIP
          ================================================= */}
          <section className="grid gap-4 grid-cols-1 sm:grid-cols-3">
            <SummaryCard
              icon={ClipboardList}
              title="Consultation Records"
              value={String(records.length)}
              subtitle="Physician evaluations on file"
            />
            <SummaryCard
              icon={FileText}
              title="Medical Documents"
              value={String(documents.length)}
              subtitle="Diagnostic files & uploads"
            />
            <SummaryCard
              icon={Activity}
              title="Processed Reports"
              value={String(
                documents.filter(
                  (d) => (d.processingStatus || "").toLowerCase() === "completed"
                ).length
              )}
              subtitle="OCR data verified"
              highlight
            />
          </section>

          {/* =================================================
              SEARCH & FILTER CONTROLS
          ================================================= */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#121622] p-4 sm:p-5 shadow-xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              {/* Search input */}
              <div className="relative w-full lg:max-w-md">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search diagnosis, doctor, document, symptoms..."
                  className="w-full rounded-xl border border-white/10 bg-[#161B28] py-2.5 pl-10 pr-9 text-xs text-white placeholder-slate-500 outline-none transition focus:border-emerald-500/50"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Filter pills */}
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <FilterButton
                  active={recordFilter === "all"}
                  onClick={() => setRecordFilter("all")}
                >
                  All Records ({records.length + documents.length})
                </FilterButton>
                <FilterButton
                  active={recordFilter === "consultation"}
                  onClick={() => setRecordFilter("consultation")}
                >
                  Consultations ({records.length})
                </FilterButton>
                <FilterButton
                  active={recordFilter === "lab"}
                  onClick={() => setRecordFilter("lab")}
                >
                  Lab Reports ({documents.length})
                </FilterButton>
                <FilterButton
                  active={recordFilter === "document"}
                  onClick={() => setRecordFilter("document")}
                >
                  Documents ({documents.length})
                </FilterButton>
              </div>
            </div>

            {(searchTerm || recordFilter !== "all") && (
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                <Search size={13} />
                <span>Showing filtered clinical records</span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setRecordFilter("all");
                  }}
                  className="font-semibold text-emerald-400 hover:text-emerald-300 ml-2"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>

          {/* =================================================
              CHOICE 1: ENCOUNTER STREAM FEED
          ================================================= */}
          <div className="space-y-6">
            {/* 1. CONSULTATION ENCOUNTER CARDS */}
            {(recordFilter === "all" || recordFilter === "consultation") && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Stethoscope size={18} className="text-emerald-400" />
                    <h2 className="text-lg font-bold text-white">
                      Physician Consultations ({filteredRecords.length})
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">Clinical Evaluations</span>
                </div>

                {filteredRecords.length === 0 ? (
                  <EmptyState
                    icon={ClipboardList}
                    title="No consultation records found"
                    text={
                      searchTerm
                        ? "Try adjusting your search terms."
                        : "Your physician consultation records will appear here."
                    }
                  />
                ) : (
                  <div className="space-y-4">
                    {filteredRecords.map((record) => {
                      // Only use documents linked directly to this medical record
                      const linkedDocs: (MedicalDocument | MedicalRecordDocument)[] = (record.documents && record.documents.length > 0)
                        ? record.documents
                        : documents.filter((d) => d.medicalRecordId === record.medicalRecordId);

                      // Calculate tests and abnormal count ONLY for this record's linked documents
                      const allRecordTests: MedicalTestResult[] = linkedDocs.flatMap((doc) => {
                        const tList: MedicalTestResult[] = (doc.testResults && doc.testResults.length > 0)
                          ? doc.testResults
                          : docTestsMap[doc.medicalDocumentId] || [];
                        return tList;
                      });

                      const abnormalCount = allRecordTests.filter(
                        (t) => (t.status || "").toLowerCase() === "high" || (t.status || "").toLowerCase() === "low"
                      ).length;

                      return (
                        <article
                          key={record.medicalRecordId}
                          className="rounded-2xl border border-white/[0.08] bg-[#121622] p-5 sm:p-6 shadow-xl transition hover:border-emerald-500/30"
                        >
                          {/* Card Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-white/[0.08] gap-2">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                                <Stethoscope size={18} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-base font-bold text-white">
                                    {record.diagnosis}
                                  </h3>
                                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                                    Consultation
                                  </span>
                                </div>
                                <p className="mt-0.5 text-xs text-slate-400">
                                  Recorded by <strong>Dr. {record.doctorName}</strong>
                                </p>
                              </div>
                            </div>

                            <div className="text-right">
                              <span className="text-xs font-mono font-bold text-slate-300">
                                {new Date(record.createdAt).toLocaleDateString(undefined, {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </div>

                          {/* Split Episode Body: Consultation Details & Associated Lab Tests */}
                          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
                            {/* Left: Notes & Symptoms (7 cols) */}
                            <div className="lg:col-span-7 space-y-3">
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                                Doctor Notes & Observations
                              </span>

                              <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-3.5 text-xs text-slate-300 space-y-2">
                                <div>
                                  <span className="font-semibold text-slate-200">Symptoms: </span>
                                  <span>{record.symptoms || "None recorded"}</span>
                                </div>
                                <div>
                                  <span className="font-semibold text-slate-200">Physician Notes: </span>
                                  <span className="italic text-slate-300">{record.notes || "Routine follow-up visit."}</span>
                                </div>
                              </div>
                            </div>

                            {/* Right: Attached Lab Results or Neutral Missing State (5 cols) */}
                            <div className="lg:col-span-5 space-y-2.5">
                              {linkedDocs.length === 0 ? (
                                <>
                                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 block">
                                    Diagnostic Reports
                                  </span>
                                  <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-3 text-xs text-slate-400">
                                    No diagnostic report linked to this record.
                                  </div>
                                </>
                              ) : (
                                <>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                                      Diagnostic Lab Tests
                                    </span>
                                    {abnormalCount > 0 && (
                                      <span className="text-[10px] font-semibold text-amber-300 flex items-center gap-1">
                                        <AlertTriangle size={11} className="text-amber-400" />
                                        <span>{abnormalCount} Alert{abnormalCount > 1 ? "s" : ""}</span>
                                      </span>
                                    )}
                                  </div>

                                  <div className="space-y-3">
                                    {linkedDocs.map((doc) => {
                                      const tests: MedicalTestResult[] = (doc.testResults && doc.testResults.length > 0)
                                        ? doc.testResults
                                        : docTestsMap[doc.medicalDocumentId] || [];
                                      const fullDoc = documents.find((d) => d.medicalDocumentId === doc.medicalDocumentId) || {
                                        medicalDocumentId: doc.medicalDocumentId,
                                        patientId: record.patientId,
                                        medicalRecordId: record.medicalRecordId,
                                        uploadedByDoctorId: record.doctorId,
                                        fileName: doc.fileName,
                                        fileType: doc.fileType,
                                        filePath: "",
                                        uploadedAt: doc.uploadedAt,
                                        processingStatus: doc.processingStatus,
                                      };

                                      return (
                                        <div key={doc.medicalDocumentId} className="space-y-2">
                                          {linkedDocs.length > 1 && (
                                            <div className="text-[11px] font-medium text-slate-300 truncate">
                                              {doc.fileName}
                                            </div>
                                          )}

                                          {tests.length > 0 ? (
                                            <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-3 text-xs space-y-1.5 font-mono">
                                              {tests.slice(0, 4).map((t) => (
                                                <div
                                                  key={t.medicalTestResultId}
                                                  className={`flex items-center justify-between p-1 rounded ${
                                                    (t.status || "").toLowerCase() === "high" ||
                                                    (t.status || "").toLowerCase() === "low"
                                                      ? "bg-rose-500/10 text-rose-300 border border-rose-500/20"
                                                      : "text-slate-300"
                                                  }`}
                                                >
                                                  <span className="truncate pr-2 font-sans font-medium text-slate-200">
                                                    {t.testName}
                                                  </span>
                                                  <span className="shrink-0 font-bold">
                                                    {t.resultValue} {t.unit} ({t.status})
                                                  </span>
                                                </div>
                                              ))}
                                              {tests.length > 4 && (
                                                <div className="text-[10px] text-slate-400 pt-1 text-center font-sans">
                                                  +{tests.length - 4} more tests in report
                                                </div>
                                              )}
                                            </div>
                                          ) : (
                                            <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-3 text-xs text-slate-400 text-center">
                                              No laboratory tests extracted.
                                            </div>
                                          )}

                                          <div className="flex gap-2 pt-1">
                                            <button
                                              type="button"
                                              onClick={() => handleViewDocument(fullDoc)}
                                              className="flex-1 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 transition cursor-pointer flex items-center justify-center gap-1.5"
                                            >
                                              <Eye size={13} />
                                              <span>Open Report Viewer</span>
                                            </button>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 2. MEDICAL DOCUMENTS SECTION */}
            {(recordFilter === "all" || recordFilter === "lab" || recordFilter === "document") && (
              <section className="space-y-4 pt-4 border-t border-white/[0.08]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText size={18} className="text-cyan-400" />
                    <h2 className="text-lg font-bold text-white">
                      Diagnostic Reports & Documents ({filteredDocuments.length})
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">Verified Files</span>
                </div>

                {documentsLoading ? (
                  <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-8 text-center text-xs text-slate-400">
                    <Loader2 size={24} className="mx-auto animate-spin text-emerald-400 mb-2" />
                    <span>Loading diagnostic documents...</span>
                  </div>
                ) : filteredDocuments.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title="No medical documents found"
                    text={
                      searchTerm
                        ? "No files match your query."
                        : "Reports uploaded by your doctor will appear here."
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredDocuments.map((doc) => {
                      const isCompleted = (doc.processingStatus || "").toLowerCase() === "completed";
                      const docTests = docTestsMap[doc.medicalDocumentId] || [];

                      return (
                        <div
                          key={doc.medicalDocumentId}
                          className="rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl transition hover:border-cyan-500/30 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                <FileText size={20} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-white" title={doc.fileName}>
                                  {doc.fileName}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-400">
                                  Uploaded on {new Date(doc.uploadedAt).toLocaleDateString()}
                                </p>
                              </div>

                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold capitalize shrink-0 ${
                                  isCompleted
                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                    : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                }`}
                              >
                                {doc.processingStatus}
                              </span>
                            </div>

                            {/* Inline Test Extraction Chip Preview */}
                            {docTests.length > 0 && (
                              <div className="mt-3.5 rounded-xl border border-white/[0.06] bg-[#161B28] p-2.5 text-xs space-y-1">
                                <div className="flex items-center justify-between text-[11px] text-slate-400">
                                  <span className="font-semibold text-slate-300">Extracted Tests ({docTests.length}):</span>
                                  <span className="font-mono text-emerald-400 font-bold">
                                    {docTests.filter((t) => (t.status || "").toLowerCase() === "normal").length} Normal
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {docTests.slice(0, 3).map((t) => (
                                    <span
                                      key={t.medicalTestResultId}
                                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                                        (t.status || "").toLowerCase() === "high" ||
                                        (t.status || "").toLowerCase() === "low"
                                          ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                                          : "bg-white/5 text-slate-300 border border-white/10"
                                      }`}
                                    >
                                      {t.testName}: {t.resultValue}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Quick Actions */}
                          <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleViewDocument(doc)}
                              className="w-full py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 transition cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <Eye size={13} />
                              <span>View Diagnostic Document & Test Analysis</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        </main>
      </div>

      {/* =====================================================
          PROFESSIONAL MEDICAL REPORT VIEWER MODAL
      ===================================================== */}
      <PatientReportViewerModal
        document={selectedViewerDoc}
        onClose={() => setSelectedViewerDoc(null)}
      />
    </div>
  );
}

/* ===============================================================
   COMPONENTS
================================================================ */

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
        active
          ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md glow-emerald-sm"
          : "border border-white/10 bg-[#181D2A] text-slate-300 hover:border-emerald-500/40 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function SummaryCard({
  icon: Icon,
  title,
  value,
  subtitle,
  highlight = false,
}: {
  icon: React.ElementType;
  title: string;
  value: string;
  subtitle: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-4 rounded-2xl border p-4 sm:p-5 shadow-lg ${
        highlight
          ? "border-emerald-500/30 bg-[#121D24] glow-emerald-sm"
          : "border-white/[0.08] bg-[#121622]"
      }`}
    >
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
          highlight
            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
            : "bg-white/5 text-slate-300 border-white/10"
        }`}
      >
        <Icon size={20} />
      </div>

      <div>
        <p className="text-2xl font-black text-white">{value}</p>
        <p className="text-xs font-semibold text-slate-300">{title}</p>
        <p className="text-[11px] text-slate-400">{subtitle}</p>
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-10 text-center shadow-lg">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#161B28] text-slate-500 border border-white/[0.06]">
        <Icon size={22} />
      </div>
      <h3 className="mt-3 font-semibold text-white text-sm">{title}</h3>
      <p className="mt-1 text-xs text-slate-400">{text}</p>
    </div>
  );
}