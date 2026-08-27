import api from "./api";

export interface DoctorProfile { doctorId: number; doctorCode: string; fullName: string; medicalRegistrationNumber: string; specialization: string; phone: string; email?: string; hospitalId?: number; hospitalName?: string; hospitalCode?: string; }
export interface DoctorPatient { patientId: number; fullName: string; gender: string; dob: string; bloodGroup: string; phone: string; }
export interface DashboardMedicalRecord { medicalRecordId: number; patientName: string; diagnosis: string; createdAt: string; }
export interface DoctorDashboardData { activePatients: number; totalRecords: number; recentReports: DashboardMedicalRecord[]; }

export const getDoctorProfile = () => api.get<DoctorProfile>("/Doctor/profile");
export const getDoctorDashboard = () => api.get<DoctorDashboardData>("/Doctor/dashboard");
export interface UpdateDoctorProfile {
  fullName: string;
  specialization: string;
  phone: string;
  email: string;
}

export const updateDoctorProfile = async (
  data: UpdateDoctorProfile
) => {
  return api.put("/Doctor/profile", data);
};
export const searchPatients = (query: string) => api.get<DoctorPatient[]>("/Doctor/patients", { params: { query } });
export const getDoctorPatient = (patientId: number) => api.get<DoctorPatient>(`/Doctor/patients/${patientId}`);
