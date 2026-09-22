import { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";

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

import { getPatientProfile } from "../services/patientService";
import type { PatientProfile } from "../types/auth";

import api from "../services/api";

import {
  Activity,
  Brain,
  FileText,
  FolderOpen,
  Search,
  X,
  Eye,
  ClipboardList,
  AlertCircle,
  Info,
} from "lucide-react";

type RecordFilter =
  | "all"
  | "consultation"
  | "lab"
  | "document";

export default function MedicalRecords() {
  // =========================================================
  // PATIENT / RECORD / DOCUMENT STATE
  // =========================================================

  const [patient, setPatient] =
    useState<PatientProfile | null>(null);

  const [records, setRecords] =
    useState<MedicalRecord[]>([]);

  const [documents, setDocuments] =
    useState<MedicalDocument[]>([]);

  // =========================================================
  // GENERAL STATE
  // =========================================================

  const [error, setError] = useState("");

  const [documentsLoading, setDocumentsLoading] =
    useState(true);

  // =========================================================
  // SEARCH / FILTER
  // =========================================================

  const [searchTerm, setSearchTerm] =
    useState("");

  const [recordFilter, setRecordFilter] =
    useState<RecordFilter>("all");

  // =========================================================
  // DOCUMENT PREVIEW STATE
  // =========================================================

  const [documentPreviewUrl, setDocumentPreviewUrl] =
    useState("");

  const [documentPreviewType, setDocumentPreviewType] =
    useState("");

  const [documentPreviewName, setDocumentPreviewName] =
    useState("");

  // =========================================================
  // TEST RESULTS STATE
  // =========================================================

  const [testResults, setTestResults] =
    useState<MedicalTestResult[]>([]);

  const [testResultsLoading, setTestResultsLoading] =
    useState(false);

  const [testResultsError, setTestResultsError] =
    useState("");

  const [showTestResults, setShowTestResults] =
    useState(false);

  const [selectedDocumentName, setSelectedDocumentName] =
    useState("");

  // =========================================================
  // AI MEDICAL SUMMARY STATE
  // =========================================================

  const [medicalSummary, setMedicalSummary] =
    useState<MedicalSummary | null>(null);

  const [summaryLoading, setSummaryLoading] =
    useState(false);

  const [summaryError, setSummaryError] =
    useState("");

  const [showSummary, setShowSummary] =
    useState(false);

  const [summaryDocumentName, setSummaryDocumentName] =
    useState("");

  // =========================================================
  // LOAD DATA
  // =========================================================

  useEffect(() => {
    Promise.all([
      getPatientProfile(),
      getMyMedicalRecords(),
      getMyMedicalDocuments(),
    ])
      .then(
        ([
          profileResponse,
          recordsResponse,
          documentsResponse,
        ]) => {
          setPatient(profileResponse.data);
          setRecords(recordsResponse.data);
          setDocuments(documentsResponse.data);
        }
      )
      .catch(() => {
        setError(
          "Unable to load medical records. Please try again."
        );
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
        recordFilter === "all" ||
        recordFilter === "consultation";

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
        document.processingStatus
          .toLowerCase()
          .includes(search);

      const matchesFilter =
        recordFilter === "all" ||
        recordFilter === "lab" ||
        recordFilter === "document";

      return matchesSearch && matchesFilter;
    });
  }, [documents, searchTerm, recordFilter]);

  // =========================================================
  // VIEW DOCUMENT
  // =========================================================

  const handleViewDocument = async (
    document: MedicalDocument
  ) => {
    try {
      const response = await api.get(
        `/MedicalDocuments/${document.medicalDocumentId}/file`,
        {
          responseType: "blob",
        }
      );

      const url =
        URL.createObjectURL(response.data);

      setDocumentPreviewUrl(url);

      setDocumentPreviewType(
        document.fileType
      );

      setDocumentPreviewName(
        document.fileName
      );
    } catch (error) {
      console.error(
        "Unable to open medical document:",
        error
      );

      alert(
        "Unable to open this document."
      );
    }
  };

  // =========================================================
  // CLOSE DOCUMENT PREVIEW
  // =========================================================

  const closeDocumentPreview = () => {
    if (documentPreviewUrl) {
      URL.revokeObjectURL(
        documentPreviewUrl
      );
    }

    setDocumentPreviewUrl("");
    setDocumentPreviewType("");
    setDocumentPreviewName("");
  };

  // =========================================================
  // VIEW TEST RESULTS
  // =========================================================

  const handleViewTestResults = async (
    document: MedicalDocument
  ) => {
    setShowTestResults(true);

    setSelectedDocumentName(
      document.fileName
    );

    setTestResults([]);

    setTestResultsError("");

    setTestResultsLoading(true);

    try {
      const response =
        await getMedicalTestResults(
          document.medicalDocumentId
        );

      setTestResults(response.data);
    } catch (error) {
      console.error(
        "Unable to load medical test results:",
        error
      );

      setTestResultsError(
        "Unable to load extracted test results."
      );
    } finally {
      setTestResultsLoading(false);
    }
  };

  // =========================================================
  // CLOSE TEST RESULTS
  // =========================================================

  const closeTestResults = () => {
    setShowTestResults(false);

    setTestResults([]);

    setTestResultsError("");

    setSelectedDocumentName("");
  };

  // =========================================================
  // VIEW AI MEDICAL SUMMARY
  // =========================================================

  const handleViewSummary = async (
    document: MedicalDocument
  ) => {
    setShowSummary(true);

    setSummaryDocumentName(
      document.fileName
    );

    setMedicalSummary(null);

    setSummaryError("");

    setSummaryLoading(true);

    try {
      const response =
        await getMedicalSummary(
          document.medicalDocumentId
        );

      setMedicalSummary(
        response.data
      );
    } catch (error) {
      console.error(
        "Unable to load medical summary:",
        error
      );

      setSummaryError(
        "Unable to load the AI medical summary."
      );
    } finally {
      setSummaryLoading(false);
    }
  };

  // =========================================================
  // CLOSE AI SUMMARY
  // =========================================================

  const closeSummary = () => {
    setShowSummary(false);

    setMedicalSummary(null);

    setSummaryError("");

    setSummaryDocumentName("");
  };

  // =========================================================
  // STATUS STYLE
  // =========================================================

  const getStatusClass = (
    status: string
  ) => {
    switch (
      status.toLowerCase()
    ) {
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

  // =========================================================
  // ERROR SCREEN
  // =========================================================

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-10 text-red-700">
        {error}
      </div>
    );
  }

  // =========================================================
  // LOADING SCREEN
  // =========================================================

  if (!patient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-gray-500">
        Loading medical records...
      </div>
    );
  }

  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar patient={patient} />

        <main className="mx-auto w-full max-w-7xl p-5 md:p-8">

          {/* =================================================
              HEADER
          ================================================= */}

          <section>
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
                <FolderOpen size={24} />
              </div>

              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                  Medical Records
                </h1>

                <p className="mt-2 text-slate-500">
                  Your consultations, medical documents,
                  laboratory results and health summaries
                  in one place.
                </p>
              </div>
            </div>
          </section>

          {/* =================================================
              SEARCH & FILTER
          ================================================= */}

          <section className="mt-7 rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

              {/* SEARCH */}
              <div className="relative w-full lg:max-w-xl">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(
                      event.target.value
                    )
                  }
                  placeholder="Search diagnosis, doctor, document..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-indigo-300 focus:bg-white focus:ring-2 focus:ring-indigo-100"
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={() =>
                      setSearchTerm("")
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>

              {/* FILTERS */}
              <div className="flex flex-wrap gap-2">
                <FilterButton
                  active={
                    recordFilter === "all"
                  }
                  onClick={() =>
                    setRecordFilter("all")
                  }
                >
                  All
                </FilterButton>

                <FilterButton
                  active={
                    recordFilter ===
                    "consultation"
                  }
                  onClick={() =>
                    setRecordFilter(
                      "consultation"
                    )
                  }
                >
                  Consultations
                </FilterButton>

                <FilterButton
                  active={
                    recordFilter === "lab"
                  }
                  onClick={() =>
                    setRecordFilter("lab")
                  }
                >
                  Lab Reports
                </FilterButton>

                <FilterButton
                  active={
                    recordFilter ===
                    "document"
                  }
                  onClick={() =>
                    setRecordFilter(
                      "document"
                    )
                  }
                >
                  Documents
                </FilterButton>
              </div>
            </div>

            {(searchTerm ||
              recordFilter !== "all") && (
              <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
                <Search size={15} />

                <span>
                  Showing filtered results
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setRecordFilter("all");
                  }}
                  className="font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>

          {/* =================================================
              RECORD SUMMARY
          ================================================= */}

          <section className="mt-6 grid gap-4 sm:grid-cols-3">
            <SummaryCard
              icon={ClipboardList}
              title="Consultations"
              value={String(
                filteredRecords.length
              )}
            />

            <SummaryCard
              icon={FileText}
              title="Medical Documents"
              value={String(
                filteredDocuments.length
              )}
            />

            <SummaryCard
              icon={Activity}
              title="Processed Reports"
              value={String(
                filteredDocuments.filter(
                  (document) =>
                    document.processingStatus.toLowerCase() ===
                    "completed"
                ).length
              )}
            />
          </section>

          {/* =================================================
              CONSULTATION RECORDS
          ================================================= */}

          {(recordFilter === "all" ||
            recordFilter ===
              "consultation") && (
            <section className="mt-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Consultation Records
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Diagnoses, symptoms and notes recorded
                    by your doctors.
                  </p>
                </div>

                <ClipboardList
                  size={23}
                  className="text-indigo-600"
                />
              </div>

              {filteredRecords.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No consultation records found"
                  text={
                    searchTerm
                      ? "Try a different search term."
                      : "Your doctor-created medical records will appear here."
                  }
                />
              ) : (
                <div className="mt-5 space-y-5">
                  {filteredRecords.map(
                    (record) => (
                      <article
                        key={
                          record.medicalRecordId
                        }
                        className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row">
                          <div className="flex gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                              <StethoscopeIcon />
                            </div>

                            <div>
                              <h3 className="text-xl font-bold text-indigo-900">
                                {record.diagnosis}
                              </h3>

                              <p className="mt-1 text-sm text-slate-500">
                                Dr.{" "}
                                {
                                  record.doctorName
                                }
                              </p>
                            </div>
                          </div>

                          <time className="text-sm text-slate-500">
                            {new Date(
                              record.createdAt
                            ).toLocaleDateString()}
                          </time>
                        </div>

                        <div className="mt-5 grid gap-5 md:grid-cols-2">
                          <InfoBlock
                            title="Symptoms"
                            value={
                              record.symptoms ||
                              "Not recorded"
                            }
                          />

                          <InfoBlock
                            title="Doctor Notes"
                            value={
                              record.notes ||
                              "No notes provided"
                            }
                          />
                        </div>
                      </article>
                    )
                  )}
                </div>
              )}
            </section>
          )}

          {/* =================================================
              MEDICAL DOCUMENTS
          ================================================= */}

          {(recordFilter === "all" ||
            recordFilter === "lab" ||
            recordFilter === "document") && (
            <section className="mt-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Medical Documents
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Reports uploaded by your doctors.
                    Search, view and analyse them here.
                  </p>
                </div>

                <FileText
                  size={23}
                  className="text-indigo-600"
                />
              </div>

              {documentsLoading ? (
                <div className="mt-5 rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm">
                  Loading medical documents...
                </div>
              ) : filteredDocuments.length ===
                0 ? (
                <EmptyState
                  icon={FileText}
                  title="No medical documents found"
                  text={
                    searchTerm
                      ? "Try a different search term."
                      : "Documents uploaded by your doctors will appear here."
                  }
                />
              ) : (
                <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {filteredDocuments.map(
                    (document) => (
                      <article
                        key={
                          document.medicalDocumentId
                        }
                        className="rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
                      >
                        {/* DOCUMENT HEADER */}
                        <div className="flex items-start gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <FileText
                              size={23}
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3
                              className="truncate font-semibold text-slate-800"
                              title={
                                document.fileName
                              }
                            >
                              {
                                document.fileName
                              }
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                              {new Date(
                                document.uploadedAt
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {/* STATUS */}
                        <div className="mt-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                              document.processingStatus.toLowerCase() ===
                              "completed"
                                ? "bg-green-100 text-green-700"
                                : document.processingStatus.toLowerCase() ===
                                  "failed"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {
                              document.processingStatus
                            }
                          </span>
                        </div>

                        {/* ICON ACTIONS */}
                        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                          {/* VIEW DOCUMENT */}
                          <IconAction
                            icon={Eye}
                            label="View"
                            title="View document"
                            onClick={() =>
                              handleViewDocument(
                                document
                              )
                            }
                          />

                          {/* TEST RESULTS */}
                          <IconAction
                            icon={Activity}
                            label="Results"
                            title="View extracted test results"
                            disabled={
                              document.processingStatus.toLowerCase() !==
                              "completed"
                            }
                            onClick={() =>
                              handleViewTestResults(
                                document
                              )
                            }
                          />

                          {/* AI SUMMARY */}
                          <IconAction
                            icon={Brain}
                            label="Summary"
                            title="View AI medical summary"
                            disabled={
                              document.processingStatus.toLowerCase() !==
                              "completed"
                            }
                            onClick={() =>
                              handleViewSummary(
                                document
                              )
                            }
                            highlight
                          />
                        </div>
                      </article>
                    )
                  )}
                </div>
              )}
            </section>
          )}

          {/* =================================================
              INFORMATION NOTE
          ================================================= */}

          <section className="mt-8">
            <div className="flex gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5">
              <Info
                size={20}
                className="mt-0.5 shrink-0 text-indigo-600"
              />

              <div>
                <h3 className="font-semibold text-indigo-900">
                  Your Medical Records Hub
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Consultations, laboratory reports,
                  uploaded medical documents, extracted
                  test results and medical summaries are
                  organised together in this section.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>

      {/* =====================================================
          DOCUMENT PREVIEW MODAL
      ===================================================== */}

      {documentPreviewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b px-6 py-4">
              <div className="min-w-0">
                <h2
                  className="truncate text-lg font-bold text-slate-800"
                  title={
                    documentPreviewName
                  }
                >
                  {documentPreviewName}
                </h2>

                <p className="text-sm text-slate-500">
                  Medical Document
                </p>
              </div>

              <button
                type="button"
                onClick={
                  closeDocumentPreview
                }
                className="ml-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-4">
              {documentPreviewType ===
              "application/pdf" ? (
                <iframe
                  src={
                    documentPreviewUrl
                  }
                  title={
                    documentPreviewName
                  }
                  className="h-[75vh] w-full rounded-lg border bg-white"
                />
              ) : (
                <div className="flex min-h-[60vh] items-center justify-center">
                  <img
                    src={
                      documentPreviewUrl
                    }
                    alt={
                      documentPreviewName
                    }
                    className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-md"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end border-t px-6 py-4">
              <button
                type="button"
                onClick={
                  closeDocumentPreview
                }
                className="rounded-xl bg-slate-700 px-5 py-2.5 font-medium text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          TEST RESULTS MODAL
      ===================================================== */}

      {showTestResults && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b px-6 py-5">
              <div className="min-w-0">
                <h2 className="text-2xl font-bold text-slate-800">
                  Extracted Medical Test Results
                </h2>

                <p
                  className="mt-1 truncate text-sm text-slate-500"
                  title={
                    selectedDocumentName
                  }
                >
                  {selectedDocumentName}
                </p>
              </div>

              <button
                type="button"
                onClick={
                  closeTestResults
                }
                className="ml-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">
              {testResultsLoading && (
                <div className="flex min-h-[250px] items-center justify-center">
                  <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />

                    <p className="mt-4 text-slate-500">
                      Loading extracted test
                      results...
                    </p>
                  </div>
                </div>
              )}

              {!testResultsLoading &&
                testResultsError && (
                  <div className="rounded-xl bg-red-50 p-6 text-center text-red-700">
                    {testResultsError}
                  </div>
                )}

              {!testResultsLoading &&
                !testResultsError &&
                testResults.length === 0 && (
                  <div className="rounded-xl bg-slate-50 p-10 text-center">
                    <ClipboardList
                      size={36}
                      className="mx-auto text-slate-400"
                    />

                    <h3 className="mt-3 text-lg font-semibold text-slate-800">
                      No extracted results
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      No medical test results
                      were extracted from
                      this document.
                    </p>
                  </div>
                )}

              {!testResultsLoading &&
                !testResultsError &&
                testResults.length > 0 && (
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Test
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Result
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Unit
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Reference Range
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                              Status
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-200 bg-white">
                          {testResults.map(
                            (result) => (
                              <tr
                                key={
                                  result.medicalTestResultId
                                }
                                className="transition hover:bg-slate-50"
                              >
                                <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-800">
                                  {
                                    result.testName
                                  }
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-slate-800">
                                  {
                                    result.resultValue
                                  }
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                                  {result.unit ||
                                    "—"}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                                  {
                                    result.referenceRange ||
                                    "—"
                                  }
                                </td>

                                <td className="whitespace-nowrap px-5 py-4">
                                  <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                                      result.status
                                    )}`}
                                  >
                                    {
                                      result.status
                                    }
                                  </span>
                                </td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
            </div>

            <div className="flex items-center justify-between border-t px-6 py-4">
              <p className="text-sm text-slate-500">
                {!testResultsLoading &&
                testResults.length > 0
                  ? `${testResults.length} test results extracted`
                  : ""}
              </p>

              <button
                type="button"
                onClick={
                  closeTestResults
                }
                className="rounded-xl bg-slate-700 px-5 py-2.5 font-medium text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          AI MEDICAL SUMMARY MODAL
      ===================================================== */}

      {showSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between border-b px-6 py-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                  <Brain size={22} />
                </div>

                <div className="min-w-0">
                  <h2 className="text-2xl font-bold text-slate-800">
                    AI Medical Summary
                  </h2>

                  <p
                    className="mt-1 max-w-2xl truncate text-sm text-slate-500"
                    title={
                      summaryDocumentName
                    }
                  >
                    {summaryDocumentName}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeSummary}
                className="ml-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={22} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-6">

              {/* LOADING */}

              {summaryLoading && (
                <div className="flex min-h-[350px] items-center justify-center">
                  <div className="text-center">
                    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600" />

                    <p className="mt-5 font-medium text-slate-700">
                      Generating medical summary...
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Please wait while the extracted
                      medical information is summarized.
                    </p>
                  </div>
                </div>
              )}

              {/* ERROR */}

              {!summaryLoading &&
                summaryError && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                    <AlertCircle
                      size={32}
                      className="mx-auto text-red-500"
                    />

                    <h3 className="mt-3 font-semibold text-red-800">
                      Unable to generate summary
                    </h3>

                    <p className="mt-2 text-sm text-red-700">
                      {summaryError}
                    </p>
                  </div>
                )}

              {/* SUMMARY */}

              {!summaryLoading &&
                !summaryError &&
                medicalSummary && (
                  <div className="space-y-6">

                    {/* OVERVIEW */}

                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-6">
                      <div className="flex items-center gap-2">
                        <Brain
                          size={20}
                          className="text-indigo-600"
                        />

                        <h3 className="text-lg font-bold text-indigo-900">
                          Report Overview
                        </h3>
                      </div>

                      <p className="mt-3 whitespace-pre-line leading-7 text-slate-700">
                        {
                          medicalSummary.summary
                        }
                      </p>
                    </div>

                    {/* STATISTICS */}

                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      <SummaryStat
                        value={
                          medicalSummary.totalTests
                        }
                        label="Total Tests"
                      />

                      <SummaryStat
                        value={
                          medicalSummary.normalTests
                        }
                        label="Normal"
                        className="border-green-100 bg-green-50 text-green-700"
                      />

                      <SummaryStat
                        value={
                          medicalSummary.highTests
                        }
                        label="High"
                        className="border-red-100 bg-red-50 text-red-700"
                      />

                      <SummaryStat
                        value={
                          medicalSummary.lowTests
                        }
                        label="Low"
                        className="border-orange-100 bg-orange-50 text-orange-700"
                      />
                    </div>

                    {/* ABNORMAL RESULTS */}

                    {medicalSummary.abnormalResults &&
                      medicalSummary
                        .abnormalResults
                        .length > 0 && (
                        <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">

                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100">
                              <AlertCircle
                                size={20}
                                className="text-yellow-700"
                              />
                            </div>

                            <div>
                              <h3 className="font-bold text-yellow-900">
                                Results Outside Reference
                                Range
                              </h3>

                              <p className="text-sm text-yellow-800">
                                These values were flagged
                                by the extraction system.
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 space-y-2">
                            {medicalSummary.abnormalResults.map(
                              (
                                abnormalResult,
                                index
                              ) => (
                                <div
                                  key={
                                    index
                                  }
                                  className="rounded-xl bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm"
                                >
                                  {
                                    abnormalResult
                                  }
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}

                    {/* UNKNOWN RESULTS */}

                    {medicalSummary.unknownTests >
                      0 && (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                        <p className="text-sm text-slate-600">
                          <strong>
                            {
                              medicalSummary.unknownTests
                            }
                          </strong>{" "}
                          result(s) could not be
                          classified against a numeric
                          reference range.
                        </p>
                      </div>
                    )}

                    {/* SAFETY NOTICE */}

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                      <div className="flex gap-3">
                        <Info
                          size={21}
                          className="mt-0.5 shrink-0 text-slate-500"
                        />

                        <div>
                          <h3 className="font-semibold text-slate-800">
                            Important
                          </h3>

                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            This summary is generated
                            from information extracted
                            from the uploaded medical
                            document. It is provided for
                            informational purposes only
                            and is not a medical diagnosis.
                            Please discuss abnormal or
                            concerning results with a
                            qualified healthcare
                            professional.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
            </div>

            <div className="flex justify-end border-t px-6 py-4">
              <button
                type="button"
                onClick={closeSummary}
                className="rounded-xl bg-slate-700 px-5 py-2.5 font-medium text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===============================================================
   FILTER BUTTON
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
      className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
        active
          ? "bg-indigo-600 text-white shadow-sm"
          : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
      }`}
    >
      {children}
    </button>
  );
}

/* ===============================================================
   SUMMARY CARD
================================================================ */

function SummaryCard({
  icon: Icon,
  title,
  value,
}: {
  icon: React.ElementType;
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <Icon size={21} />
      </div>

      <div>
        <p className="text-2xl font-bold text-slate-900">
          {value}
        </p>

        <p className="text-sm text-slate-500">
          {title}
        </p>
      </div>
    </div>
  );
}

/* ===============================================================
   SUMMARY STAT
================================================================ */

function SummaryStat({
  value,
  label,
  className = "border-slate-200 bg-white text-slate-800",
}: {
  value: number;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 text-center ${className}`}
    >
      <p className="text-3xl font-bold">
        {value}
      </p>

      <p className="mt-1 text-sm">
        {label}
      </p>
    </div>
  );
}

/* ===============================================================
   ICON ACTION
================================================================ */

function IconAction({
  icon: Icon,
  label,
  title,
  onClick,
  disabled = false,
  highlight = false,
}: {
  icon: React.ElementType;
  label: string;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  highlight?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-col items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
        disabled
          ? "cursor-not-allowed text-slate-300"
          : highlight
          ? "text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
          : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
      }`}
    >
      <Icon size={19} />
      <span>{label}</span>
    </button>
  );
}

/* ===============================================================
   INFO BLOCK
================================================================ */

function InfoBlock({
  title,
  value,
}: {
  title: string;
  value: string;
}) {
  return (
    <section>
      <h3 className="font-semibold text-slate-700">
        {title}
      </h3>

      <p className="mt-1 whitespace-pre-wrap text-slate-600">
        {value}
      </p>
    </section>
  );
}

/* ===============================================================
   EMPTY STATE
================================================================ */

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
    <div className="mt-5 rounded-2xl bg-white p-10 text-center shadow-sm">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
        <Icon size={23} />
      </div>

      <h3 className="mt-4 font-semibold text-slate-800">
        {title}
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        {text}
      </p>
    </div>
  );
}

/* ===============================================================
   STETHOSCOPE ICON
================================================================ */

function StethoscopeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 3v5a4 4 0 0 0 8 0V3" />
      <path d="M8 3v5" />
      <path d="M4 3h4" />
      <path d="M12 3h4" />
      <path d="M16 3v5a4 4 0 0 1-4 4h-1" />
      <path d="M16 16a4 4 0 1 0 4-4v-1" />
      <circle cx="20" cy="10" r="1" />
    </svg>
  );
}