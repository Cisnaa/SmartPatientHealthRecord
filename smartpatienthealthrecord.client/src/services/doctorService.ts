import api from "./api";

export interface DoctorProfile { doctorId: number; doctorCode: string; fullName: string; medicalRegistrationNumber: string; specialization: string; phone: string; email?: string; hospitalId?: number; hospitalName?: string; }
export interface DoctorPatient { patientId: number; fullName: string; gender: string; dob: string; bloodGroup: string; phone: string; }

export const getDoctorProfile = () => api.get<DoctorProfile>("/Doctor/profile");
export const searchPatients = (query: string) => api.get<DoctorPatient[]>("/Doctor/patients", { params: { query } });
export const getDoctorPatient = (patientId: number) => api.get<DoctorPatient>(`/Doctor/patients/${patientId}`);
