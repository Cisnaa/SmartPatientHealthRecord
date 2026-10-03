import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { PatientProfile } from "../types/auth";
import type { MedicalRecord } from "../services/medicalRecordService";
import type { MedicalDocument, MedicalTestResult } from "../services/medicalDocumentService";
import type { PatientLevelHealthSummary } from "../services/patientSummaryService";
import type { GroupedTest } from "../components/HealthTrendsView";

export interface HealthSummaryPdfData {
  patient: PatientProfile;
  records: MedicalRecord[];
  documents: MedicalDocument[];
  testResults: MedicalTestResult[];
  summary?: PatientLevelHealthSummary | null;
  trends?: GroupedTest[];
}

function parseNumeric(val?: string | null): number | null {
  if (!val) return null;
  const match = val.match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  const n = parseFloat(match[0]);
  return Number.isNaN(n) ? null : n;
}

function calculateTrends(documents: MedicalDocument[], testResults: MedicalTestResult[]): GroupedTest[] {
  const docMap = new Map<number, MedicalDocument>();
  documents.forEach((d) => docMap.set(d.medicalDocumentId, d));

  const map = new Map<string, any[]>();
  testResults.forEach((t) => {
    if (!t.testName || !t.testName.trim()) return;
    const doc = docMap.get(t.medicalDocumentId);
    const rawDate = doc?.uploadedAt ? new Date(doc.uploadedAt).getTime() : 0;
    const entry = {
      testName: t.testName.trim(),
      resultValue: t.resultValue,
      numericValue: parseNumeric(t.resultValue),
      unit: t.unit || null,
      referenceRange: t.referenceRange || null,
      status: t.status || "Unknown",
      documentDate: doc?.uploadedAt || null,
      rawDate: Number.isNaN(rawDate) ? 0 : rawDate,
    };
    if (!map.has(entry.testName)) {
      map.set(entry.testName, []);
    }
    map.get(entry.testName)!.push(entry);
  });

  const groups: GroupedTest[] = [];
  for (const [testName, list] of map.entries()) {
    list.sort((a, b) => a.rawDate - b.rawDate);
    const latest = list[list.length - 1];
    const prev = list.length >= 2 ? list[list.length - 2] : undefined;
    let changeValueText = "";
    if (prev && latest.numericValue !== null && prev.numericValue !== null) {
      const diff = latest.numericValue - prev.numericValue;
      const unit = latest.unit || prev.unit || "";
      const diffFmt = Math.abs(diff) >= 10 ? Math.abs(diff).toFixed(1) : Math.abs(diff).toFixed(2);
      changeValueText = diff === 0 ? "0" : diff > 0 ? `+${diffFmt} ${unit}` : `-${diffFmt} ${unit}`;
    }
    groups.push({
      testName,
      measurements: list,
      latestMeasurement: latest,
      previousMeasurement: prev,
      hasMultipleMeasurements: list.length > 1,
      unit: latest.unit,
      referenceRange: latest.referenceRange,
      trendDirection: null,
      changeValueText: changeValueText.trim(),
      trendDirectionText: "",
    });
  }
  return groups;
}

