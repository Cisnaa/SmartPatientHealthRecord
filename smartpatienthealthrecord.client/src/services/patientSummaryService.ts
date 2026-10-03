import type { MedicalRecord } from "./medicalRecordService";
import type { MedicalDocument, MedicalTestResult, MedicalSummary } from "./medicalDocumentService";

export interface ProcessedDocumentInfo {
  medicalDocumentId: number;
  fileName: string;
  fileType: string;
  uploadedAt: string;
  processingStatus: string;
  isReliable: boolean;
  testCount: number;
  normalCount: number;
  highCount: number;
  lowCount: number;
  unknownCount: number;
  tests: MedicalTestResult[];
  summaryText: string;
}

export interface PatientLevelHealthSummary {
  consultationCount: number;
  documentCount: number;
  reliableDocumentCount: number;
  unreliableDocumentCount: number;
  totalTests: number;
  normalTests: number;
  highTests: number;
  lowTests: number;
  unknownTests: number;
  abnormalCount: number;
  abnormalResults: string[];
  hasQualityIssues: boolean;
  qualityNotice: string;
  dashboardSummary: string;
  overallSummary: string;
  consultations: MedicalRecord[];
  documentBreakdowns: ProcessedDocumentInfo[];
  reliableTestResults: MedicalTestResult[];
}

export interface DocumentFetchResult {
  doc: MedicalDocument;
  tests: MedicalTestResult[];
  summary: MedicalSummary | null;
}

/**
 * Normalizes clinical diagnosis names for fluid clinical narrative phrasing.
 */
function cleanDiagnosis(diag: string): string {
  let cleaned = diag.trim();
  if (/^routine\b/i.test(cleaned)) {
    return cleaned.replace(/\s+Evaluation$/i, " evaluation").toLowerCase().replace(/\bcbc\b/i, "CBC");
  }
  cleaned = cleaned.replace(/\s+Evaluation$/i, "").trim();
  if (cleaned.includes("/")) {
    const parts = cleaned.split("/").map((p) => p.trim());
    cleaned =
      parts.find(
        (p) =>
          p.toLowerCase().includes("illness") ||
          p.toLowerCase().includes("function") ||
          p.toLowerCase().includes("examination")
      ) || parts[0];
  }
  return cleaned.toLowerCase();
}

/**
 * Extracts key clinical symptoms from recorded symptom strings without redundant filler.
 */
function extractKeySymptoms(symptomsList: string[]): string {
  if (symptomsList.length === 1 && symptomsList[0].trim().length < 60) {
    // If a single short symptom phrase like "fatigue and general weakness", return directly
    return symptomsList[0].trim().replace(/\.$/, "").toLowerCase();
  }

  const words: string[] = [];
  symptomsList.forEach((sym) => {
    const parts = sym.split(/[,;]|\band\b|\./i).map((s) => s.trim().toLowerCase());
    parts.forEach((p) => {
      const clean = p
        .replace(/^(reported|noted|with|occasional|general|mild|severe)\s+/i, "")
        .replace(/\s+and\s+difficulty.*$/i, "")
        .trim();
      if (clean && clean.length > 2 && !words.includes(clean)) {
        words.push(clean);
      }
    });
  });

  if (words.length === 0) return "";
  if (words.length === 1) return words[0];
  if (words.length === 2) return `${words[0]} and ${words[1]}`;
  const top = words.slice(0, 3);
  return `${top.slice(0, -1).join(", ")}, and ${top[top.length - 1]}`;
}

/**
 * Detects report category from structured tests and file names for clinical context.
 */
