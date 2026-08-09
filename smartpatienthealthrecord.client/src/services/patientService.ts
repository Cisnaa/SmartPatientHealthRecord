import api from "./api";
import type { PatientProfile, UpdatePatientProfile } from "../types/auth";

const API = "/Patient";

export const getPatientProfile = async () => {
  return api.get<PatientProfile>(`${API}/profile`);
};

export const updatePatientProfile = async (data: UpdatePatientProfile) => {
  return api.put<PatientProfile>(`${API}/profile`, data);
};
