import axios from "axios";

const API = "http://localhost:5079/api/Auth";

export const register = async (data: any) => {
  return axios.post(`${API}/register`, data);
};

export const login = async (data: any) => {
  return axios.post(`${API}/login`, data);
};