function detectReportType(tests: MedicalTestResult[], fileName: string): string {
  const testNames = tests.map((t) => (t.testName || "").toLowerCase());
  const fn = (fileName || "").toLowerCase();

  const isCbc =
    fn.includes("cbc") ||
    fn.includes("hemogram") ||
    testNames.some(
      (n) =>
        n.includes("wbc") ||
        n.includes("rbc") ||
        n.includes("hemoglobin") ||
        n.includes("eosinophil") ||
        n.includes("platelet")
    );

  if (isCbc) return "CBC report";

  const isThyroid =
    fn.includes("thyroid") ||
    testNames.some(
      (n) =>
        n.includes("t3") ||
        n.includes("t4") ||
        n.includes("tsh") ||
        n.includes("thyroxine") ||
        n.includes("triiodothyronine")
    );

  if (isThyroid) return "thyroid report";

  const isLipid =
    fn.includes("lipid") ||
    testNames.some(
      (n) =>
        n.includes("cholesterol") ||
        n.includes("triglyceride") ||
        n.includes("hdl") ||
        n.includes("ldl")
    );

  if (isLipid) return "lipid profile report";

  const isMetabolic =
    fn.includes("metabolic") ||
    fn.includes("lft") ||
    fn.includes("kft") ||
    testNames.some(
      (n) =>
        n.includes("glucose") ||
        n.includes("creatinine") ||
        n.includes("bilirubin") ||
        n.includes("sgpt") ||
        n.includes("sgot")
    );

  if (isMetabolic) return "metabolic laboratory report";

  return "diagnostic laboratory report";
}

/**
 * Builds a patient-level, quality-aware health summary combining:
 * 1. Consultation Records (getMyMedicalRecords)
 * 2. Medical Documents / Reports (getMyMedicalDocuments)
 * 3. Reliable Structured Medical Test Results (getMedicalTestResults)
 * 4. Existing Medical Document Summaries (getMedicalSummary)
 *
 * The summary narrative prioritizes WHAT the records say (clinical findings,
 * context, and laboratory findings) rather than statistical record counts.
 */
