import { useEffect, useState } from "react";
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
      <div className="p-10 text-red-700">
        {error}
      </div>
    );
  }

  // =========================================================
  // LOADING SCREEN
  // =========================================================

  if (!patient) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Loading medical records...
      </div>
    );
  }

  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div className="flex min-h-screen bg-gray-100">

      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">

        <TopBar patient={patient} />

        <main className="p-8">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <h1 className="text-3xl font-bold">
            Medical Records
          </h1>

          <p className="mt-2 text-gray-500">
            Your doctor-created diagnoses, consultation
            notes, medical documents, extracted medical
            test results, and AI-generated summaries.
          </p>

          {/* =================================================
              CONSULTATION RECORDS
          ================================================= */}

          <section className="mt-8">

            <h2 className="text-2xl font-bold text-gray-800">
              Consultation Records
            </h2>

            {records.length === 0 ? (

              <div className="mt-4 rounded-2xl bg-white p-8 text-center text-gray-500 shadow-md">
                No medical records available.
              </div>

            ) : (

              <div className="mt-4 space-y-5">

                {records.map((record) => (

                  <article
                    key={
                      record.medicalRecordId
                    }
                    className="rounded-2xl bg-white p-6 shadow-md"
                  >

                    <div className="flex flex-col justify-between gap-2 sm:flex-row">

                      <div>

                        <h2 className="text-xl font-bold text-blue-900">
                          {record.diagnosis}
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                          Dr. {record.doctorName}
                        </p>

                      </div>

                      <time className="text-sm text-gray-500">
                        {new Date(
                          record.createdAt
                        ).toLocaleDateString()}
                      </time>

                    </div>

                    <div className="mt-5 grid gap-4 md:grid-cols-2">

                      <section>

                        <h3 className="font-semibold text-gray-700">
                          Symptoms
                        </h3>

                        <p className="mt-1 text-gray-600">
                          {record.symptoms ||
                            "Not recorded"}
                        </p>

                      </section>

                      <section>

                        <h3 className="font-semibold text-gray-700">
                          Doctor Notes
                        </h3>

                        <p className="mt-1 whitespace-pre-wrap text-gray-600">
                          {record.notes ||
                            "No notes provided"}
                        </p>

                      </section>

                    </div>

                  </article>

                ))}

              </div>

            )}

          </section>

          {/* =================================================
              MEDICAL DOCUMENTS
          ================================================= */}

          <section className="mt-10">

            <h2 className="text-2xl font-bold text-gray-800">
              Medical Documents
            </h2>

            <p className="mt-1 text-gray-500">
              Documents uploaded by your doctors.
            </p>

            {documentsLoading ? (

              <div className="mt-4 rounded-2xl bg-white p-8 text-center text-gray-500 shadow-md">
                Loading medical documents...
              </div>

            ) : documents.length === 0 ? (

              <div className="mt-4 rounded-2xl bg-white p-8 text-center text-gray-500 shadow-md">
                No medical documents available.
              </div>

            ) : (

              <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

                {documents.map((document) => (

                  <article
                    key={
                      document.medicalDocumentId
                    }
                    className="rounded-2xl bg-white p-5 shadow-md"
                  >

                    {/* DOCUMENT HEADER */}

                    <div className="flex items-start gap-4">

                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-2xl">
                        📄
                      </div>

                      <div className="min-w-0 flex-1">

                        <h3
                          className="truncate font-semibold text-gray-800"
                          title={
                            document.fileName
                          }
                        >
                          {document.fileName}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {new Date(
                            document.uploadedAt
                          ).toLocaleDateString()}
                        </p>

                      </div>

                    </div>

                    {/* PROCESSING STATUS */}

                    <div className="mt-4">

                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          document.processingStatus ===
                          "Completed"
                            ? "bg-green-100 text-green-700"
                            : document.processingStatus ===
                              "Failed"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {document.processingStatus}
                      </span>

                    </div>

                    {/* BUTTONS */}

                    <div className="mt-5 grid gap-2">

                      {/* VIEW DOCUMENT */}

                      <button
                        type="button"
                        onClick={() =>
                          handleViewDocument(
                            document
                          )
                        }
                        className="w-full rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white transition hover:bg-blue-700"
                      >
                        View Document
                      </button>

                      {/* VIEW TEST RESULTS */}

                      <button
                        type="button"
                        onClick={() =>
                          handleViewTestResults(
                            document
                          )
                        }
                        disabled={
                          document.processingStatus !==
                          "Completed"
                        }
                        className={`w-full rounded-xl px-4 py-2.5 font-medium transition ${
                          document.processingStatus ===
                          "Completed"
                            ? "bg-purple-600 text-white hover:bg-purple-700"
                            : "cursor-not-allowed bg-gray-200 text-gray-400"
                        }`}
                      >
                        View Test Results
                      </button>

                      {/* AI MEDICAL SUMMARY */}

                      <button
                        type="button"
                        onClick={() =>
                          handleViewSummary(
                            document
                          )
                        }
                        disabled={
                          document.processingStatus !==
                          "Completed"
                        }
                        className={`w-full rounded-xl px-4 py-2.5 font-medium transition ${
                          document.processingStatus ===
                          "Completed"
                            ? "bg-indigo-600 text-white hover:bg-indigo-700"
                            : "cursor-not-allowed bg-gray-200 text-gray-400"
                        }`}
                      >
                        🧠 AI Medical Summary
                      </button>

                    </div>

                  </article>

                ))}

              </div>

            )}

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
                  className="truncate text-lg font-bold text-gray-800"
                  title={
                    documentPreviewName
                  }
                >
                  {documentPreviewName}
                </h2>

                <p className="text-sm text-gray-500">
                  Medical Document
                </p>

              </div>

              <button
                type="button"
                onClick={
                  closeDocumentPreview
                }
                className="ml-4 rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              >
                ✕
              </button>

            </div>

            <div className="flex-1 overflow-auto bg-gray-100 p-4">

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
                className="rounded-xl bg-gray-700 px-5 py-2.5 font-medium text-white hover:bg-gray-800"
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

                <h2 className="text-2xl font-bold text-gray-800">
                  Extracted Medical Test Results
                </h2>

                <p
                  className="mt-1 truncate text-sm text-gray-500"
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
                className="ml-4 rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              >
                ✕
              </button>

            </div>

            <div className="flex-1 overflow-auto p-6">

              {testResultsLoading && (

                <div className="flex min-h-[250px] items-center justify-center">

                  <div className="text-center">

                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-purple-600" />

                    <p className="mt-4 text-gray-500">
                      Loading extracted test results...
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

                  <div className="rounded-xl bg-gray-50 p-10 text-center">

                    <div className="text-4xl">
                      📋
                    </div>

                    <h3 className="mt-3 text-lg font-semibold text-gray-800">
                      No extracted results
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      No medical test results were
                      extracted from this document.
                    </p>

                  </div>

                )}

              {!testResultsLoading &&
                !testResultsError &&
                testResults.length > 0 && (

                  <div className="overflow-hidden rounded-xl border border-gray-200">

                    <div className="overflow-x-auto">

                      <table className="min-w-full divide-y divide-gray-200">

                        <thead className="bg-gray-50">

                          <tr>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                              Test
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                              Result
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                              Unit
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                              Reference Range
                            </th>

                            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                              Status
                            </th>

                          </tr>

                        </thead>

                        <tbody className="divide-y divide-gray-200 bg-white">

                          {testResults.map(
                            (result) => (

                              <tr
                                key={
                                  result.medicalTestResultId
                                }
                                className="transition hover:bg-gray-50"
                              >

                                <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-gray-800">
                                  {result.testName}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-gray-800">
                                  {result.resultValue}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                                  {result.unit ||
                                    "—"}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                                  {result.referenceRange ||
                                    "—"}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4">

                                  <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusClass(
                                      result.status
                                    )}`}
                                  >
                                    {result.status}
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

              <p className="text-sm text-gray-500">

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
                className="rounded-xl bg-gray-700 px-5 py-2.5 font-medium text-white hover:bg-gray-800"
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

            {/* SUMMARY HEADER */}

            <div className="flex items-center justify-between border-b px-6 py-5">

              <div className="min-w-0">

                <div className="flex items-center gap-3">

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-xl">
                    🧠
                  </div>

                  <div>

                    <h2 className="text-2xl font-bold text-gray-800">
                      AI Medical Summary
                    </h2>

                    <p
                      className="mt-1 max-w-2xl truncate text-sm text-gray-500"
                      title={
                        summaryDocumentName
                      }
                    >
                      {summaryDocumentName}
                    </p>

                  </div>

                </div>

              </div>

              <button
                type="button"
                onClick={
                  closeSummary
                }
                className="ml-4 rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              >
                ✕
              </button>

            </div>

            {/* SUMMARY CONTENT */}

            <div className="flex-1 overflow-auto p-6">

              {/* LOADING */}

              {summaryLoading && (

                <div className="flex min-h-[350px] items-center justify-center">

                  <div className="text-center">

                    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-indigo-600" />

                    <p className="mt-5 font-medium text-gray-700">
                      Generating medical summary...
                    </p>

                    <p className="mt-1 text-sm text-gray-500">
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

                    <div className="text-3xl">
                      ⚠️
                    </div>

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

                      <h3 className="text-lg font-bold text-indigo-900">
                        Report Overview
                      </h3>

                      <p className="mt-3 whitespace-pre-line leading-7 text-gray-700">
                        {medicalSummary.summary}
                      </p>

                    </div>

                    {/* STATISTICS */}

                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

                      <div className="rounded-2xl border bg-white p-5 text-center shadow-sm">

                        <p className="text-3xl font-bold text-gray-800">
                          {medicalSummary.totalTests}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          Total Tests
                        </p>

                      </div>

                      <div className="rounded-2xl border border-green-100 bg-green-50 p-5 text-center">

                        <p className="text-3xl font-bold text-green-700">
                          {medicalSummary.normalTests}
                        </p>

                        <p className="mt-1 text-sm text-green-700">
                          Normal
                        </p>

                      </div>

                      <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-center">

                        <p className="text-3xl font-bold text-red-700">
                          {medicalSummary.highTests}
                        </p>

                        <p className="mt-1 text-sm text-red-700">
                          High
                        </p>

                      </div>

                      <div className="rounded-2xl border border-orange-100 bg-orange-50 p-5 text-center">

                        <p className="text-3xl font-bold text-orange-700">
                          {medicalSummary.lowTests}
                        </p>

                        <p className="mt-1 text-sm text-orange-700">
                          Low
                        </p>

                      </div>

                    </div>

                    {/* ABNORMAL RESULTS */}

                    {medicalSummary.abnormalResults &&
                      medicalSummary.abnormalResults.length > 0 && (

                        <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">

                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-yellow-100">
                              ⚠️
                            </div>

                            <div>

                              <h3 className="font-bold text-yellow-900">
                                Results Outside Reference Range
                              </h3>

                              <p className="text-sm text-yellow-800">
                                These values were flagged by the
                                extraction system.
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
                                  key={index}
                                  className="rounded-xl bg-white px-4 py-3 text-sm font-medium text-gray-800 shadow-sm"
                                >
                                  {abnormalResult}
                                </div>

                              )
                            )}

                          </div>

                        </div>

                      )}

                    {/* UNKNOWN RESULTS */}

                    {medicalSummary.unknownTests > 0 && (

                      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">

                        <p className="text-sm text-gray-600">

                          <strong>
                            {medicalSummary.unknownTests}
                          </strong>{" "}
                          result(s) could not be classified
                          against a numeric reference range.

                        </p>

                      </div>

                    )}

                    {/* SAFETY NOTICE */}

                    <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">

                      <div className="flex gap-3">

                        <div className="text-xl">
                          ℹ️
                        </div>

                        <div>

                          <h3 className="font-semibold text-gray-800">
                            Important
                          </h3>

                          <p className="mt-1 text-sm leading-6 text-gray-600">
                            This summary is generated from
                            information extracted from the
                            uploaded medical document. It is
                            provided for informational purposes
                            only and is not a medical diagnosis.
                            Please discuss abnormal or concerning
                            results with a qualified healthcare
                            professional.
                          </p>

                        </div>

                      </div>

                    </div>

                  </div>

                )}

            </div>

            {/* SUMMARY FOOTER */}

            <div className="flex justify-end border-t px-6 py-4">

              <button
                type="button"
                onClick={
                  closeSummary
                }
                className="rounded-xl bg-gray-700 px-5 py-2.5 font-medium text-white hover:bg-gray-800"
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