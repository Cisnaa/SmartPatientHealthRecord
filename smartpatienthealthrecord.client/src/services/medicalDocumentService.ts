import api from "./api";

export interface MedicalDocument {
  medicalDocumentId: number;
  patientId: number;
  medicalRecordId?: number | null;
  uploadedByDoctorId: number;
  fileName: string;
  fileType: string;
  filePath: string;
  uploadedAt: string;
  processingStatus: string;
  ocrText?: string | null;
  testResults?: MedicalTestResult[];
}

export interface MedicalTestResult {
  medicalTestResultId: number;
  medicalDocumentId: number;
  testName: string;
  resultValue: string;
  unit?: string | null;
  referenceRange?: string | null;
  status: string;
}
export interface MedicalSummary {
  medicalDocumentId: number;
  summary: string;
  totalTests: number;
  normalTests: number;
  highTests: number;
  lowTests: number;
  unknownTests: number;
  abnormalResults: string[];
}

export const getMyMedicalDocuments = () =>
  api.get<MedicalDocument[]>(
    "/MedicalDocuments/my"
  );

export const getMedicalTestResults = (
  medicalDocumentId: number
) =>
  api.get<MedicalTestResult[]>(
    `/MedicalDocuments/${medicalDocumentId}/results`
  );

export const getMedicalSummary = (
  medicalDocumentId: number
) =>
  api.get<MedicalSummary>(
    `/MedicalDocuments/${medicalDocumentId}/summary`
  );

// Runs OCR + medical information extraction for a document.
// Reuses the existing backend endpoint POST /MedicalDocuments/{id}/ocr.
export const runOcr = (medicalDocumentId: number) =>
  api.post<MedicalDocument>(
    `/MedicalDocuments/${medicalDocumentId}/ocr`
  );

export const uploadMedicalDocument = (
  patientId: number,
  file: File,
  medicalRecordId?: number | null
) => {
  const formData = new FormData();
  formData.append("PatientId", String(patientId));
  formData.append("File", file);
  if (medicalRecordId) {
    formData.append("MedicalRecordId", String(medicalRecordId));
  }
  return api.post<MedicalDocument>("/MedicalDocuments", formData);
};

export const getPatientMedicalDocuments = (patientId: number) =>
  api.get<MedicalDocument[]>(`/MedicalDocuments/patient/${patientId}`);

