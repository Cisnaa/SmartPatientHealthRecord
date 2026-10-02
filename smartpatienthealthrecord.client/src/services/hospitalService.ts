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
  totalMedicalRecords: number;

  recentVisits: {
    medicalRecordId: number;
    patientName: string;
    diagnosis: string;
    createdAt: string;
  }[];
}

export interface HospitalDoctor {
  doctorCode: string;
  fullName: string;
  medicalRegistrationNumber: string;
  specialization: string;
  phone: string;
  email?: string;
}

export interface HospitalDoctorDetails {
  doctorCode: string;
  fullName: string;
  medicalRegistrationNumber: string;
  specialization: string;
  phone: string;
  email?: string;
}

export interface HospitalPatient {
  patientCode: string;
  fullName: string;
  gender: string;
  dob: string;
  bloodGroup: string;
  phone: string;
}

export interface HospitalPatientMedicalRecord {
  medicalRecordId: number;
  doctorName: string;
  doctorCode: string;
  diagnosis: string;
  symptoms: string;
  notes: string;
  createdAt: string;
}

export interface HospitalPatientDetails {
  patientCode: string;
  fullName: string;
  gender: string;
  dob: string;
  occupation: string;
  bloodGroup: string;
  phone: string;
  address: string;
  emergencyContact: string;
  medicalRecords: HospitalPatientMedicalRecord[];
}

export interface HospitalMedicalRecord {
  medicalRecordId: number;
  patientName: string;
  patientCode: string;
  doctorName: string;
  doctorCode: string;
  diagnosis: string;
  symptoms: string;
  notes: string;
  createdAt: string;
}

export const getHospitalProfile = async () => {
  return api.get<HospitalProfile>(`${API}/profile`);
};

export const updateHospitalProfile = (
  data: UpdateHospitalProfile
) => {
  return api.put<HospitalProfile>(
    `${API}/profile`,
    data
  );
};

export const getHospitalDashboard = () => {
  return api.get<HospitalDashboardData>(
    `${API}/dashboard`
  );
};

export const getHospitalDoctors = (query = "") => {
  return api.get<HospitalDoctor[]>(
    `${API}/doctors`,
    {
      params: { query },
    }
  );
};

/* Get complete details of one doctor */
export const getHospitalDoctorDetails = (
  doctorCode: string
) => {
  return api.get<HospitalDoctorDetails>(
    `${API}/doctors/${encodeURIComponent(doctorCode)}`
  );
};

export const getHospitalPatients = (query = "") => {
  return api.get<HospitalPatient[]>(
    `${API}/patients`,
    {
      params: { query },
    }
  );
};

/* NEW: Get complete details and medical history of one patient */
export const getHospitalPatientDetails = (
  patientCode: string
) => {
  return api.get<HospitalPatientDetails>(
    `${API}/patients/${encodeURIComponent(patientCode)}`
  );
};

export const getHospitalMedicalRecords = (query = "") => {
  return api.get<HospitalMedicalRecord[]>(
    `${API}/medical-records`,
    {
      params: { query },
    }
  );
};

export const getHospitalMedicalRecordDetails = (medicalRecordId: number) => {
  return api.get<HospitalMedicalRecord>(
    `${API}/medical-records/${medicalRecordId}`
  );
};
