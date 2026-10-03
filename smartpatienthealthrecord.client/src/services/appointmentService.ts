import api from "./api";

export interface AppointmentItem {
  appointmentId: number;
  patientId: number;
  patientName: string;
  patientCode: string;
  doctorId: number;
  doctorName: string;
  doctorSpecialization: string;
  appointmentDate: string; // YYYY-MM-DD
  appointmentTime: string; // HH:mm
  reason: string;
  status: "Pending" | "Confirmed" | "Rejected" | "Cancelled" | "Completed";
  medicalRecordId?: number | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface DoctorOption {
  doctorId: number;
  fullName: string;
  specialization: string;
  doctorCode: string;
  hospitalName?: string;
  consultationFee?: number;
}

export interface CreateAppointmentPayload {
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
}

export interface ConsultationFromAppointmentPayload {
  diagnosis: string;
  symptoms: string;
  notes: string;
}

export const appointmentService = {
  async getMyPatientAppointments(): Promise<AppointmentItem[]> {
    const res = await api.get<AppointmentItem[]>("/Appointments/my");
    return res.data;
  },

  async getDoctorAppointments(): Promise<AppointmentItem[]> {
    const res = await api.get<AppointmentItem[]>("/Appointments/doctor");
    return res.data;
  },

  async getAvailableDoctors(): Promise<DoctorOption[]> {
    const res = await api.get<DoctorOption[]>("/Appointments/doctors");
    return res.data;
  },

  async getDoctorBookedSlots(doctorId: number, date: string): Promise<string[]> {
    const res = await api.get<string[]>(`/Appointments/doctor/${doctorId}/booked-slots?date=${encodeURIComponent(date)}`);
    return res.data;
  },

  async createAppointment(payload: CreateAppointmentPayload): Promise<AppointmentItem> {
    const res = await api.post<AppointmentItem>("/Appointments", payload);
    return res.data;
  },

  async updateAppointmentStatus(id: number, status: string): Promise<AppointmentItem> {
    const res = await api.put<AppointmentItem>(`/Appointments/${id}/status`, { status });
    return res.data;
  },

  async createConsultation(id: number, payload: ConsultationFromAppointmentPayload): Promise<{ appointment: AppointmentItem; medicalRecordId: number }> {
    const res = await api.post<{ appointment: AppointmentItem; medicalRecordId: number }>(`/Appointments/${id}/consultation`, payload);
    return res.data;
  },
};
