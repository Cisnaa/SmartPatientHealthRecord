import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import PatientReportViewerModal from "../components/PatientReportViewerModal";
import type { PatientProfile } from "../types/auth";
import {
  getMyMedicalRecords,
  type MedicalRecord,
} from "../services/medicalRecordService";
import {
  getMyMedicalDocuments,
  getMedicalTestResults,
  type MedicalDocument,
} from "../services/medicalDocumentService";
import {
  Calendar,
  Stethoscope,
  FileText,
  Activity,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  Eye,
  AlertCircle,
} from "lucide-react";

interface Props {
  patient: PatientProfile;
}

export type TimelineEventType = "consultation" | "lab" | "document";

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  date: string;
  rawDate: number;
  formattedDate: string;
  title: string;
  subtitle: string;
  doctorName?: string;
  diagnosis?: string;
  symptoms?: string;
  notes?: string;
  document?: MedicalDocument;
  testCount?: number;
  processingStatus?: string;
}

const formatDate = (dateStr?: string | null): string => {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);
  } catch {
    return dateStr;
  }
};

export default function MedicalTimeline({ patient }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [docTestCounts, setDocTestCounts] = useState<Record<number, number>>({});
  const [selectedFilter, setSelectedFilter] = useState<"all" | "consultation" | "lab" | "document">("all");
  const [expandedEvents, setExpandedEvents] = useState<Record<string, boolean>>({});
  const [selectedViewerDoc, setSelectedViewerDoc] = useState<MedicalDocument | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadTimelineData = async () => {
      try {
        setLoading(true);
        setError("");

        const [recordsRes, docsRes] = await Promise.allSettled([
          getMyMedicalRecords(),
          getMyMedicalDocuments(),
        ]);

        if (!isMounted) return;

        const loadedRecords =
          recordsRes.status === "fulfilled" && Array.isArray(recordsRes.value.data)
            ? recordsRes.value.data
            : [];
        const loadedDocs =
          docsRes.status === "fulfilled" && Array.isArray(docsRes.value.data)
            ? docsRes.value.data
            : [];

        setRecords(loadedRecords);
        setDocuments(loadedDocs);

        // Fetch test counts for completed documents
        const completedDocs = loadedDocs.filter(
          (d) => (d.processingStatus || "").toLowerCase() === "completed"
        );

        if (completedDocs.length > 0) {
          const countMap: Record<number, number> = {};
          await Promise.all(
            completedDocs.map(async (doc) => {
              try {
                const res = await getMedicalTestResults(doc.medicalDocumentId);
                if (res.data && Array.isArray(res.data)) {
                  countMap[doc.medicalDocumentId] = res.data.length;
                }
              } catch {
                countMap[doc.medicalDocumentId] = 0;
              }
            })
          );
          if (isMounted) {
            setDocTestCounts(countMap);
          }
        }
      } catch (err) {
        console.error("Failed to load timeline data:", err);
        if (isMounted) {
          setError("Unable to load medical timeline data. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadTimelineData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Derive all timeline events from records and documents
  const allEvents = useMemo<TimelineEvent[]>(() => {
    const list: TimelineEvent[] = [];

    // 1. Map Consultation Records
    records.forEach((record) => {
      const timestamp = new Date(record.createdAt).getTime() || 0;
      list.push({
        id: `consultation-${record.medicalRecordId}`,
        type: "consultation",
        date: record.createdAt,
        rawDate: timestamp,
        formattedDate: formatDate(record.createdAt),
        title: record.diagnosis || "Medical Consultation",
        subtitle: `Recorded by Dr. ${record.doctorName || "Attending Physician"}`,
        doctorName: record.doctorName,
        diagnosis: record.diagnosis,
        symptoms: record.symptoms,
        notes: record.notes,
      });
    });

    // 2. Map Medical Documents
    documents.forEach((doc) => {
      const timestamp = new Date(doc.uploadedAt).getTime() || 0;
      const isLab =
        doc.fileType.toLowerCase().includes("pdf") ||
        doc.fileName.toLowerCase().includes("lab") ||
        doc.fileName.toLowerCase().includes("cbc") ||
        doc.fileName.toLowerCase().includes("blood") ||
        doc.fileName.toLowerCase().includes("report") ||
        (docTestCounts[doc.medicalDocumentId] ?? 0) > 0;

      const testCount = docTestCounts[doc.medicalDocumentId];
      let subtitle = `Document status: ${doc.processingStatus || "Uploaded"}`;
      if (testCount !== undefined && testCount > 0) {
        subtitle = `${testCount} structured test ${testCount === 1 ? "result" : "results"} extracted`;
      } else if ((doc.processingStatus || "").toLowerCase() === "completed") {
        subtitle = "Medical document processed";
      }

      list.push({
        id: `document-${doc.medicalDocumentId}`,
        type: isLab ? "lab" : "document",
        date: doc.uploadedAt,
        rawDate: timestamp,
        formattedDate: formatDate(doc.uploadedAt),
        title: doc.fileName,
        subtitle,
        document: doc,
        testCount,
        processingStatus: doc.processingStatus,
      });
    });

    // Chronologically sort: Newest -> Oldest
    return list.sort((a, b) => b.rawDate - a.rawDate);
  }, [records, documents, docTestCounts]);

  // Filtered events
  const filteredEvents = useMemo(() => {
    if (selectedFilter === "all") return allEvents;
    return allEvents.filter((ev) => ev.type === selectedFilter);
  }, [allEvents, selectedFilter]);

  const toggleExpand = (id: string) => {
    setExpandedEvents((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const getEventBadge = (type: TimelineEventType) => {
    switch (type) {
      case "consultation":
        return {
          label: "Consultation",
          badgeClass: "bg-violet-500/10 text-violet-300 border-violet-500/30",
          dotClass: "bg-violet-500 ring-violet-500/25 glow-violet-sm",
          icon: Stethoscope,
        };
      case "lab":
        return {
          label: "Laboratory Report",
          badgeClass: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
          dotClass: "bg-emerald-500 ring-emerald-500/25 glow-emerald-sm",
          icon: Activity,
        };
      case "document":
      default:
        return {
          label: "Medical Document",
          badgeClass: "bg-cyan-500/10 text-cyan-300 border-cyan-500/30",
          dotClass: "bg-cyan-500 ring-cyan-500/25 glow-cyan-sm",
          icon: FileText,
        };
    }
  };

  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        <TopBar patient={patient} />

        <main className="mx-auto w-full max-w-5xl p-5 md:p-8 space-y-6">
          {/* ===============================================================
              HEADER
          ================================================================ */}
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl sm:p-6 backdrop-blur-md">
            <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-md glow-emerald-sm">
                    <Calendar size={22} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                      Medical Timeline
                    </h1>
                    <p className="mt-1 text-xs font-medium text-slate-400">
                      Chronological progression of your clinical care and health records
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick stats pill */}
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-white/10 bg-[#161B28] px-3.5 py-1 text-xs font-semibold text-slate-300">
                  {allEvents.length} {allEvents.length === 1 ? "Event Recorded" : "Total Events"}
                </span>
              </div>
            </div>
          </div>

          {/* ===============================================================
              FILTER TABS
          ================================================================ */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#121622] p-2 shadow-xl">
            <button
              type="button"
              onClick={() => setSelectedFilter("all")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                selectedFilter === "all"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md glow-emerald-sm"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              All Events ({allEvents.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("consultation")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                selectedFilter === "consultation"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md glow-emerald-sm"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              Consultations ({records.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("lab")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                selectedFilter === "lab"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md glow-emerald-sm"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              Lab Reports ({allEvents.filter((e) => e.type === "lab").length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter("document")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                selectedFilter === "document"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md glow-emerald-sm"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              Documents ({allEvents.filter((e) => e.type === "document").length})
            </button>
          </div>

          {/* ===============================================================
              CONTENT STATES
          ================================================================ */}
          {/* ===============================================================
              CONTENT STATES
          ================================================================ */}
          {loading ? (
            <div className="flex min-h-[350px] items-center justify-center rounded-2xl border border-white/[0.08] bg-[#121622] p-12 text-center shadow-xl">
              <div>
                <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-white/10 border-t-emerald-400" />
                <p className="mt-4 text-sm font-semibold text-white">Loading your medical timeline...</p>
                <p className="mt-1 text-xs text-slate-400">Retrieving consultations, documents, and lab records</p>
              </div>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-8 text-center shadow-xl">
              <AlertCircle size={32} className="mx-auto text-rose-400" />
              <p className="mt-3 text-sm font-semibold text-rose-200">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 inline-flex items-center rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-lg glow-rose-sm hover:bg-rose-500"
              >
                Retry
              </button>
            </div>
          ) : filteredEvents.length === 0 ? (
            /* ===============================================================
               GENUINE EMPTY STATE
            ================================================================ */
            <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-12 text-center shadow-xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#161B28] border border-white/5 text-slate-400">
                <Clock size={28} />
              </div>

              <h2 className="mt-4 text-lg font-bold text-white">
                No medical events available
              </h2>

              <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">
                {selectedFilter === "all"
                  ? "Your medical timeline will appear here as consultations, lab reports, and medical documents are recorded."
                  : `No ${selectedFilter} events recorded for your profile.`}
              </p>

              {selectedFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedFilter("all")}
                  className="mt-4 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition"
                >
                  Show all events
                </button>
              )}
            </div>
          ) : (
            /* ===============================================================
               CHRONOLOGICAL TIMELINE LIST
            ================================================================ */
            <div className="relative pl-6 sm:pl-8 before:absolute before:bottom-3 before:left-3 before:top-3 before:w-0.5 before:bg-white/10">
              <div className="space-y-6">
                {filteredEvents.map((event) => {
                  const badge = getEventBadge(event.type);
                  const Icon = badge.icon;
                  const isExpanded = !!expandedEvents[event.id];

                  return (
                    <div key={event.id} className="relative">
                      {/* Node Dot Indicator */}
                      <div
                        className={`absolute -left-[27px] sm:-left-[35px] top-4 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#121622] ring-4 ring-white/5 shadow-md ${badge.dotClass}`}
                      >
                        <Icon size={12} className="text-white" />
                      </div>

                      {/* Event Card */}
                      <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl transition hover:border-white/20">
                        {/* Top row: Date & Type Badge */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">
                              {event.formattedDate}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.badgeClass}`}
                            >
                              {badge.label}
                            </span>
                          </div>

                          {event.document && (
                            <button
                              type="button"
                              onClick={() => setSelectedViewerDoc(event.document || null)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-500/40 glow-emerald-sm transition"
                            >
                              <Eye size={13} />
                              <span>View Report</span>
                            </button>
                          )}
                        </div>

                        {/* Title & Subtitle */}
                        <div className="mt-3">
                          <h3 className="text-base font-bold text-white">
                            {event.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-400 font-medium">
                            {event.subtitle}
                          </p>
                        </div>

                        {/* Event Details based on Type */}
                        {event.type === "consultation" && (
                          <div className="mt-4 space-y-2">
                            {event.symptoms && (
                              <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-3 text-xs">
                                <span className="font-semibold text-slate-300">Symptoms: </span>
                                <span className="text-slate-400">{event.symptoms}</span>
                              </div>
                            )}

                            {event.notes && (
                              <div>
                                <button
                                  type="button"
                                  onClick={() => toggleExpand(event.id)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition"
                                >
                                  <span>{isExpanded ? "Hide Clinical Notes" : "View Clinical Notes"}</span>
                                  {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                </button>

                                {isExpanded && (
                                  <div className="mt-2 rounded-xl border border-white/10 bg-[#161B28] p-3.5 text-xs text-slate-300 leading-relaxed shadow-inner">
                                    <p className="font-semibold text-emerald-300 mb-1">Clinical Notes:</p>
                                    <p className="whitespace-pre-line text-slate-400">{event.notes}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {event.type !== "consultation" && event.document && (
                          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <FileText size={13} className="text-slate-500" />
                              {event.document.fileType}
                            </span>
                            <span className="inline-flex items-center gap-1 text-emerald-400">
                              <CheckCircle2 size={13} />
                              Status: {event.document.processingStatus}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===============================================================
          PROFESSIONAL MEDICAL REPORT VIEWER MODAL
      ================================================================ */}
      <PatientReportViewerModal
        document={selectedViewerDoc}
        onClose={() => setSelectedViewerDoc(null)}
      />
    </div>
  );
}