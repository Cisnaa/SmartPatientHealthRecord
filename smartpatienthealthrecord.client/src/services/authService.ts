import api from "./api";
import type { LoginRequest, LoginResponse, RegisterResponse } from "../types/auth";

const API = "/Auth";

export const register = async (data: any) => {
  return api.post<RegisterResponse>(`${API}/register`, data);
};

export const login = async (data: LoginRequest) => {
  return api.post<LoginResponse>(`${API}/login`, data);
};
