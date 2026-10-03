import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Info,
  Minus,
  RefreshCw,
  Search,
  TrendingUp,
} from "lucide-react";
import {
  getMyMedicalDocuments,
  getPatientMedicalDocuments,
  getMedicalTestResults,
  type MedicalDocument,
} from "../services/medicalDocumentService";
import HealthTrendsChart, { type TrendPoint } from "./HealthTrendsChart";

export interface HealthTrendsViewProps {
  mode: "patient" | "doctor";
  patientId?: number;
  patientName?: string;
  patientCode?: string;
  onBack?: () => void;
}

export interface EnrichedMeasurement {
  id: number;
  testName: string;
  resultValue: string;
  numericValue: number | null;
  unit?: string | null;
  referenceRange?: string | null;
  status: string;
  documentId: number;
  documentName: string;
  documentDate: string;
  rawDate: number;
}

export interface GroupedTest {
  testName: string;
  measurements: EnrichedMeasurement[];
  latestMeasurement: EnrichedMeasurement;
  previousMeasurement?: EnrichedMeasurement;
  hasMultipleMeasurements: boolean;
  unit?: string | null;
  referenceRange?: string | null;
  trendDirection: "increased" | "decreased" | "unchanged" | null;
  changeValueText: string;
  trendDirectionText: string;
}

// Format date helper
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

// Numeric extractor helper
const parseNumericValue = (val?: string | null): number | null => {
  if (!val) return null;
  const match = val.match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  const num = parseFloat(match[0]);
  return Number.isFinite(num) ? num : null;
};

// Status badge styling
export const getTestStatusBadge = (status: string, isDark = false) => {
  const s = (status || "").toLowerCase().trim();
  if (isDark) {
    switch (s) {
      case "high":
        return "border-rose-500/30 bg-rose-500/10 text-rose-300";
      case "low":
        return "border-amber-500/30 bg-amber-500/10 text-amber-300";
      case "normal":
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
      default:
        return "border-white/10 bg-slate-800 text-slate-300";
    }
  }
  switch (s) {
    case "high":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "low":
      return "border-amber-200 bg-amber-50 text-amber-700";
    case "normal":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    default:
      return "border-slate-200 bg-slate-50 text-slate-700";
  }
};

