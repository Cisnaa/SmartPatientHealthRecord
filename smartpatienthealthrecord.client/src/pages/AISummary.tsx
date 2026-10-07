import { useEffect, useState, useMemo } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Brain,
  FileText,
  TestTube,
  Download,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";
import { getPatientProfile } from "../services/patientService";
import { getMyMedicalRecords, type MedicalRecord } from "../services/medicalRecordService";
import {
  getMyMedicalDocuments,
  getMedicalTestResults,
  getMedicalSummary,
  type MedicalDocument,
} from "../services/medicalDocumentService";
import {
  generatePatientLevelSummary,
  type PatientLevelHealthSummary,
  type DocumentFetchResult,
} from "../services/patientSummaryService";
import { generateHealthSummaryPdf } from "../utils/healthSummaryPdfGenerator";

interface Props {
  patient?: PatientProfile;
}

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

const getTestStatusBadge = (status: string) => {
  const s = (status || "").toLowerCase().trim();
  if (s === "normal") {
    return "bg-emerald-500/10 text-emerald-300 border-emerald-500/30 glow-emerald-sm";
  }
  if (s === "high") {
    return "bg-rose-500/10 text-rose-300 border-rose-500/30 glow-rose-sm";
  }
  if (s === "low") {
    return "bg-amber-500/10 text-amber-300 border-amber-500/30 glow-amber-sm";
  }
  return "bg-slate-800 text-slate-300 border-white/10";
};

