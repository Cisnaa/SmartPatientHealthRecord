import { useEffect, useState } from "react";
import {
  Activity,
  CalendarDays,
  ClipboardList,
  FileText,
  HeartPulse,
  Search,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import RoleStatCard from "../components/RoleStatCard";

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
  type MedicalSummary,
} from "../services/medicalDocumentService";

import type { PatientProfile } from "../types/auth";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(value));

export default function PatientDashboard() {
  const [patient, setPatient] = useState<PatientProfile | null>(null);

  const [records, setRecords] = useState<MedicalRecord[]>([]);

  const [documents, setDocuments] = useState<MedicalDocument[]>([]);

  const [latestSummary, setLatestSummary] =
    useState<MedicalSummary | null>(null);

  const [latestTestCount, setLatestTestCount] = useState(0);

  const [latestAbnormalCount, setLatestAbnormalCount] = useState(0);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          profileResponse,
          recordsResponse,
          documentsResponse,
        ] = await Promise.all([
          getPatientProfile(),
          getMyMedicalRecords(),
          getMyMedicalDocuments(),
        ]);

        const patientData = profileResponse.data;
        const recordsData = recordsResponse.data;
        const documentsData = documentsResponse.data;

        setPatient(patientData);
        setRecords(recordsData);
        setDocuments(documentsData);

        /*
         * Find the latest completed medical document.
         */
        const completedDocuments = documentsData
          .filter(
            (document) =>
              document.processingStatus.toLowerCase() ===
              "completed",
          )
          .sort(
            (a, b) =>
              new Date(b.uploadedAt).getTime() -
              new Date(a.uploadedAt).getTime(),
          );

        const latestDocument = completedDocuments[0];

        if (latestDocument) {
          try {
            const [testResponse, summaryResponse] =
              await Promise.all([
                getMedicalTestResults(
                  latestDocument.medicalDocumentId,
                ),
                getMedicalSummary(
                  latestDocument.medicalDocumentId,
                ),
              ]);

            setLatestTestCount(testResponse.data.length);

            setLatestAbnormalCount(
              testResponse.data.filter(
                (result) =>
                  result.status.toLowerCase() === "high" ||
                  result.status.toLowerCase() === "low",
              ).length,
            );

            setLatestSummary(summaryResponse.data);
          } catch (summaryError) {
            console.error(
              "Unable to load latest medical intelligence:",
              summaryError,
            );
          }
        }
      } catch (dashboardError) {
        console.error(
          "Unable to load patient dashboard:",
          dashboardError,
        );

        setError(
          "Unable to load your dashboard. Please login again.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-red-700">
        {error}
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Patient information is unavailable.
      </div>
    );
  }

  const latestRecord = records[0];

  const latestDocument = [...documents].sort(
    (a, b) =>
      new Date(b.uploadedAt).getTime() -
      new Date(a.uploadedAt).getTime(),
  )[0];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar patient={patient} />

        <main className="mx-auto w-full max-w-7xl p-5 md:p-8">
          {/* =====================================================
              HEADER
          ====================================================== */}

          <section>
            <p className="text-sm font-semibold text-indigo-600">
              YOUR HEALTH OVERVIEW
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Welcome, {patient.fullName}
            </h1>

            <p className="mt-2 text-slate-500">
              Your health information, securely organised in one
              place.
            </p>
          </section>

          {/* =====================================================
              OVERVIEW CARDS
          ====================================================== */}

          <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <RoleStatCard
              title="Medical Records"
              value={String(records.length)}
              detail={
                records.length === 1
                  ? "1 consultation record"
                  : `${records.length} consultation records`
              }
              icon={ClipboardList}
              tone="indigo"
            />

            <RoleStatCard
              title="Medical Documents"
              value={String(documents.length)}
              detail={
                documents.length === 1
                  ? "1 document available"
                  : `${documents.length} documents available`
              }
              icon={FileText}
              tone="indigo"
            />

            <RoleStatCard
              title="Recent Lab Results"
              value={
                latestTestCount > 0
                  ? String(latestTestCount)
                  : "—"
              }
              detail={
                latestTestCount > 0
                  ? "Tests extracted from latest report"
                  : "No processed lab report"
              }
              icon={Activity}
              tone="indigo"
            />

            <RoleStatCard
              title="Abnormal Results"
              value={
                latestTestCount > 0
                  ? String(latestAbnormalCount)
                  : "—"
              }
              detail={
                latestTestCount > 0
                  ? "Outside provided reference range"
                  : "No results available"
              }
              icon={HeartPulse}
              tone="indigo"
            />
          </section>

          {/* =====================================================
              MAIN OVERVIEW
          ====================================================== */}

          <section className="mt-6 grid gap-6 xl:grid-cols-3">
            {/* ===================================================
                HEALTH TIMELINE
            ==================================================== */}

            <article className="rounded-2xl bg-white p-6 shadow-sm xl:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Health Timeline
                  </h2>

                  <p className="text-sm text-slate-500">
                    Your recorded clinical history
                  </p>
                </div>

                <Link
                  to="/medical-records"
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View records
                </Link>
              </div>

              {records.length > 0 ? (
                <div className="mt-5 divide-y divide-slate-100">
                  {records.slice(0, 4).map((record) => (
                    <div
                      key={record.medicalRecordId}
                      className="flex gap-3 py-4 first:pt-0"
                    >
                      <span className="mt-1 rounded-full bg-indigo-50 p-2 text-indigo-600">
                        <FileText size={16} />
                      </span>

                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800">
                          {record.diagnosis}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                          Recorded by Dr.{" "}
                          {record.doctorName} ·{" "}
                          {formatDate(record.createdAt)}
                        </p>

                        {record.symptoms && (
                          <p className="mt-1 text-xs text-slate-400">
                            Symptoms: {record.symptoms}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty
                  text="No medical records available yet."
                  icon={ClipboardList}
                />
              )}
            </article>

            {/* ===================================================
                AI SUMMARY
            ==================================================== */}

            <div className="space-y-6">
              <article className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-6">
                <div className="flex items-center gap-2 text-indigo-700">
                  <Sparkles size={19} />

                  <h2 className="font-bold">
                    AI Health Summary
                  </h2>
                </div>

                {latestSummary ? (
                  <>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {latestSummary.summary}
                    </p>

                    <Link
                      to="/ai-summary"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
                    >
                      <Sparkles size={16} />
                      Open AI Summary
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      No processed medical summary is available
                      yet.
                    </p>

                    <Link
                      to="/medical-records"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
                    >
                      <FileText size={16} />
                      View Medical Records
                    </Link>
                  </>
                )}
              </article>

              {/* =================================================
                  QUICK ACTIONS
              ================================================== */}

              <article className="rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="font-bold text-slate-900">
                  Quick Actions
                </h2>

                <div className="mt-4 grid gap-3">
                  <Action
                    to="/medical-records"
                    label="View medical records"
                    icon={ClipboardList}
                  />

                  <Action
                    to="/medical-records"
                    label="Search health records"
                    icon={Search}
                  />

                  <Action
                    to="/profile"
                    label="Update profile"
                    icon={Stethoscope}
                  />
                </div>
              </article>
            </div>
          </section>

          {/* =====================================================
              RECENT MEDICAL INFORMATION
          ====================================================== */}

          <section className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* ===================================================
                LATEST MEDICAL DOCUMENT
            ==================================================== */}

            <article className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Recent Medical Report
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Latest document uploaded by your doctor
                  </p>
                </div>

                <FileText
                  size={22}
                  className="text-indigo-600"
                />
              </div>

              {latestDocument ? (
                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-indigo-100 p-3 text-indigo-600">
                      <FileText size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate font-semibold text-slate-800"
                        title={latestDocument.fileName}
                      >
                        {latestDocument.fileName}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Uploaded{" "}
                        {formatDate(
                          latestDocument.uploadedAt,
                        )}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            latestDocument.processingStatus.toLowerCase() ===
                            "completed"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {latestDocument.processingStatus}
                        </span>

                        {latestTestCount > 0 && (
                          <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
                            {latestTestCount} tests extracted
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/medical-records"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
                  >
                    <FileText size={17} />
                    View Medical Record
                  </Link>
                </div>
              ) : (
                <Empty
                  text="No medical reports available yet."
                  icon={FileText}
                />
              )}
            </article>

            {/* ===================================================
                HEALTH INFORMATION
            ==================================================== */}

            <article className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Health Information
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Current information available in your record
                  </p>
                </div>

                <HeartPulse
                  size={22}
                  className="text-indigo-600"
                />
              </div>

              <div className="mt-5 space-y-3">
                <InfoRow
                  label="Medical Records"
                  value={String(records.length)}
                />

                <InfoRow
                  label="Medical Documents"
                  value={String(documents.length)}
                />

                <InfoRow
                  label="Latest Test Results"
                  value={
                    latestTestCount > 0
                      ? `${latestTestCount} extracted`
                      : "Not available"
                  }
                />

                <InfoRow
                  label="Abnormal Results"
                  value={
                    latestTestCount > 0
                      ? String(latestAbnormalCount)
                      : "Not available"
                  }
                />

                <InfoRow
                  label="AI Summary"
                  value={
                    latestSummary
                      ? "Available"
                      : "Not available"
                  }
                />
              </div>

              {latestRecord && (
                <div className="mt-5 rounded-xl bg-indigo-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                    Latest Clinical Record
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {latestRecord.diagnosis}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Dr. {latestRecord.doctorName} ·{" "}
                    {formatDate(latestRecord.createdAt)}
                  </p>
                </div>
              )}
            </article>
          </section>

          {/* =====================================================
              APPOINTMENTS / PRESCRIPTIONS NOTICE
          ====================================================== */}

          <section className="mt-6">
            <article className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                  <CalendarDays size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-slate-800">
                    Appointments & Prescriptions
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Appointment and prescription management will be
                    integrated into the Medical Records workflow
                    when those data modules are implemented.
                  </p>
                </div>
              </div>
            </article>
          </section>
        </main>
      </div>
    </div>
  );
}

/* ===============================================================
   EMPTY STATE
================================================================ */

function Empty({
  text,
  icon: Icon,
}: {
  text: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
      <Icon size={18} className="shrink-0 text-slate-400" />
      <span>{text}</span>
    </div>
  );
}

/* ===============================================================
   QUICK ACTION
================================================================ */

function Action({
  to,
  label,
  icon: Icon,
}: {
  to: string;
  label: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
    >
      <Icon size={17} />
      {label}
    </Link>
  );
}

/* ===============================================================
   INFORMATION ROW
================================================================ */

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
      <span className="text-sm text-slate-600">
        {label}
      </span>

      <span className="text-sm font-semibold text-slate-800">
        {value}
      </span>
    </div>
  );
}