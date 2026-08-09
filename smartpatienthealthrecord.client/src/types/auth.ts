export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  username: string;
  role: string;
}

export interface PatientProfile {
  patientId: number;
  fullName: string;
  gender: string;
  dob: string;
  bloodGroup: string;
  phone: string;
  address: string;
  emergencyContact: string;
  email?: string;
}

export type UpdatePatientProfile = Omit<PatientProfile, "patientId">;
