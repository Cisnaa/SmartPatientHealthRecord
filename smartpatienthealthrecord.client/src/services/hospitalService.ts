import api from "./api";

const API = "/Hospital";

export interface HospitalProfile {
  hospitalId: number;
  hospitalCode: string;
  hospitalName: string;
  licenseNumber: string;
  registrationId: string;
  location: string;
  phone: string;
  email: string;
}

export interface UpdateHospitalProfile {
  hospitalName: string;
  location: string;
  phone: string;
  email: string;
}

export interface HospitalDashboardData {
  totalDoctors: number;
  totalPatients: number;
  patientVisits: number;
  recentVisits: { medicalRecordId: number; patientName: string; diagnosis: string; createdAt: string }[];
}

export interface HospitalDoctor { doctorCode: string; fullName: string; medicalRegistrationNumber: string; specialization: string; phone: string; email?: string; }
export interface HospitalPatient { patientCode: string; fullName: string; gender: string; dob: string; bloodGroup: string; phone: string; }

export const getHospitalProfile = async () => {
  return api.get<HospitalProfile>(`${API}/profile`);
};

export const updateHospitalProfile = (data: UpdateHospitalProfile) => api.put<HospitalProfile>(`${API}/profile`, data);

export const getHospitalDashboard = () => api.get<HospitalDashboardData>(`${API}/dashboard`);
export const getHospitalDoctors = (query = "") => api.get<HospitalDoctor[]>(`${API}/doctors`, { params: { query } });
export const getHospitalPatients = (query = "") => api.get<HospitalPatient[]>(`${API}/patients`, { params: { query } });