export function generateHealthSummaryPdf(data: HealthSummaryPdfData | PatientProfile): void {
  const patient: PatientProfile =
    (data as HealthSummaryPdfData)?.patient || (data as PatientProfile);
  const records = (data as HealthSummaryPdfData)?.records || [];
  const documents = (data as HealthSummaryPdfData)?.documents || [];
  const testResults = (data as HealthSummaryPdfData)?.testResults || [];
  const summary = (data as HealthSummaryPdfData)?.summary || null;
  const trends = (data as HealthSummaryPdfData)?.trends;

  if (!patient) {
    console.error("generateHealthSummaryPdf: No patient provided.");
    return;
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;

  let currentY = margin;

  // Colors
  const primaryColor: [number, number, number] = [30, 41, 59]; // slate-800
  const brandIndigo: [number, number, number] = [67, 56, 202]; // indigo-700
  const textMuted: [number, number, number] = [100, 116, 139]; // slate-500
  const borderGray: [number, number, number] = [226, 232, 240]; // slate-200

  // --------------------------------------------------------------------------
  // HEADER
  // --------------------------------------------------------------------------
  doc.setFillColor(...brandIndigo);
  doc.rect(margin, currentY, contentWidth, 5, "F");
  currentY += 18;

  // Header Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.setTextColor(...primaryColor);
  doc.text("MEDIREGISTER", margin, currentY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...textMuted);
  const nowStr = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  doc.text(`Generated: ${nowStr}`, pageWidth - margin, currentY, { align: "right" });

  currentY += 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...brandIndigo);
  doc.text("Patient Health Summary", margin, currentY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...textMuted);
  doc.text("Smart Patient Health Record Intelligence Platform", pageWidth - margin, currentY, { align: "right" });

  currentY += 12;
  doc.setDrawColor(...borderGray);
  doc.setLineWidth(0.8);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 16;

  // Helper to check page break
  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > pageHeight - 50) {
      doc.addPage();
      currentY = margin + 15;
    }
  };

  // Helper for Section Titles
  const addSectionHeader = (title: string) => {
    checkPageBreak(35);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...brandIndigo);
    doc.text(title.toUpperCase(), margin, currentY);
    currentY += 4;
    doc.setDrawColor(...borderGray);
    doc.setLineWidth(0.6);
    doc.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 12;
  };

  // --------------------------------------------------------------------------
  // 1. PATIENT INFORMATION
  // --------------------------------------------------------------------------
  addSectionHeader("Patient Information");

  const patientRows: [string, string][] = [];
  if (patient.fullName) patientRows.push(["Full Name", patient.fullName]);
  if (patient.patientCode) patientRows.push(["Patient ID", patient.patientCode]);
  if (patient.dob) {
    const d = new Date(patient.dob);
    patientRows.push(["Date of Birth", isNaN(d.getTime()) ? patient.dob : d.toLocaleDateString("en-US", { dateStyle: "medium" })]);
  }
  if (patient.gender) patientRows.push(["Gender", patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)]);
  if (patient.bloodGroup) patientRows.push(["Blood Group", patient.bloodGroup]);
  if (patient.phone) patientRows.push(["Phone", patient.phone]);

  autoTable(doc, {
    startY: currentY,
    margin: { left: margin, right: margin },
    theme: "plain",
    styles: { fontSize: 9, cellPadding: 3, textColor: primaryColor },
    columnStyles: {
      0: { fontStyle: "bold", textColor: textMuted, cellWidth: 100 },
      1: { fontStyle: "normal", textColor: primaryColor, cellWidth: 160 },
      2: { fontStyle: "bold", textColor: textMuted, cellWidth: 100 },
      3: { fontStyle: "normal", textColor: primaryColor, cellWidth: 160 },
    },
    body: [
      [
        patientRows[0]?.[0] || "", patientRows[0]?.[1] || "",
        patientRows[1]?.[0] || "", patientRows[1]?.[1] || "",
      ],
      [
        patientRows[2]?.[0] || "", patientRows[2]?.[1] || "",
        patientRows[3]?.[0] || "", patientRows[3]?.[1] || "",
      ],
      [
        patientRows[4]?.[0] || "", patientRows[4]?.[1] || "",
        patientRows[5]?.[0] || "", patientRows[5]?.[1] || "",
      ],
    ].filter((row) => row[0] || row[2]),
  });

  currentY = (doc as any).lastAutoTable.finalY + 16;

  // --------------------------------------------------------------------------
  // 2. AI HEALTH SUMMARY (if available)
  // --------------------------------------------------------------------------
  if (summary && (summary.overallSummary || summary.dashboardSummary)) {
    addSectionHeader("AI Health Summary");

    const summaryText = summary.overallSummary || summary.dashboardSummary;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...primaryColor);

    const splitText = doc.splitTextToSize(summaryText, contentWidth - 16);
    const boxHeight = splitText.length * 12 + 16;
    checkPageBreak(boxHeight + 10);

    doc.setFillColor(248, 250, 252); // slate-50
    doc.setDrawColor(...borderGray);
    doc.roundedRect(margin, currentY, contentWidth, boxHeight, 4, 4, "FD");

    doc.text(splitText, margin + 8, currentY + 12);
    currentY += boxHeight + 16;
  }

  // --------------------------------------------------------------------------
  // 3. ABNORMAL RESULTS (Results Outside Provided Reference Range)
  // --------------------------------------------------------------------------
  addSectionHeader("Results Outside Provided Reference Range");

  const abnormalList = testResults.filter(
    (t) =>
      (t.status || "").toLowerCase() === "high" ||
      (t.status || "").toLowerCase() === "low"
  );

  if (abnormalList.length > 0) {
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [["Test Name", "Result", "Unit", "Reference Range", "Status"]],
      body: abnormalList.map((t) => [
        t.testName,
        t.resultValue,
        t.unit || "—",
        t.referenceRange || "—",
        t.status.toUpperCase(),
      ]),
      theme: "striped",
      headStyles: {
        fillColor: [225, 29, 72], // rose-600
        textColor: 255,
        fontStyle: "bold",
        fontSize: 8.5,
      },
      styles: { fontSize: 8.5, cellPadding: 4, textColor: primaryColor },
      columnStyles: {
        4: { fontStyle: "bold", textColor: [190, 18, 60] },
      },
    });
    currentY = (doc as any).lastAutoTable.finalY + 16;
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(...textMuted);
    doc.text("No results outside the provided reference ranges were recorded.", margin, currentY);
    currentY += 18;
  }

  // --------------------------------------------------------------------------
  // 4. LABORATORY TEST RESULTS
  // --------------------------------------------------------------------------
  addSectionHeader("Laboratory Results");

  if (testResults.length > 0) {
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [["Test Parameter", "Result Value", "Unit", "Reference Range", "Status"]],
      body: testResults.map((t) => [
        t.testName,
        t.resultValue,
        t.unit || "—",
        t.referenceRange || "—",
        t.status || "Normal",
      ]),
      theme: "grid",
      headStyles: {
        fillColor: brandIndigo,
        textColor: 255,
        fontStyle: "bold",
        fontSize: 8.5,
      },
      styles: { fontSize: 8, cellPadding: 3.5, textColor: primaryColor },
      didParseCell: (hookData) => {
        if (hookData.section === "body" && hookData.column.index === 4) {
          const val = String(hookData.cell.raw || "").toLowerCase();
          if (val === "high" || val === "low") {
            hookData.cell.styles.textColor = [190, 18, 60];
            hookData.cell.styles.fontStyle = "bold";
          } else if (val === "normal") {
            hookData.cell.styles.textColor = [5, 150, 105];
          }
        }
      },
    });
    currentY = (doc as any).lastAutoTable.finalY + 16;
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(...textMuted);
    doc.text("No structured laboratory test results available.", margin, currentY);
    currentY += 18;
  }

  // --------------------------------------------------------------------------
  // 5. HEALTH TRENDS (Multi-Report History)
  // --------------------------------------------------------------------------
  addSectionHeader("Health Trends (Multi-Report History)");

  const computedTrends = trends || calculateTrends(documents, testResults);
  const multiTrends = (computedTrends || []).filter((t) => t.hasMultipleMeasurements && t.measurements.length > 1);

  if (multiTrends.length > 0) {
    const trendRows = multiTrends.map((t) => {
      const historyStr = t.measurements
        .map((m) => `${m.documentDate ? new Date(m.documentDate).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "—"}: ${m.resultValue} ${m.unit || ""}`.trim())
        .join("  →  ");

      return [t.testName, historyStr, t.referenceRange || "—", t.changeValueText || "—"];
    });

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [["Test Name", "Historical Measurements (Chronological)", "Reference Range", "Trend Change"]],
      body: trendRows,
      theme: "striped",
      headStyles: {
        fillColor: [14, 116, 144], // cyan-700
        textColor: 255,
        fontStyle: "bold",
        fontSize: 8.5,
      },
      styles: { fontSize: 8, cellPadding: 4, textColor: primaryColor },
    });
    currentY = (doc as any).lastAutoTable.finalY + 16;
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(...textMuted);
    doc.text("Insufficient historical measurements for trend display.", margin, currentY);
    currentY += 18;
  }

  // --------------------------------------------------------------------------
  // 6. MEDICAL HISTORY & CONSULTATIONS
  // --------------------------------------------------------------------------
  addSectionHeader("Medical History & Consultations");

  if (records.length > 0) {
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [["Date", "Record Type", "Diagnosis", "Symptoms", "Clinical Notes / Plan", "Doctor"]],
      body: records.map((r) => [
        r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" }) : "—",
        "Consultation",
        r.diagnosis || "—",
        r.symptoms || "—",
        r.notes || "—",
        r.doctorName ? `Dr. ${r.doctorName}` : "—",
      ]),
      theme: "grid",
      headStyles: {
        fillColor: [51, 65, 85], // slate-700
        textColor: 255,
        fontStyle: "bold",
        fontSize: 8.5,
      },
      styles: { fontSize: 8, cellPadding: 3.5, textColor: primaryColor },
    });
    currentY = (doc as any).lastAutoTable.finalY + 16;
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(...textMuted);
    doc.text("No medical consultation records found.", margin, currentY);
    currentY += 18;
  }

  // --------------------------------------------------------------------------
  // 7. MEDICAL DOCUMENTS
  // --------------------------------------------------------------------------
  addSectionHeader("Uploaded Medical Documents");

  if (documents.length > 0) {
    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      head: [["Document Name", "File Type", "Uploaded Date", "Processing Status"]],
      body: documents.map((d) => [
        d.fileName,
        d.fileType,
        d.uploadedAt ? new Date(d.uploadedAt).toLocaleDateString("en-US", { dateStyle: "medium" }) : "—",
        d.processingStatus || "Completed",
      ]),
      theme: "striped",
      headStyles: {
        fillColor: [71, 85, 105], // slate-600
        textColor: 255,
        fontStyle: "bold",
        fontSize: 8.5,
      },
      styles: { fontSize: 8, cellPadding: 3.5, textColor: primaryColor },
    });
    currentY = (doc as any).lastAutoTable.finalY + 16;
  } else {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(...textMuted);
    doc.text("No medical documents recorded.", margin, currentY);
    currentY += 18;
  }

  // --------------------------------------------------------------------------
  // 8. DISCLAIMER & FOOTER
  // --------------------------------------------------------------------------
  checkPageBreak(50);
  currentY += 6;

  doc.setDrawColor(...borderGray);
  doc.setLineWidth(0.6);
  doc.line(margin, currentY, pageWidth - margin, currentY);
  currentY += 10;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...brandIndigo);
  doc.text("NOTICE & DISCLAIMER:", margin, currentY);

  currentY += 8;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...textMuted);
  const disclaimerText =
    "This health summary is generated from the medical information available in MediRegister. It is intended for record-keeping and informational purposes and is not a medical diagnosis. Please discuss medical results and concerns with a qualified healthcare professional.";
  const splitDisclaimer = doc.splitTextToSize(disclaimerText, contentWidth);
  doc.text(splitDisclaimer, margin, currentY);

  // --------------------------------------------------------------------------
  // PAGE NUMBERS ON ALL PAGES
  // --------------------------------------------------------------------------
  const totalPages = (doc.internal as any).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...textMuted);
    doc.text(
      `Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 20,
      { align: "center" }
    );
    doc.text(
      "MediRegister Platform",
      pageWidth - margin,
      pageHeight - 20,
      { align: "right" }
    );
    doc.text(
      `Patient: ${patient.fullName} (${patient.patientCode || ""})`,
      margin,
      pageHeight - 20,
      { align: "left" }
    );
  }

  // Download PDF
  const cleanName = (patient.fullName || "Patient").replace(/\s+/g, "_");
  doc.save(`Health_Summary_${cleanName}_${new Date().toISOString().split("T")[0]}.pdf`);
}