export function generatePatientLevelSummary(
  records: MedicalRecord[],
  documents: MedicalDocument[],
  perDocData: DocumentFetchResult[]
): PatientLevelHealthSummary {
  // Sort records newest first
  const sortedRecords = [...records].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const processedDocs: ProcessedDocumentInfo[] = [];
  const testMap = new Map<number, MedicalTestResult>();
  let unreliableDocCount = 0;
  let reliableDocCount = 0;

  // Process completed documents and assess reliability
  for (const item of perDocData) {
    const doc = item.doc;
    const tests = Array.isArray(item.tests) ? item.tests : [];
    const status = (doc.processingStatus || "").toLowerCase();

    const isCompleted = status === "completed";
    const hasStructuredTests = tests.length > 0;
    const isReliable = isCompleted && hasStructuredTests;

    if (isReliable) {
      reliableDocCount++;
      tests.forEach((t) => {
        if (t.medicalTestResultId && !testMap.has(t.medicalTestResultId)) {
          testMap.set(t.medicalTestResultId, t);
        }
      });
    } else {
      unreliableDocCount++;
    }

    const normal = tests.filter((t) => (t.status || "").toLowerCase() === "normal").length;
    const high = tests.filter((t) => (t.status || "").toLowerCase() === "high").length;
    const low = tests.filter((t) => (t.status || "").toLowerCase() === "low").length;
    const unknown = tests.length - (normal + high + low);

    processedDocs.push({
      medicalDocumentId: doc.medicalDocumentId,
      fileName: doc.fileName,
      fileType: doc.fileType,
      uploadedAt: doc.uploadedAt,
      processingStatus: doc.processingStatus,
      isReliable,
      testCount: tests.length,
      normalCount: normal,
      highCount: high,
      lowCount: low,
      unknownCount: unknown,
      tests,
      summaryText: item.summary?.summary || (isReliable ? "Structured diagnostic report processed." : "Structured test extraction unavailable."),
    });
  }

  // Count any uploaded documents that were not completed as unextracted/unreliable
  const pendingOrFailedDocs = documents.filter((d) => {
    const s = (d.processingStatus || "").toLowerCase();
    return s !== "completed";
  });
  unreliableDocCount += pendingOrFailedDocs.length;

  const reliableTestResults = Array.from(testMap.values());
  const totalTests = reliableTestResults.length;
  const normalTests = reliableTestResults.filter(
    (t) => (t.status || "").toLowerCase() === "normal"
  ).length;
  const highTests = reliableTestResults.filter(
    (t) => (t.status || "").toLowerCase() === "high"
  ).length;
  const lowTests = reliableTestResults.filter(
    (t) => (t.status || "").toLowerCase() === "low"
  ).length;
  const unknownTests = totalTests - (normalTests + highTests + lowTests);

  const abnormalTests = reliableTestResults.filter((t) => {
    const s = (t.status || "").toLowerCase();
    return s === "high" || s === "low";
  });
  const abnormalCount = abnormalTests.length;

  const abnormalResultsFormatted: string[] = [];
  abnormalTests.forEach((t) => {
    const statusLabel = (t.status || "").trim();
    const rangeText = t.referenceRange ? `, reference range: ${t.referenceRange}` : "";
    const line = `${t.testName}: ${t.resultValue}${t.unit ? " " + t.unit : ""} (${statusLabel})${rangeText}`;
    if (!abnormalResultsFormatted.includes(line)) {
      abnormalResultsFormatted.push(line);
    }
  });

  const hasQualityIssues = unreliableDocCount > 0;
  const qualityNotice = hasQualityIssues
    ? "Some uploaded report information could not be reliably extracted."
    : "";

  // =========================================================================
  // DYNAMIC NARRATIVE SUMMARY GENERATION (Patient-Level Medical Content)
  // Focuses on WHAT the records say (clinical findings, context, test results)
  // rather than statistical record counts. Strictly descriptive, NO disease inference.
  // =========================================================================

  const recordCount = sortedRecords.length;
  const docCount = documents.length;
  const dashboardSentences: string[] = [];

  // -------------------------------------------------------------------------
  // Priority 1: Consultation Information (Diagnosis + Symptoms)
  // -------------------------------------------------------------------------
  if (recordCount > 0) {
    const uniqueDiagnoses = Array.from(
      new Set(
        sortedRecords
          .map((r) => r.diagnosis?.trim())
          .filter((d): d is string => Boolean(d && d.length > 0))
      )
    );

    const allSymptoms = sortedRecords
      .map((r) => r.symptoms?.trim())
      .filter((s): s is string => Boolean(s && s.length > 0));

    const keySymptoms = extractKeySymptoms(allSymptoms);

    if (uniqueDiagnoses.length === 1) {
      const diagClean = cleanDiagnosis(uniqueDiagnoses[0]);
      const verb =
        diagClean.startsWith("routine") ||
        diagClean.includes("evaluation") ||
        diagClean.includes("examination")
          ? `a ${diagClean}`
          : `an evaluation for ${diagClean}`;

      if (keySymptoms) {
        dashboardSentences.push(
          `The consultation record documents ${verb} for ${keySymptoms}.`
        );
      } else {
        dashboardSentences.push(`The consultation record documents ${verb}.`);
      }
    } else if (uniqueDiagnoses.length > 1) {
      const diagCleanList = uniqueDiagnoses.slice(0, 2).map((d) => cleanDiagnosis(d));
      const diagPhrase = `evaluations for ${diagCleanList.join(" and ")}`;

      if (keySymptoms) {
        dashboardSentences.push(
          `The consultation records document ${diagPhrase}, with reported symptoms including ${keySymptoms}.`
        );
      } else {
        dashboardSentences.push(`The consultation records document ${diagPhrase}.`);
      }
    } else if (keySymptoms) {
      dashboardSentences.push(
        `The consultation record documents an evaluation for ${keySymptoms}.`
      );
    }
  }

  // -------------------------------------------------------------------------
  // Priority 2: Reliable Medical Report Information
  // -------------------------------------------------------------------------
  const primaryReportDoc = processedDocs.find((d) => d.isReliable) || processedDocs[0];
  const reportType = detectReportType(
    reliableTestResults,
    primaryReportDoc?.fileName || ""
  );

  if (totalTests > 0) {
    if (abnormalCount === 0) {
      dashboardSentences.push(
        `The available ${reportType} shows that the extracted test results are within the provided reference ranges.`
      );
    } else if (normalTests > 0) {
      dashboardSentences.push(
        `The processed ${reportType} contains ${totalTests} extracted test results, with most values within the provided reference ranges.`
      );
    } else {
      dashboardSentences.push(
        `The extracted test results in the available ${reportType} are outside the provided reference ranges.`
      );
    }
  } else if (docCount > 0 && recordCount > 0) {
    dashboardSentences.push(
      "No reliable detailed laboratory findings are currently available from the uploaded report."
    );
  } else if (docCount > 0) {
    dashboardSentences.push(
      "Detailed laboratory test parameters are not currently available from the uploaded reports."
    );
  }

  // -------------------------------------------------------------------------
  // Priority 3: Important Abnormal Findings (if any)
  // -------------------------------------------------------------------------
  if (abnormalCount === 1) {
    const ab = abnormalTests[0];
    const dir = (ab.status || "").toLowerCase() === "low" ? "below" : "above";
    const verb =
      ab.testName.toLowerCase().endsWith("s") && !ab.testName.toLowerCase().endsWith("is")
        ? "are"
        : "is";
    const unitStr = ab.unit ? " " + ab.unit : "";
    const refStr = ab.referenceRange ? ` (reference: ${ab.referenceRange})` : "";
    dashboardSentences.push(
      `${ab.testName} ${verb} ${dir} the provided reference range at ${ab.resultValue}${unitStr}${refStr}.`
    );
  } else if (abnormalCount > 1) {
    const topAbnormals = abnormalTests.slice(0, 2).map((ab) => {
      const dir =
        (ab.status || "").toLowerCase() === "low"
          ? "below reference range"
          : "above reference range";
      const unitStr = ab.unit ? " " + ab.unit : "";
      return `${ab.testName} (${ab.resultValue}${unitStr}, ${dir})`;
    });
    dashboardSentences.push(
      `Parameters outside provided reference ranges include ${topAbnormals.join(" and ")}.`
    );
  }

  // -------------------------------------------------------------------------
  // Priority 4: Data Quality Notice (if an uploaded report was unreliable)
  // -------------------------------------------------------------------------
  if (hasQualityIssues && docCount > 0) {
    dashboardSentences.push(
      "Some information from an uploaded report could not be reliably extracted."
    );
  }

  // Fallback if neither consultations nor reports exist
  if (dashboardSentences.length === 0) {
    dashboardSentences.push(
      "No clinical consultation records or processed laboratory reports are currently available."
    );
  }

  const dashboardSummary = dashboardSentences.join(" ");

  // Full detailed overview for Full Summary modal / page
  const detailedOverviewSentences: string[] = [dashboardSummary];
  if (sortedRecords.length > 0) {
    const clinicalNotes = Array.from(
      new Set(
        sortedRecords
          .map((r) => r.notes?.trim())
          .filter((n): n is string => Boolean(n && n.length > 0))
      )
    );
    if (clinicalNotes.length > 0) {
      const noteSample = clinicalNotes[0];
      if (noteSample.length <= 250) {
        detailedOverviewSentences.push(`Clinical review note: ${noteSample}`);
      }
    }
  }

  const overallSummary = detailedOverviewSentences.join("\n\n");

  return {
    consultationCount: recordCount,
    documentCount: docCount,
    reliableDocumentCount: reliableDocCount,
    unreliableDocumentCount: unreliableDocCount,
    totalTests,
    normalTests,
    highTests,
    lowTests,
    unknownTests,
    abnormalCount,
    abnormalResults: abnormalResultsFormatted,
    hasQualityIssues,
    qualityNotice,
    dashboardSummary,
    overallSummary,
    consultations: sortedRecords,
    documentBreakdowns: processedDocs,
    reliableTestResults,
  };
}
