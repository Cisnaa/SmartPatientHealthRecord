import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import {
  getMyMedicalRecords,
  type MedicalRecord,
} from "../services/medicalRecordService";
import {
  getMyMedicalDocuments,
  type MedicalDocument,
} from "../services/medicalDocumentService";
import { getPatientProfile } from "../services/patientService";
import type { PatientProfile } from "../types/auth";
import api from "../services/api";


export default function MedicalRecords() {
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);

  const [error, setError] = useState("");
  const [documentsLoading, setDocumentsLoading] = useState(true);

  const [documentPreviewUrl, setDocumentPreviewUrl] = useState("");
  const [documentPreviewType, setDocumentPreviewType] = useState("");
  const [documentPreviewName, setDocumentPreviewName] = useState("");

  useEffect(() => {
    Promise.all([
      getPatientProfile(),
      getMyMedicalRecords(),
      getMyMedicalDocuments(),
    ])
      .then(([profileResponse, recordsResponse, documentsResponse]) => {
        setPatient(profileResponse.data);
        setRecords(recordsResponse.data);
        setDocuments(documentsResponse.data);
      })
      .catch(() => {
        setError("Unable to load medical records. Please try again.");
      })
      .finally(() => {
        setDocumentsLoading(false);
      });
  }, []);

  const handleViewDocument = async (document: MedicalDocument) => {
  try {
    const response = await api.get(
      `/MedicalDocuments/${document.medicalDocumentId}/file`,
      {
        responseType: "blob",
      }
    );

    const url = URL.createObjectURL(response.data);

    setDocumentPreviewUrl(url);
    setDocumentPreviewType(document.fileType);
    setDocumentPreviewName(document.fileName);
  } catch (error) {
    console.error("Unable to open medical document:", error);
    alert("Unable to open this document.");
  }
};
  const closeDocumentPreview = () => {
    if (documentPreviewUrl) {
      URL.revokeObjectURL(documentPreviewUrl);
    }

    setDocumentPreviewUrl("");
    setDocumentPreviewType("");
    setDocumentPreviewName("");
  };

  if (error) {
    return <div className="p-10 text-red-700">{error}</div>;
  }

  if (!patient) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Loading medical records...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar patient={patient} />

        <main className="p-8">
          <h1 className="text-3xl font-bold">Medical Records</h1>

          <p className="mt-2 text-gray-500">
            Your doctor-created diagnoses, consultation notes, and medical
            documents.
          </p>

          {/* Medical Records */}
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
                    key={record.medicalRecordId}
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
                        {new Date(record.createdAt).toLocaleDateString()}
                      </time>
                    </div>

                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      <section>
                        <h3 className="font-semibold text-gray-700">
                          Symptoms
                        </h3>

                        <p className="mt-1 text-gray-600">
                          {record.symptoms || "Not recorded"}
                        </p>
                      </section>

                      <section>
                        <h3 className="font-semibold text-gray-700">
                          Doctor Notes
                        </h3>

                        <p className="mt-1 whitespace-pre-wrap text-gray-600">
                          {record.notes || "No notes provided"}
                        </p>
                      </section>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Medical Documents */}
          <section className="mt-10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Medical Documents
                </h2>

                <p className="mt-1 text-gray-500">
                  Documents uploaded by your doctors.
                </p>
              </div>
            </div>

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
                    key={document.medicalDocumentId}
                    className="rounded-2xl bg-white p-5 shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-2xl">
                        📄
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3
                          className="truncate font-semibold text-gray-800"
                          title={document.fileName}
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

                    <div className="mt-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                          document.processingStatus === "Completed"
                            ? "bg-green-100 text-green-700"
                            : document.processingStatus === "Failed"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {document.processingStatus}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleViewDocument(document)}
                      className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white transition hover:bg-blue-700"
                    >
                      View Document
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Document Preview Modal */}
      {documentPreviewUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b px-6 py-4">
              <div className="min-w-0">
                <h2
                  className="truncate text-lg font-bold text-gray-800"
                  title={documentPreviewName}
                >
                  {documentPreviewName}
                </h2>

                <p className="text-sm text-gray-500">
                  Medical Document
                </p>
              </div>

              <button
                type="button"
                onClick={closeDocumentPreview}
                className="ml-4 rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100 hover:text-gray-800"
              >
                ✕
              </button>
            </div>

            {/* Document */}
            <div className="flex-1 overflow-auto bg-gray-100 p-4">
              {documentPreviewType === "application/pdf" ? (
                <iframe
                  src={documentPreviewUrl}
                  title={documentPreviewName}
                  className="h-[75vh] w-full rounded-lg border bg-white"
                />
              ) : (
                <div className="flex min-h-[60vh] items-center justify-center">
                  <img
                    src={documentPreviewUrl}
                    alt={documentPreviewName}
                    className="max-h-[75vh] max-w-full rounded-lg object-contain shadow-md"
                  />
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t px-6 py-4">
              <button
                type="button"
                onClick={closeDocumentPreview}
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