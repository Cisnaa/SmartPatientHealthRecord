import api from "./api";

export interface MedicalRecord {
  medicalRecordId: number;
  patientId: number;
  doctorId: number;
  doctorName: string;
  diagnosis: string;
  symptoms: string;
  notes: string;
  createdAt: string;
}

export const getMyMedicalRecords = () => api.get<MedicalRecord[]>("/MedicalRecords/my");

export const getPatientMedicalRecords = (patientId: number) => api.get<MedicalRecord[]>(`/MedicalRecords/patient/${patientId}`);
export const createMedicalRecord = (data: { patientId: number; diagnosis: string; symptoms: string; notes: string }) => api.post<MedicalRecord>("/MedicalRecords", data);
