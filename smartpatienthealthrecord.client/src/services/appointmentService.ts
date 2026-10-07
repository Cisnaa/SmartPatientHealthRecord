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

/**
 * Parses appointment date and time into a valid Date object in user local time.
 * Handles dates in "YYYY-MM-DD" or ISO format, and time in 24hr or 12hr AM/PM format.
 */
export const getAppointmentDateTime = (
  appointmentDate?: string | null,
  appointmentTime?: string | null
): Date | null => {
  if (!appointmentDate) return null;
  try {
    const dateStr = appointmentDate.split("T")[0];
    const parts = dateStr.split("-").map((v) => parseInt(v, 10));
    if (parts.length < 3 || isNaN(parts[0]) || isNaN(parts[1]) || isNaN(parts[2])) {
      return null;
    }
    const year = parts[0];
    const month = parts[1] - 1;
    const day = parts[2];

    let hours = 0;
    let minutes = 0;
    if (appointmentTime) {
      const timeTrim = appointmentTime.trim();
      const isPm = /pm/i.test(timeTrim);
      const isAm = /am/i.test(timeTrim);
      const timeParts = timeTrim.replace(/(am|pm)/i, "").trim().split(":");
      if (timeParts.length >= 2) {
        hours = parseInt(timeParts[0], 10) || 0;
        minutes = parseInt(timeParts[1], 10) || 0;
        if (isPm && hours < 12) hours += 12;
        if (isAm && hours === 12) hours = 0;
      }
    }

    const dt = new Date(year, month, day, hours, minutes, 0, 0);
    return isNaN(dt.getTime()) ? null : dt;
  } catch {
    return null;
  }
};

/**
 * Returns true if the appointment date & time has not yet passed.
 */
export const isAppointmentUpcoming = (
  appointment: { appointmentDate: string; appointmentTime?: string | null },
  referenceDate = new Date()
): boolean => {
  const dt = getAppointmentDateTime(appointment.appointmentDate, appointment.appointmentTime);
  if (!dt) return false;
  return dt.getTime() > referenceDate.getTime();
};
