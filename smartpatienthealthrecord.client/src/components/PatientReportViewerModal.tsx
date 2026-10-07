import { useEffect, useState } from "react";
import {
  X,
  Download,
  FileText,
  Calendar,
  Activity,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ShieldCheck,
  Maximize2,
} from "lucide-react";
import api from "../services/api";
import {
  getMedicalTestResults,
  type MedicalDocument,
  type MedicalTestResult,
} from "../services/medicalDocumentService";

interface Props {
  document: MedicalDocument | null;
  onClose: () => void;
}

export default function PatientReportViewerModal({ document, onClose }: Props) {
  const [blobUrl, setBlobUrl] = useState<string>("");
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState("");

  const [testResults, setTestResults] = useState<MedicalTestResult[]>([]);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [showAllTests, setShowAllTests] = useState(false);

  const [isOcrOpen, setIsOcrOpen] = useState(false);

  useEffect(() => {
    setShowAllTests(false);
    if (!document) {
      setBlobUrl("");
      setTestResults([]);
      setIsOcrOpen(false);
      return;
    }

    let isMounted = true;
    setFileLoading(true);
    setFileError("");
    setResultsLoading(true);

    // 1. Fetch document file blob securely with JWT
    api
      .get(`/MedicalDocuments/${document.medicalDocumentId}/file`, {
        responseType: "blob",
      })
      .then((res) => {
        if (!isMounted) return;
        const url = URL.createObjectURL(res.data);
        setBlobUrl(url);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Unable to load document preview:", err);
        setFileError("Unable to load document preview. Please download the report.");
      })
      .finally(() => {
        if (isMounted) setFileLoading(false);
      });

    // 2. Fetch extracted test results
    getMedicalTestResults(document.medicalDocumentId)
      .then((res) => {
        if (!isMounted) return;
        setTestResults(res.data || []);
      })
      .catch(() => {
        if (!isMounted) return;
        setTestResults([]);
      })
      .finally(() => {
        if (isMounted) setResultsLoading(false);
      });

    return () => {
      isMounted = false;
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [document?.medicalDocumentId]);

  if (!document) return null;

  const isPdf =
    document.fileType.toLowerCase().includes("pdf") ||
    document.fileName.toLowerCase().endsWith(".pdf");

  const isImage =
    document.fileType.toLowerCase().includes("image") ||
    /\.(jpg|jpeg|png|webp)$/i.test(document.fileName);

  const handleDownload = () => {
    if (blobUrl) {
      const a = window.document.createElement("a");
      a.href = blobUrl;
      a.download = document.fileName;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
    } else {
      api
        .get(`/MedicalDocuments/${document.medicalDocumentId}/file`, {
          responseType: "blob",
        })
        .then((res) => {
          const url = URL.createObjectURL(res.data);
          const a = window.document.createElement("a");
          a.href = url;
          a.download = document.fileName;
          window.document.body.appendChild(a);
          a.click();
          window.document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
    }
  };

  const getStatusBadge = (status: string) => {
    const s = (status || "").toLowerCase().trim();
    if (s === "normal") {
      return (
        <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400 glow-emerald-sm">
          Normal
        </span>
      );
    }
    if (s === "high") {
      return (
        <span className="inline-flex items-center rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-xs font-semibold text-rose-400 glow-rose-sm">
          High
        </span>
      );
    }
    if (s === "low") {
      return (
        <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-400 glow-amber-sm">
          Low
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-xs font-semibold text-slate-300">
        {status || "Recorded"}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-md animate-in fade-in duration-200">
      <div className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-[#0D1017] border border-white/10 text-slate-200 shadow-2xl ring-1 ring-white/5">
        {/* ===================================================================
            MODAL HEADER
        ==================================================================== */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 bg-[#121622] px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 text-white shadow-md glow-cyan-sm">
              <FileText size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold text-white sm:text-lg">
                {document.fileName}
              </h2>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar size={13} className="text-slate-500" />
                  {new Date(document.uploadedAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-400">
                  {document.processingStatus || "Processed"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md glow-emerald-sm transition hover:from-emerald-500 hover:to-cyan-500"
            >
              <Download size={14} />
              <span>Download Report</span>
            </button>

            {blobUrl && (
              <a
                href={blobUrl}
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 shadow-sm transition hover:bg-white/10 hover:text-white"
                title="Open in new tab"
              >
                <Maximize2 size={14} />
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close viewer"
              className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        {/* ===================================================================
            MODAL BODY — 2 COLUMNS ON DESKTOP, STACKED ON MOBILE
        ==================================================================== */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
          {/* LEFT: DOCUMENT PREVIEW (7 COLS ON DESKTOP) */}
          <div className="relative flex min-h-[350px] flex-col items-center justify-center overflow-auto bg-[#090C12] border-r border-white/5 p-4 lg:col-span-7">
            {fileLoading ? (
              <div className="text-center text-sm text-slate-400">
                <FileText className="mx-auto h-10 w-10 animate-bounce text-emerald-400" />
                <p className="mt-3 font-medium">Loading document preview...</p>
              </div>
            ) : fileError ? (
              <div className="max-w-md rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-center text-sm text-rose-300">
                <AlertTriangle className="mx-auto h-6 w-6 text-rose-400" />
                <p className="mt-2 font-medium">{fileError}</p>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 shadow-sm glow-rose-sm"
                >
                  <Download size={13} />
                  Download File Directly
                </button>
              </div>
            ) : isPdf ? (
              <iframe
                src={blobUrl}
                title={document.fileName}
                className="h-full w-full rounded-xl border border-white/10 bg-white shadow-sm"
              />
            ) : isImage ? (
              <div className="flex h-full w-full items-center justify-center overflow-auto">
                <img
                  src={blobUrl}
                  alt={document.fileName}
                  className="max-h-full max-w-full rounded-xl object-contain shadow-2xl border border-white/5"
                />
              </div>
            ) : (
              <div className="text-center p-8">
                <FileText className="mx-auto h-12 w-12 text-slate-500" />
                <p className="mt-2 text-sm font-semibold text-slate-300">
                  Preview not supported for this file format ({document.fileType})
                </p>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-emerald-500 hover:to-cyan-500"
                >
                  <Download size={14} />
                  Download Report
                </button>
              </div>
            )}
          </div>

          {/* RIGHT: EXTRACTED INFORMATION (5 COLS ON DESKTOP) */}
          <div className="flex flex-col overflow-y-auto bg-[#0F131C] p-5 lg:col-span-5 space-y-6">
            {/* Document Metadata Card */}
            <div className="rounded-xl border border-white/5 bg-[#141822] p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Document Details
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">File Name:</span>
                  <p className="font-semibold text-slate-200 truncate mt-0.5" title={document.fileName}>
                    {document.fileName}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Upload Date:</span>
                  <p className="font-semibold text-slate-200 mt-0.5">
                    {new Date(document.uploadedAt).toLocaleDateString(undefined, {
                      dateStyle: "medium",
                    })}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Processing Status:</span>
                  <p className="font-semibold text-emerald-400 mt-0.5">
                    {document.processingStatus || "Completed"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Extracted Tests:</span>
                  <p className="font-semibold text-cyan-400 mt-0.5">
                    {testResults.length} parameter{testResults.length === 1 ? "" : "s"}
                  </p>
                </div>
                {document.medicalRecordId && (
                  <div className="col-span-2">
                    <span className="text-slate-500">Linked Consultation Record:</span>
                    <p className="font-semibold text-slate-200 mt-0.5">
                      Record #{document.medicalRecordId}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Extracted Test Results Table */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Activity size={16} className="text-emerald-400" />
                  <h3 className="text-sm font-bold text-white">
                    Extracted Results
                  </h3>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                  {testResults.length} Total
                </span>
              </div>

              {resultsLoading ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  Loading extracted laboratory parameters...
                </div>
              ) : testResults.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-slate-400">
                  No structured test parameters found for this document.
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-white/5 bg-[#141822]">
                  <div className="max-h-64 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-[#161B26] text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-white/5">
                        <tr>
                          <th className="py-2.5 px-3">Test Parameter</th>
                          <th className="py-2.5 px-3">Value</th>
                          <th className="py-2.5 px-3">Reference Range</th>
                          <th className="py-2.5 px-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {(testResults.length <= 10 || showAllTests
                          ? testResults
                          : testResults.slice(0, 10)
                        ).map((t) => (
                          <tr key={t.medicalTestResultId} className="hover:bg-white/[0.03]">
                            <td className="py-2 px-3 font-semibold text-slate-200">
                              {t.testName}
                            </td>
                            <td className="py-2 px-3 text-white font-medium">
                              {t.resultValue} {t.unit || ""}
                            </td>
                            <td className="py-2 px-3 text-slate-400 text-[11px]">
                              {t.referenceRange || "—"}
                            </td>
                            <td className="py-2 px-3 text-right">
                              {getStatusBadge(t.status)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {testResults.length > 10 && (
                    <div className="flex items-center justify-between p-2.5 border-t border-white/5 bg-[#161B26]">
                      <span className="text-[11px] text-slate-400 font-mono">
                        Showing {showAllTests ? testResults.length : 10} of {testResults.length} results
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAllTests((prev) => !prev)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:text-white hover:bg-white/10 transition cursor-pointer"
                      >
                        {showAllTests ? (
                          <>
                            <span>Show Less</span>
                            <ChevronUp size={13} className="text-emerald-400" />
                          </>
                        ) : (
                          <>
                            <span>Show More</span>
                            <ChevronDown size={13} className="text-emerald-400" />
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Expandable OCR Text Section */}
            <div className="rounded-xl border border-white/5 overflow-hidden bg-[#141822]">
              <button
                type="button"
                onClick={() => setIsOcrOpen((prev) => !prev)}
                className="flex w-full items-center justify-between bg-[#161B26] px-4 py-3 text-left transition hover:bg-white/[0.04]"
              >
                <div className="flex items-center gap-2">
                  <FileText size={15} className="text-slate-400" />
                  <span className="text-xs font-bold text-slate-200">
                    View Extracted Text (OCR)
                  </span>
                </div>
                {isOcrOpen ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
              </button>

              {isOcrOpen && (
                <div className="border-t border-white/5 bg-[#0F131C] p-4">
                  {document.ocrText && document.ocrText.trim() ? (
                    <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-300 bg-[#090C12] p-3 rounded-lg border border-white/5">
                      {document.ocrText}
                    </pre>
                  ) : (
                    <p className="text-xs italic text-slate-500">
                      Text extraction has not been completed for this document.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Privacy notice */}
            <div className="flex items-center gap-2 rounded-xl bg-[#141822] border border-white/5 p-3 text-[11px] text-slate-400">
              <ShieldCheck size={16} className="text-emerald-400 shrink-0" />
              <span>
                Confidential healthcare record protected by MediRegister patient privacy rules.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