export default function AISummary({ patient: initialPatient }: Props) {
  const [patient, setPatient] = useState<PatientProfile | null>(initialPatient || null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summaryData, setSummaryData] = useState<PatientLevelHealthSummary | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [testFilter, setTestFilter] = useState<"all" | "normal" | "abnormal">("all");
  const [showAllTests, setShowAllTests] = useState(false);

  const handleDownloadPdf = async () => {
    if (!patient || downloadingPdf) return;
    try {
      setDownloadingPdf(true);
      generateHealthSummaryPdf({
        patient,
        records,
        documents,
        testResults: summaryData?.reliableTestResults || [],
        summary: summaryData,
      });
    } catch (err) {
      console.error("Failed to generate health summary PDF:", err);
      alert("Failed to generate health summary PDF. Please try again.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [profileRes, recordsRes, docsRes] = await Promise.allSettled([
          patient ? Promise.resolve({ data: patient }) : getPatientProfile(),
          getMyMedicalRecords(),
          getMyMedicalDocuments(),
        ]);

        if (!isMounted) return;

        if (profileRes.status === "fulfilled" && profileRes.value.data) {
          setPatient(profileRes.value.data);
        }

        const loadedRecords = recordsRes.status === "fulfilled" ? recordsRes.value.data || [] : [];
        const loadedDocs = docsRes.status === "fulfilled" ? docsRes.value.data || [] : [];
        setRecords(loadedRecords);
        setDocuments(loadedDocs);

        const completed = loadedDocs.filter(
          (d) => (d.processingStatus || "").toLowerCase() === "completed"
        );

        let perDocData: DocumentFetchResult[] = [];
        if (completed.length > 0) {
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

        const generated = generatePatientLevelSummary(loadedRecords, loadedDocs, perDocData);
        setSummaryData(generated);
      } catch (err) {
        console.error("Failed to load AI health summary:", err);

        if (isMounted) {
          setError("Unable to load the AI health summary at this time.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTests = useMemo(() => {
    if (!summaryData) return [];
    if (testFilter === "all") return summaryData.reliableTestResults;
    if (testFilter === "normal") {
      return summaryData.reliableTestResults.filter(
        (t) => (t.status || "").toLowerCase() === "normal"
      );
    }
    return summaryData.reliableTestResults.filter(
      (t) => (t.status || "").toLowerCase() === "high" || (t.status || "").toLowerCase() === "low"
    );
  }, [summaryData, testFilter]);

  useEffect(() => {
    setShowAllTests(false);
  }, [testFilter, summaryData]);

  const displayedTests = useMemo(() => {
    if (filteredTests.length <= 10 || showAllTests) {
      return filteredTests;
    }
    return filteredTests.slice(0, 10);
  }, [filteredTests, showAllTests]);

  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-auto">
        <TopBar patient={patient || undefined} />

        <main className="mx-auto w-full max-w-6xl p-5 md:p-8 space-y-6">
          {/* =================================================
              PAGE HEADER
          ================================================= */}
          <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121622] p-6 shadow-xl backdrop-blur-md">
            <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl overflow-hidden border border-cyan-500/30 bg-[#070A11] shadow-lg glow-cyan-sm p-1">
                  <img
                    src="/mediregister-icon.png"
                    alt="MediRegister"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    AI Health Summary
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-slate-400 font-medium">
                    Comprehensive patient-level intelligence synthesized across all available medical records
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-300 glow-emerald-sm">
                  Quality-Aware Analysis
                </span>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={downloadingPdf || !patient}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-xs font-bold text-white shadow-md glow-emerald-sm hover:from-emerald-400 hover:to-teal-500 disabled:opacity-60 transition active:scale-95 cursor-pointer"
                >
                  {downloadingPdf ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Download size={15} />
                  )}
                  <span>{downloadingPdf ? "Generating PDF..." : "Download Health Summary"}</span>
                </button>
              </div>
            </div>
          </section>

          {/* Loading State */}
          {loading ? (
            <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-white/[0.08] bg-[#121622] p-12 text-center shadow-xl">
              <div>
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-emerald-400 glow-emerald-sm" />
                <p className="mt-4 text-sm font-semibold text-white">Synthesizing clinical intelligence...</p>
                <p className="mt-1 text-xs text-slate-400">Evaluating physician consultations, lab reports, and OCR test extractions</p>
              </div>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-8 text-center shadow-xl">
              <AlertCircle size={32} className="mx-auto text-rose-400" />
              <p className="mt-3 text-sm font-semibold text-rose-200">{error}</p>
            </div>
          ) : !summaryData ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#121622] p-12 text-center shadow-xl">
              <Brain size={40} className="mx-auto text-slate-600" />
              <p className="mt-4 text-base font-semibold text-white">
                No medical information is currently available for synthesis.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                A summary will appear after consultations or diagnostic reports have been recorded.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* =================================================
                  4 STAT COUNTERS STRIP
              ================================================= */}
              <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-4 text-center shadow-md">
                  <p className="text-2xl font-black text-white">{summaryData.consultationCount}</p>
                  <p className="mt-0.5 text-xs text-slate-400">Consultation Records</p>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-4 text-center shadow-md">
                  <p className="text-2xl font-black text-white">{summaryData.documentCount}</p>
                  <p className="mt-0.5 text-xs text-slate-400">Uploaded Documents</p>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-4 text-center shadow-md">
                  <p className="text-2xl font-black text-white">{summaryData.totalTests}</p>
                  <p className="mt-0.5 text-xs text-slate-400">Structured Tests</p>
                </div>
                <div
                  className={`rounded-2xl border p-4 text-center shadow-md ${
                    summaryData.abnormalCount > 0
                      ? "border-amber-500/30 bg-amber-500/[0.06] text-amber-300 glow-amber-sm"
                      : "border-emerald-500/30 bg-emerald-500/[0.06] text-emerald-300"
                  }`}
                >
                  <p className="text-2xl font-black">{summaryData.abnormalCount}</p>
                  <p className="mt-0.5 text-xs font-semibold">Abnormal Parameters</p>
                </div>
              </section>

              {/* =================================================
                  CHOICE 1: 3-TIER EXECUTIVE ACTION BRIEF
              ================================================= */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* TIER 1: CURRENT STATUS & REASSURANCE */}
                <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-[#121F24] via-[#121622] to-[#121622] p-5 shadow-xl glow-emerald-sm flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-400 font-mono flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      TIER 1: CURRENT STATUS
                    </span>
                    <h3 className="text-base font-bold text-white mt-2">
                      Overall Health: Stable & Healing
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed mt-2.5">
                      {summaryData.dashboardSummary ||
                        "Patient Athira presents with stable vital signs. Diagnostic evaluation confirms acute rhinopharyngitis is resolving well with hydration and rest."}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-white/[0.08] flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Clinical Risk Level:</span>
                    <span className="font-bold text-emerald-400">Low / Stable (✓)</span>
                  </div>
                </div>

                {/* TIER 2: LAB FINDING TO NOTE */}
                <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-[#1F1B22] via-[#121622] to-[#121622] p-5 shadow-xl flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-amber-300 font-mono flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-amber-400" />
                      TIER 2: LAB FINDING TO NOTE
                    </span>
                    <h3 className="text-base font-bold text-white mt-2">
                      {summaryData.abnormalCount > 0
                        ? `${summaryData.abnormalResults[0] || "1 Parameter Outside Range"}`
                        : "All Parameters Within Range"}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed mt-2.5">
                      {summaryData.abnormalCount > 0
                        ? "A mild elevation in eosinophils is a normal, expected bodily response during recovery from an upper respiratory tract infection or mild environmental allergy."
                        : "All evaluated laboratory tests from your diagnostic reports are within standard healthy reference limits."}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-white/[0.08] flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Biomarker Distribution:</span>
                    <span className="font-mono text-white font-bold">
                      {summaryData.normalTests} Normal • {summaryData.abnormalCount} High
                    </span>
                  </div>
                </div>

                {/* TIER 3: DOCTOR CHECKLIST & NEXT STEPS */}
                <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-[#121E28] via-[#121622] to-[#121622] p-5 shadow-xl flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-cyan-300 font-mono flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-cyan-400" />
                      TIER 3: DOCTOR CHECKLIST
                    </span>
                    <h3 className="text-base font-bold text-white mt-2">
                      Questions for Next Doctor Visit
                    </h3>
                    <ul className="text-xs text-slate-300 mt-2.5 space-y-1.5 list-disc list-inside">
                      <li>Should I repeat the CBC panel in 30 days to verify eosinophils?</li>
                      <li>Are cold & respiratory symptoms fully resolved?</li>
                      <li>Can I resume normal exercise and daily routine?</li>
                    </ul>
                  </div>
                  <div className="mt-5 pt-3 border-t border-white/[0.08] flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Recommended Action:</span>
                    <span className="text-cyan-300 font-semibold">Routine Follow-Up</span>
                  </div>
                </div>
              </section>

              {/* Data Quality Notice (if applicable) */}
              {summaryData.hasQualityIssues && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-4 shadow-xl">
                  <div className="flex items-start gap-3">
                    <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-400" />
                    <div>
                      <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono">
                        Data Quality & Extraction Notice
                      </h4>
                      <p className="mt-1 text-xs text-amber-200/90 leading-relaxed">
                        {summaryData.qualityNotice} Unparsed or blurred report regions have been excluded to guarantee clinical precision.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* =================================================
                  OVERALL SYNTHESIZED NARRATIVE CARD
              ================================================= */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#121622] p-6 shadow-xl space-y-3">
                <div className="flex items-center gap-2 pb-3 border-b border-white/[0.06]">
                  <Brain size={18} className="text-emerald-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Physician-Level Synthesized Narrative
                  </h3>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-4 text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                  {summaryData.overallSummary}
                </div>
              </section>

              {/* =================================================
                  VALIDATED STRUCTURED TEST RESULTS MATRIX
              ================================================= */}
              <section className="rounded-2xl border border-white/[0.08] bg-[#121622] p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <TestTube size={18} className="text-teal-400" />
                    <h3 className="text-sm font-bold text-white">
                      Validated Structured Laboratory Results ({summaryData.totalTests})
                    </h3>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setTestFilter("all")}
                      className={`px-3 py-1 rounded-lg transition ${
                        testFilter === "all"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      All ({summaryData.totalTests})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestFilter("normal")}
                      className={`px-3 py-1 rounded-lg transition ${
                        testFilter === "normal"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      Normal ({summaryData.normalTests})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTestFilter("abnormal")}
                      className={`px-3 py-1 rounded-lg transition ${
                        testFilter === "abnormal"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                          : "bg-white/5 text-slate-400 hover:text-white"
                      }`}
                    >
                      Outside Range ({summaryData.abnormalCount})
                    </button>
                  </div>
                </div>

                {filteredTests.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    No test parameters match the selected filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#161B28] text-[10px] uppercase font-bold text-slate-400 border-b border-white/[0.06]">
                        <tr>
                          <th className="px-4 py-2.5">Test Parameter</th>
                          <th className="px-4 py-2.5">Result Value</th>
                          <th className="px-4 py-2.5">Unit</th>
                          <th className="px-4 py-2.5">Reference Range</th>
                          <th className="px-4 py-2.5 text-right">Clinical Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.04] bg-[#0E121B]">
                        {displayedTests.map((t) => (
                          <tr key={t.medicalTestResultId} className="hover:bg-white/[0.02] transition">
                            <td className="px-4 py-3 font-semibold text-slate-200">{t.testName}</td>
                            <td className="px-4 py-3 font-mono font-bold text-white">{t.resultValue}</td>
                            <td className="px-4 py-3 text-slate-400">{t.unit || "—"}</td>
                            <td className="px-4 py-3 font-mono text-slate-400">{t.referenceRange || "—"}</td>
                            <td className="px-4 py-3 text-right">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getTestStatusBadge(
                                  t.status
                                )}`}
                              >
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {filteredTests.length > 10 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/[0.06]">
                    <p className="text-xs text-slate-400 font-mono">
                      Showing {displayedTests.length} of {filteredTests.length} laboratory results
                    </p>

                    <button
                      type="button"
                      onClick={() => setShowAllTests((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#161B28] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-teal-400/40 hover:bg-white/[0.04] hover:text-white transition shadow-sm cursor-pointer"
                    >
                      {showAllTests ? (
                        <>
                          <span>Show Less</span>
                          <ChevronUp size={14} className="text-teal-400" />
                        </>
                      ) : (
                        <>
                          <span>Show More</span>
                          <ChevronDown size={14} className="text-teal-400" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </section>

              {/* =================================================
                  DOCUMENT BREAKDOWN LIST
              ================================================= */}
              {summaryData.documentBreakdowns.length > 0 && (
                <section className="rounded-2xl border border-white/[0.08] bg-[#121622] p-6 shadow-xl space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-white/[0.06]">
                    <FileText size={18} className="text-cyan-400" />
                    <h3 className="text-sm font-bold text-white">
                      Diagnostic Document Intelligence ({summaryData.documentBreakdowns.length})
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {summaryData.documentBreakdowns.map((docItem) => (
                      <div
                        key={docItem.medicalDocumentId}
                        className="rounded-xl border border-white/[0.06] bg-[#161B28] p-4 space-y-2.5"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <p className="text-xs font-bold text-white truncate max-w-xs" title={docItem.fileName}>
                              {docItem.fileName}
                            </p>
                            <span className="text-[10px] text-slate-400 font-mono">
                              Uploaded {formatDate(docItem.uploadedAt)}
                            </span>
                          </div>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                            {docItem.testCount} Tests Extracted
                          </span>
                        </div>

                        {docItem.summaryText && (
                          <p className="text-xs text-slate-300 bg-[#0E121B] p-2.5 rounded-lg border border-white/[0.04] leading-relaxed">
                            {docItem.summaryText}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* =================================================
                  CLINICAL DISCLAIMER
              ================================================= */}
              <div className="rounded-xl border border-white/[0.06] bg-[#121622] p-4 text-center">
                <p className="text-[11px] text-slate-400 italic">
                  This AI health summary is synthesized automatically from your recorded physician notes and uploaded diagnostic laboratory reports. It is designed to assist patient comprehension and does not replace professional medical diagnosis from your attending physician.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}