export default function HealthTrendsView({
  mode,
  patientId,
  patientName,
  patientCode,
  onBack,
}: HealthTrendsViewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [groupedTests, setGroupedTests] = useState<GroupedTest[]>([]);
  const [selectedTestName, setSelectedTestName] = useState<string>("");
  const [filterQuery, setFilterQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"multi" | "all">("multi");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      // 1. Fetch documents based on mode
      const docsRes =
        mode === "doctor" && patientId
          ? await getPatientMedicalDocuments(patientId)
          : await getMyMedicalDocuments();

      const allDocs: MedicalDocument[] = docsRes.data || [];

      // 2. Filter completed documents
      const completedDocs = allDocs.filter(
        (doc) => (doc.processingStatus || "").toLowerCase() === "completed"
      );

      if (completedDocs.length === 0) {
        setGroupedTests([]);
        setLoading(false);
        return;
      }

      // 3. Concurrently fetch medical test results for each completed document
      const docResultsPromises = completedDocs.map(async (doc) => {
        try {
          const res = await getMedicalTestResults(doc.medicalDocumentId);
          return {
            doc,
            tests: res.data || [],
          };
        } catch {
          return {
            doc,
            tests: [],
          };
        }
      });

      const docResults = await Promise.all(docResultsPromises);

      // 4. De-duplicate by unique MedicalTestResultId across all documents
      const seenResultIds = new Set<number>();
      const allMeasurements: EnrichedMeasurement[] = [];

      for (const item of docResults) {
        for (const test of item.tests) {
          if (!test.medicalTestResultId || seenResultIds.has(test.medicalTestResultId)) {
            continue;
          }
          seenResultIds.add(test.medicalTestResultId);

          if (!test.testName || !test.testName.trim()) {
            continue;
          }

          const rawDate = item.doc.uploadedAt
            ? new Date(item.doc.uploadedAt).getTime()
            : 0;

          allMeasurements.push({
            id: test.medicalTestResultId,
            testName: test.testName.trim(),
            resultValue: test.resultValue,
            numericValue: parseNumericValue(test.resultValue),
            unit: test.unit || null,
            referenceRange: test.referenceRange || null,
            status: test.status || "Unknown",
            documentId: item.doc.medicalDocumentId,
            documentName: item.doc.fileName,
            documentDate: item.doc.uploadedAt,
            rawDate: Number.isNaN(rawDate) ? 0 : rawDate,
          });
        }
      }

      // 5. Group by Test Name
      const map = new Map<string, EnrichedMeasurement[]>();
      for (const m of allMeasurements) {
        const key = m.testName;
        if (!map.has(key)) {
          map.set(key, []);
        }
        map.get(key)!.push(m);
      }

      // 6. Sort measurements chronologically (oldest -> newest) for each test
      const groups: GroupedTest[] = [];

      for (const [testName, list] of map.entries()) {
        // Chronological sort: oldest first
        list.sort((a, b) => a.rawDate - b.rawDate);

        const latestMeasurement = list[list.length - 1];
        const previousMeasurement =
          list.length >= 2 ? list[list.length - 2] : undefined;

        let trendDirection: "increased" | "decreased" | "unchanged" | null = null;
        let changeValueText = "";
        let trendDirectionText = "";

        if (
          previousMeasurement &&
          latestMeasurement.numericValue !== null &&
          previousMeasurement.numericValue !== null
        ) {
          const diff = latestMeasurement.numericValue - previousMeasurement.numericValue;
          const unitStr = latestMeasurement.unit || previousMeasurement.unit || "";
          const diffFormatted = Math.abs(diff) >= 100
            ? Math.abs(diff).toFixed(0)
            : Math.abs(diff) >= 10
            ? Math.abs(diff).toFixed(1)
            : Math.abs(diff).toFixed(2).replace(/\.?0+$/, "");

          if (Math.abs(diff) < 0.00001) {
            trendDirection = "unchanged";
            changeValueText = `0 ${unitStr}`.trim();
            trendDirectionText = "→ No significant numerical change";
          } else if (diff > 0) {
            trendDirection = "increased";
            changeValueText = `+${diffFormatted} ${unitStr}`.trim();
            trendDirectionText = `↑ ${diffFormatted} ${unitStr}`.trim();
          } else {
            trendDirection = "decreased";
            changeValueText = `-${diffFormatted} ${unitStr}`.trim();
            trendDirectionText = `↓ ${diffFormatted} ${unitStr}`.trim();
          }
        }

        groups.push({
          testName,
          measurements: list,
          latestMeasurement,
          previousMeasurement,
          hasMultipleMeasurements: list.length > 1,
          unit: latestMeasurement.unit || (previousMeasurement?.unit ?? null),
          referenceRange:
            latestMeasurement.referenceRange ||
            (previousMeasurement?.referenceRange ?? null),
          trendDirection,
          changeValueText,
          trendDirectionText,
        });
      }

      // Sort: multi-measurement tests first, then alphabetically
      groups.sort((a, b) => {
        if (a.hasMultipleMeasurements && !b.hasMultipleMeasurements) return -1;
        if (!a.hasMultipleMeasurements && b.hasMultipleMeasurements) return 1;
        return a.testName.localeCompare(b.testName);
      });

      setGroupedTests(groups);

      // Select first test with multiple measurements if available, else first test
      if (groups.length > 0) {
        const firstMulti = groups.find((g) => g.hasMultipleMeasurements);
        setSelectedTestName(firstMulti ? firstMulti.testName : groups[0].testName);
      }
    } catch (err: unknown) {
      console.error("Failed to load health trends:", err);
      setError("Unable to load health trends. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [mode, patientId]);

  // Tests with multiple measurements
  const multiMeasurementTests = useMemo(() => {
    return groupedTests.filter((g) => g.hasMultipleMeasurements);
  }, [groupedTests]);

  // Tests with single measurement
  const singleMeasurementTests = useMemo(() => {
    return groupedTests.filter((g) => !g.hasMultipleMeasurements);
  }, [groupedTests]);

  // Search filter
  const filteredTests = useMemo(() => {
    if (!filterQuery.trim()) return groupedTests;
    const q = filterQuery.toLowerCase();
    return groupedTests.filter((g) => g.testName.toLowerCase().includes(q));
  }, [groupedTests, filterQuery]);

  // Selected test group
  const selectedGroup = useMemo(() => {
    return (
      groupedTests.find((g) => g.testName === selectedTestName) ||
      groupedTests[0] ||
      null
    );
  }, [groupedTests, selectedTestName]);

  // Chart data points
  const chartPoints: TrendPoint[] = useMemo(() => {
    if (!selectedGroup) return [];
    return selectedGroup.measurements
      .filter((m) => m.numericValue !== null)
      .map((m) => ({
        id: m.id,
        date: m.documentDate,
        formattedDate: formatDate(m.documentDate),
        value: m.resultValue,
        numericValue: m.numericValue!,
        unit: m.unit,
        status: m.status,
        referenceRange: m.referenceRange,
        documentName: m.documentName,
      }));
  }, [selectedGroup]);

  const isDark = mode === "patient";

  return (
    <div className={`space-y-7 ${isDark ? "text-slate-100" : ""}`}>
      {/* Header Banner */}
      <section
        className={`rounded-2xl p-5 shadow-xs sm:p-6 ${
          isDark
            ? "border border-white/[0.08] bg-[#121622] shadow-xl"
            : "border border-slate-200/80 bg-white"
        }`}
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className={`mr-1 inline-flex items-center gap-1 rounded-lg p-1.5 text-xs font-semibold transition ${
                    isDark
                      ? "border border-white/10 bg-[#161B28] text-slate-300 hover:bg-[#1c2233]"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                  title="Back to patient"
                >
                  <ArrowLeft size={16} />
                </button>
              )}
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                  isDark
                    ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 glow-emerald-sm"
                    : "bg-indigo-50 text-indigo-700"
                }`}
              >
                <TrendingUp size={13} className={isDark ? "text-emerald-400" : "text-indigo-600"} />
                {mode === "doctor" ? "Clinical Health Trends" : "Health Trends & Multi-Report History"}
              </div>
            </div>

            <h1
              className={`mt-2 text-2xl font-bold tracking-tight sm:text-3xl ${
                isDark ? "text-white" : "text-slate-900"
              }`}
            >
              {mode === "doctor" && patientName ? `${patientName}'s Health Trends` : "Health Trends"}
            </h1>

            <p className={`mt-1 text-sm ${isDark ? "text-slate-400" : "text-slate-500"}`}>
              {mode === "doctor"
                ? `Analyze chronological laboratory results and test history for ${patientName || "patient"}${patientCode ? ` (${patientCode})` : ""}.`
                : "Track how your laboratory results have changed across multiple uploaded medical reports over time."}
            </p>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className={`inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-semibold transition md:self-auto cursor-pointer ${
              isDark
                ? "border border-white/10 bg-[#161B28] text-slate-200 shadow-lg hover:border-emerald-500/30 hover:bg-[#1a2131] hover:text-white disabled:opacity-50"
                : "border border-slate-200 bg-white text-slate-700 shadow-xs hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 disabled:opacity-50"
            }`}
          >
            <RefreshCw
              size={15}
              className={loading ? (isDark ? "animate-spin text-emerald-400" : "animate-spin text-indigo-600") : ""}
            />
            <span>Refresh Trends</span>
          </button>
        </div>
      </section>

      {/* Loading State */}
      {loading && (
        <div
          className={`flex flex-col items-center justify-center rounded-2xl p-12 text-center ${
            isDark
              ? "border border-white/[0.08] bg-[#121622] text-white shadow-xl"
              : "border border-slate-200 bg-white shadow-xs"
          }`}
        >
          <div
            className={`h-8 w-8 animate-spin rounded-full border-3 ${
              isDark ? "border-white/10 border-t-emerald-400" : "border-indigo-200 border-t-indigo-600"
            }`}
          />
          <p className={`mt-4 text-sm font-semibold ${isDark ? "text-white" : "text-slate-700"}`}>
            Loading health trends...
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Analyzing historical laboratory measurements from completed medical documents
          </p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          className={`rounded-2xl p-8 text-center ${
            isDark
              ? "border border-rose-500/30 bg-rose-950/20 text-rose-200 shadow-xl"
              : "border border-rose-200 bg-rose-50/70 shadow-xs"
          }`}
        >
          <AlertCircle size={32} className={`mx-auto ${isDark ? "text-rose-400" : "text-rose-600"}`} />
          <h2 className={`mt-3 text-base font-bold ${isDark ? "text-rose-300" : "text-rose-900"}`}>{error}</h2>
          <p className={`mt-1 text-xs ${isDark ? "text-rose-400" : "text-rose-700"}`}>
            Could not retrieve medical documents or test records.
          </p>
          <button
            type="button"
            onClick={loadData}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700"
          >
            <RefreshCw size={14} />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && groupedTests.length === 0 && (
        <div
          className={`rounded-2xl p-12 text-center ${
            isDark
              ? "border border-white/[0.08] bg-[#121622] text-white shadow-xl"
              : "border border-slate-200/80 bg-white shadow-xs"
          }`}
        >
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
              isDark ? "bg-[#161B28] text-emerald-400 border border-white/5" : "bg-indigo-50 text-indigo-600"
            }`}
          >
            <Activity size={28} />
          </div>
          <h2 className={`mt-4 text-base font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
            No health trend data available yet.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
            Upload laboratory reports to start tracking test results over time.
          </p>
        </div>
      )}

      {/* Main Content Area */}
      {!loading && !error && groupedTests.length > 0 && selectedGroup && (
        <div className="space-y-6">
          {/* =================================================================
              SECTION 1: AVAILABLE TRENDS (Cards Grid)
          ================================================================== */}
          <section
            className={`rounded-2xl p-5 shadow-xs sm:p-6 ${
              isDark
                ? "border border-white/[0.08] bg-[#121622] shadow-xl"
                : "border border-slate-200/80 bg-white"
            }`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                  Your Health Trends
                </h2>
                <p className={`mt-0.5 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Available Trends: Laboratory parameters with historical measurements across reports
                </p>
              </div>

              {/* View toggle if both multi and single measurement tests exist */}
              {multiMeasurementTests.length > 0 && singleMeasurementTests.length > 0 && (
                <div
                  className={`inline-flex rounded-xl p-1 text-xs font-semibold ${
                    isDark ? "border border-white/10 bg-[#0E121B]" : "border border-slate-200 bg-slate-50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveTab("multi")}
                    className={`rounded-lg px-3 py-1 transition ${
                      activeTab === "multi"
                        ? isDark
                          ? "bg-[#161B28] text-emerald-300 border border-emerald-500/20 shadow-sm"
                          : "bg-white text-indigo-700 shadow-2xs"
                        : isDark
                        ? "text-slate-400 hover:text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Multiple Reports ({multiMeasurementTests.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("all")}
                    className={`rounded-lg px-3 py-1 transition ${
                      activeTab === "all"
                        ? isDark
                          ? "bg-[#161B28] text-emerald-300 border border-emerald-500/20 shadow-sm"
                          : "bg-white text-indigo-700 shadow-2xs"
                        : isDark
                        ? "text-slate-400 hover:text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    All Tests ({groupedTests.length})
                  </button>
                </div>
              )}
            </div>

            {/* Available Trends Cards Grid */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {(activeTab === "multi" ? multiMeasurementTests : groupedTests).map((g) => {
                const isSelected = g.testName === selectedGroup.testName;
                return (
                  <button
                    key={g.testName}
                    type="button"
                    onClick={() => {
                      setSelectedTestName(g.testName);
                      // Smoothly scroll down to the trend chart
                      const el = document.getElementById("trend-detail-section");
                      if (el) {
                        el.scrollIntoView({ behavior: "smooth" });
                      }
                    }}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                      isSelected
                        ? isDark
                          ? "border-emerald-500/40 bg-[#161B28] shadow-lg ring-2 ring-emerald-500/20 glow-emerald-sm"
                          : "border-indigo-600 bg-indigo-50/50 shadow-xs ring-2 ring-indigo-500/20"
                        : isDark
                        ? "border-white/[0.06] bg-[#0E121B] hover:border-emerald-500/30 hover:bg-[#161B28]"
                        : "border-slate-200/90 bg-white hover:border-indigo-300 hover:bg-slate-50/70 hover:shadow-2xs"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className={`truncate text-sm font-bold ${isDark ? "text-white" : "text-slate-900"}`}
                          title={g.testName}
                        >
                          {g.testName}
                        </h3>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            g.hasMultipleMeasurements
                              ? isDark
                                ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                                : "bg-indigo-100 text-indigo-800 border border-indigo-200"
                              : isDark
                              ? "bg-white/5 text-slate-400"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {g.measurements.length}{" "}
                          {g.measurements.length === 1 ? "measurement" : "measurements"}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-baseline gap-1.5">
                        <span className={`text-lg font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                          {g.latestMeasurement.resultValue}
                        </span>
                        <span className={`text-xs font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                          {g.unit || ""}
                        </span>
                      </div>
                    </div>

                    <div
                      className={`mt-3 flex items-center justify-between border-t pt-2 text-[11px] ${
                        isDark ? "border-white/[0.06]" : "border-slate-100"
                      }`}
                    >
                      <span className="text-slate-400">
                        {formatDate(g.latestMeasurement.documentDate)}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.2 text-[10px] font-bold uppercase tracking-wider ${getTestStatusBadge(
                          g.latestMeasurement.status,
                          isDark
                        )}`}
                      >
                        {g.latestMeasurement.status}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeTab === "multi" && multiMeasurementTests.length === 0 && (
              <div
                className={`rounded-xl p-6 text-center text-xs ${
                  isDark
                    ? "border border-white/[0.06] bg-[#0E121B] text-slate-400"
                    : "border border-slate-200/80 bg-slate-50/70 text-slate-500"
                }`}
              >
                <p className={`font-semibold ${isDark ? "text-white" : "text-slate-700"}`}>
                  All recorded laboratory tests currently have single measurements.
                </p>
                <p className="mt-1">
                  Upload an additional laboratory report to see multi-report trend lines.
                </p>
              </div>
            )}
          </section>

          {/* =================================================================
              SECTION 2: TEST SELECTOR & SEARCH
          ================================================================== */}
          <section
            id="trend-detail-section"
            className={`rounded-2xl p-5 shadow-xs ${
              isDark
                ? "border border-white/[0.08] bg-[#121622] shadow-xl"
                : "border border-slate-200/80 bg-white"
            }`}
          >
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <label
                  htmlFor="testSelector"
                  className={`block text-xs font-bold uppercase tracking-wider ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Health Trend
                </label>
                <h3 className={`mt-0.5 text-base font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                  Select a test
                </h3>
                <p className="text-xs text-slate-400">
                  Choose from {groupedTests.length} extracted tests
                </p>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                {/* Search filter for test names */}
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search tests..."
                    value={filterQuery}
                    onChange={(e) => setFilterQuery(e.target.value)}
                    className={`w-full rounded-xl py-2 pl-9 pr-3 text-xs transition sm:w-48 ${
                      isDark
                        ? "border border-white/10 bg-[#0E121B] text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                        : "border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                    }`}
                  />
                </div>

                {/* Modern Test dropdown */}
                <select
                  id="testSelector"
                  value={selectedGroup.testName}
                  onChange={(e) => setSelectedTestName(e.target.value)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold shadow-2xs transition focus:outline-none ${
                    isDark
                      ? "border border-white/10 bg-[#0E121B] text-white focus:border-emerald-500"
                      : "border border-indigo-200 bg-white text-slate-800 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20"
                  }`}
                >
                  {filteredTests.map((g) => (
                    <option key={g.testName} value={g.testName}>
                      {g.testName} ({g.measurements.length}{" "}
                      {g.measurements.length === 1 ? "measurement" : "measurements"})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Test Chips */}
            <div
              className={`mt-4 flex flex-wrap gap-2 border-t pt-3 ${
                isDark ? "border-white/[0.06]" : "border-slate-100"
              }`}
            >
              {filteredTests.slice(0, 12).map((g) => {
                const isSelected = g.testName === selectedGroup.testName;
                return (
                  <button
                    key={g.testName}
                    type="button"
                    onClick={() => setSelectedTestName(g.testName)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      isSelected
                        ? isDark
                          ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md glow-emerald-sm"
                          : "bg-indigo-600 text-white shadow-2xs"
                        : isDark
                        ? "border border-white/10 bg-[#0E121B] text-slate-300 hover:border-emerald-500/30 hover:bg-[#161B28]"
                        : "border border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                  >
                    <span>{g.testName}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        isSelected
                          ? isDark
                            ? "bg-black/30 text-white"
                            : "bg-indigo-800 text-white"
                          : g.hasMultipleMeasurements
                          ? isDark
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-indigo-100 text-indigo-700"
                          : isDark
                          ? "bg-white/10 text-slate-400"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {g.measurements.length}
                    </span>
                  </button>
                );
              })}
              {filteredTests.length > 12 && (
                <span className="self-center text-xs text-slate-400">
                  +{filteredTests.length - 12} more
                </span>
              )}
            </div>
          </section>

          {/* =================================================================
              SECTION 3: METRIC SUMMARY CARDS (LATEST, PREVIOUS, CHANGE, STATUS)
          ================================================================== */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* 1. Latest Result Card */}
            <div
              className={`rounded-2xl p-5 shadow-xs ${
                isDark
                  ? "border border-white/[0.08] bg-[#121622] shadow-xl"
                  : "border border-slate-200/80 bg-white"
              }`}
            >
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Latest Result
              </p>
              <p
                className={`mt-2 text-2xl sm:text-3xl font-extrabold ${
                  isDark ? "text-white" : "text-slate-900"
                }`}
              >
                {selectedGroup.latestMeasurement.resultValue}{" "}
                <span className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  {selectedGroup.unit || ""}
                </span>
              </p>
              <div
                className={`mt-2 flex items-center justify-between text-xs ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                <span>Date:</span>
                <span className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-700"}`}>
                  {formatDate(selectedGroup.latestMeasurement.documentDate)}
                </span>
              </div>
            </div>

            {/* 2. Previous Result & Numerical Change Card */}
            <div
              className={`rounded-2xl p-5 shadow-xs ${
                isDark
                  ? "border border-white/[0.08] bg-[#121622] shadow-xl"
                  : "border border-slate-200/80 bg-white"
              }`}
            >
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Previous Result
              </p>
              {selectedGroup.previousMeasurement ? (
                <>
                  <p
                    className={`mt-2 text-2xl sm:text-3xl font-extrabold ${
                      isDark ? "text-slate-200" : "text-slate-700"
                    }`}
                  >
                    {selectedGroup.previousMeasurement.resultValue}{" "}
                    <span className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                      {selectedGroup.previousMeasurement.unit || selectedGroup.unit || ""}
                    </span>
                  </p>
                  <div
                    className={`mt-2 flex items-center justify-between text-xs ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    <span>Previous Date:</span>
                    <span className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-700"}`}>
                      {formatDate(selectedGroup.previousMeasurement.documentDate)}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-2 text-xl font-bold text-slate-400">
                    None
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    First recorded measurement
                  </p>
                </>
              )}
            </div>

            {/* 3. Numerical Change & Direction */}
            <div
              className={`rounded-2xl p-5 shadow-xs ${
                isDark
                  ? "border border-white/[0.08] bg-[#121622] shadow-xl"
                  : "border border-slate-200/80 bg-white"
              }`}
            >
              <p
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Change
              </p>
              {selectedGroup.previousMeasurement && selectedGroup.changeValueText ? (
                <div className="mt-2">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`text-2xl sm:text-3xl font-extrabold ${
                        isDark ? "text-white" : "text-slate-900"
                      }`}
                    >
                      {selectedGroup.changeValueText}
                    </span>
                  </div>
                  <div
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ${
                      isDark
                        ? "border border-white/10 bg-[#0E121B] text-slate-200"
                        : "border border-slate-200 bg-slate-50 text-slate-800"
                    }`}
                  >
                    {selectedGroup.trendDirection === "increased" && (
                      <ArrowUpRight size={15} className={isDark ? "text-emerald-400" : "text-indigo-600"} />
                    )}
                    {selectedGroup.trendDirection === "decreased" && (
                      <ArrowDownRight size={15} className={isDark ? "text-emerald-400" : "text-indigo-600"} />
                    )}
                    {selectedGroup.trendDirection === "unchanged" && (
                      <Minus size={15} className={isDark ? "text-slate-400" : "text-slate-500"} />
                    )}
                    <span>{selectedGroup.trendDirectionText}</span>
                  </div>
                </div>
              ) : (
                <div className="mt-2">
                  <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    Single recorded measurement
                  </p>
                  <p className="mt-2 text-[11px] text-slate-400">
                    Requires at least 2 measurements to calculate change
                  </p>
                </div>
              )}
            </div>

            {/* 4. Status & Reference Range */}
            <div
              className={`rounded-2xl p-5 shadow-xs ${
                isDark
                  ? "border border-white/[0.08] bg-[#121622] shadow-xl"
                  : "border border-slate-200/80 bg-white"
              }`}
            >
              <div className="flex items-center justify-between">
                <p
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  Status
                </p>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${getTestStatusBadge(
                    selectedGroup.latestMeasurement.status,
                    isDark
                  )}`}
                >
                  {selectedGroup.latestMeasurement.status}
                </span>
              </div>
              <div className="mt-3">
                <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>Reference Range:</p>
                <p className={`mt-0.5 text-sm font-bold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                  {selectedGroup.referenceRange && selectedGroup.referenceRange.trim()
                    ? selectedGroup.referenceRange
                    : "Reference range not available"}
                </p>
              </div>
            </div>
          </section>

          {/* =================================================================
              SECTION 4: VISUAL TREND CHART OR SINGLE MEASUREMENT NOTICE
          ================================================================== */}
          {selectedGroup.hasMultipleMeasurements && chartPoints.length >= 2 ? (
            <section>
              <HealthTrendsChart
                testName={selectedGroup.testName}
                unit={selectedGroup.unit}
                referenceRange={selectedGroup.referenceRange}
                points={chartPoints}
                isDark={isDark}
              />
            </section>
          ) : (
            <section
              className={`rounded-2xl p-8 text-center shadow-xs ${
                isDark
                  ? "border border-white/[0.08] bg-[#121622] shadow-xl"
                  : "border border-slate-200/80 bg-white"
              }`}
            >
              <div
                className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${
                  isDark ? "bg-amber-950/30 text-amber-400 border border-amber-500/20" : "bg-amber-50 text-amber-600"
                }`}
              >
                <Info size={24} />
              </div>

              <h3 className={`mt-4 text-base font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                {selectedGroup.testName}
              </h3>

              <div
                className={`mx-auto mt-4 max-w-md rounded-xl p-5 text-left ${
                  isDark
                    ? "border border-white/10 bg-[#0E121B]"
                    : "border border-slate-200/80 bg-slate-50/70"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      isDark ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    Latest Result
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${getTestStatusBadge(
                      selectedGroup.latestMeasurement.status,
                      isDark
                    )}`}
                  >
                    {selectedGroup.latestMeasurement.status}
                  </span>
                </div>

                <div className="mt-2 flex items-baseline gap-2">
                  <span className={`text-2xl font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                    {selectedGroup.latestMeasurement.resultValue}
                  </span>
                  <span className={`text-sm font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    {selectedGroup.unit || ""}
                  </span>
                </div>

                <div
                  className={`mt-3 flex items-center justify-between border-t pt-2.5 text-xs ${
                    isDark ? "border-white/[0.06] text-slate-400" : "border-slate-200/60 text-slate-600"
                  }`}
                >
                  <span>Date:</span>
                  <span className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                    {formatDate(selectedGroup.latestMeasurement.documentDate)}
                  </span>
                </div>

                <div
                  className={`mt-1.5 flex items-center justify-between text-xs ${
                    isDark ? "border-white/[0.06] text-slate-400" : "text-slate-600"
                  }`}
                >
                  <span>Reference Range:</span>
                  <span className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                    {selectedGroup.referenceRange && selectedGroup.referenceRange.trim()
                      ? selectedGroup.referenceRange
                      : "Reference range not available"}
                  </span>
                </div>

                <div
                  className={`mt-1.5 flex items-center justify-between text-xs ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  <span>Report File:</span>
                  <span
                    className={`max-w-[200px] truncate font-medium ${
                      isDark ? "text-slate-300" : "text-slate-700"
                    }`}
                    title={selectedGroup.latestMeasurement.documentName}
                  >
                    {selectedGroup.latestMeasurement.documentName}
                  </span>
                </div>
              </div>

              <p
                className={`mx-auto mt-5 max-w-lg text-xs leading-relaxed font-medium rounded-xl p-3.5 ${
                  isDark
                    ? "text-amber-300 bg-amber-950/20 border border-amber-500/30"
                    : "text-amber-800 bg-amber-50/70 border border-amber-200/70"
                }`}
              >
                Only one measurement is available. Upload another report containing this test to view its history.
              </p>
            </section>
          )}

          {/* =================================================================
              SECTION 5: HISTORICAL MEASUREMENTS TABLE
          ================================================================== */}
          <section
            className={`rounded-2xl p-5 shadow-xs sm:p-6 ${
              isDark
                ? "border border-white/[0.08] bg-[#121622] shadow-xl"
                : "border border-slate-200/80 bg-white"
            }`}
          >
            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <div>
                <h3 className={`text-base font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                  Recorded Measurements ({selectedGroup.measurements.length})
                </h3>
                <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                  Detailed chronological breakdown of all extracted values for {selectedGroup.testName}
                </p>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className={`border-b font-semibold ${
                      isDark
                        ? "border-white/[0.08] bg-[#161B28] text-slate-400"
                        : "border-slate-200 bg-slate-50/70 text-slate-600"
                    }`}
                  >
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Result Value</th>
                    <th className="py-3 px-4">Unit</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Reference Range</th>
                    <th className="py-3 px-4">Report File</th>
                  </tr>
                </thead>
                <tbody
                  className={`divide-y ${
                    isDark ? "divide-white/[0.06] bg-[#0E121B]" : "divide-slate-100"
                  }`}
                >
                  {selectedGroup.measurements.map((m, idx) => (
                    <tr
                      key={m.id}
                      className={`transition ${
                        isDark ? "hover:bg-white/[0.02]" : "hover:bg-slate-50/80"
                      } ${
                        idx === selectedGroup.measurements.length - 1
                          ? isDark
                            ? "bg-emerald-500/[0.06]"
                            : "bg-indigo-50/20"
                          : ""
                      }`}
                    >
                      <td className={`py-3 px-4 font-semibold ${isDark ? "text-slate-200" : "text-slate-900"}`}>
                        {formatDate(m.documentDate)}
                        {idx === selectedGroup.measurements.length - 1 && (
                          <span
                            className={`ml-2 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                              isDark
                                ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                                : "bg-indigo-100 text-indigo-700"
                            }`}
                          >
                            Latest
                          </span>
                        )}
                      </td>
                      <td className={`py-3 px-4 font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                        {m.resultValue}
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {m.unit || "—"}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${getTestStatusBadge(
                            m.status,
                            isDark
                          )}`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className={`py-3 px-4 ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                        {m.referenceRange && m.referenceRange.trim()
                          ? m.referenceRange
                          : "Reference range not available"}
                      </td>
                      <td
                        className={`py-3 px-4 max-w-xs truncate ${isDark ? "text-slate-400" : "text-slate-500"}`}
                        title={m.documentName}
                      >
                        {m.documentName}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              className={`mt-4 flex items-center gap-2 border-t pt-3 text-xs ${
                isDark ? "border-white/[0.06] text-slate-400" : "border-slate-100 text-slate-500"
              }`}
            >
              <Info size={14} className="shrink-0 text-slate-400" />
              <span>
                Measurements are extracted directly from your verified diagnostic documents. Values are not modified.
              </span>
            </div>
          </section>

          {/* =================================================================
              SECTION 6: CLINICAL NOTICE
          ================================================================== */}
          <section
            className={`rounded-xl p-4 text-xs ${
              isDark
                ? "border border-white/[0.06] bg-[#161B28] text-slate-400"
                : "border border-slate-200/80 bg-slate-50/80 text-slate-600"
            }`}
          >
            <p>
              <strong className={isDark ? "text-slate-200" : "text-slate-700"}>Clinical Notice:</strong> Visual trends display numerical movements over time and are provided solely to help organize medical records. This is not a diagnosis, treatment recommendation, or disease prediction. Always consult your qualified healthcare provider to interpret laboratory results in clinical context.
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
