export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: string;
  aadhaarNumber?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  role: string;
  displayId: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  username: string;
  role: string;
}

export interface PatientProfile {
  patientId: number;
  patientCode: string;
  fullName: string;
  gender: string;
  dob: string;
  bloodGroup: string;
  phone: string;
  address: string;
  emergencyContact: string;
  email?: string;
}

export type UpdatePatientProfile = Omit<
  PatientProfile,
  "patientId" | "patientCode"
>;
