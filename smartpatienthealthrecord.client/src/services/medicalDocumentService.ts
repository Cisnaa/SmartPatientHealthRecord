import api from "./api";

export interface MedicalDocument {
  medicalDocumentId: number;
  patientId: number;
  uploadedByDoctorId: number;
  fileName: string;
  fileType: string;
  filePath: string;
  uploadedAt: string;
  processingStatus: string;
  ocrText?: string | null;
}

export const getMyMedicalDocuments = () =>
  api.get<MedicalDocument[]>("/MedicalDocuments/my");