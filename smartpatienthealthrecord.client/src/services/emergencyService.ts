import axios from "axios";
import api from "./api";

const BASE_URL = "http://localhost:5079/api";

export interface EmergencyProfile {
  bloodGroup: string;
  shareBloodGroup: boolean;
  emergencyContactName: string;
  emergencyContactPhone: string;
  shareEmergencyContact: boolean;
  emergencyInformation: string;
  shareEmergencyInformation: boolean;
  isEnabled: boolean;
  updatedAt: string | null;
}

export interface UpdateEmergencyProfileRequest {
  bloodGroup?: string;
  shareBloodGroup: boolean;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  shareEmergencyContact: boolean;
  emergencyInformation?: string;
  shareEmergencyInformation: boolean;
  isEnabled: boolean;
}

export interface CreateEmergencyAccessResponse {
  sessionId: number;
  token: string;
  accessUrl: string;
  createdAt: string;
  expiresAt: string;
  remainingSeconds: number;
}

export interface ActiveEmergencySession {
  hasActiveSession: boolean;
  sessionId?: number;
  createdAt?: string;
  expiresAt?: string;
  remainingSeconds: number;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
  sharedItems: string[];
}

export interface EmergencyAccessView {
  patientName: string;
  patientCode: string;
  bloodGroup?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  emergencyInformation?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
  createdAt: string;
  expiresAt: string;
  remainingSeconds: number;
  isActive: boolean;
}

export interface EmergencyDispatchAuditDto {
  id: number;
  eventType: string;
  createdAt: string;
  actorId?: string | null;
  details?: string | null;
}

export interface EmergencyRequestDto {
  id: number;
  patientId: number;
  patientName: string;
  patientCode: string;
  bloodGroup?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  emergencyInformation?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  locationCapturedAt?: string | null;
  locationAddress?: string | null;
  createdAt: string;
  status: "Pending" | "Received" | "DispatcherViewed" | "AmbulanceDispatched" | "Completed" | "Cancelled";
  phoneCallInitiatedAt?: string | null;
  dispatcherViewedAt?: string | null;
  dispatcherViewedBy?: string | null;
  dispatchedAt?: string | null;
  dispatchedBy?: string | null;
  ambulanceNotes?: string | null;
  completedAt?: string | null;
  completedBy?: string | null;
  auditLogs: EmergencyDispatchAuditDto[];
}

export interface CreateEmergencyRequestPayload {
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
}

export const emergencyService = {
  // Patient-facing: Load emergency profile settings
  getEmergencyProfile: async (): Promise<EmergencyProfile> => {
    const res = await api.get<EmergencyProfile>("/EmergencyProfile");
    return res.data;
  },

  // Patient-facing: Update emergency profile settings
  updateEmergencyProfile: async (
    data: UpdateEmergencyProfileRequest
  ): Promise<EmergencyProfile> => {
    const res = await api.put<EmergencyProfile>("/EmergencyProfile", data);
    return res.data;
  },

  // Patient-facing: Create 15-minute emergency access session
  createEmergencyAccess: async (location?: {
    latitude?: number | null;
    longitude?: number | null;
    address?: string | null;
  }): Promise<CreateEmergencyAccessResponse> => {
    const res = await api.post<CreateEmergencyAccessResponse>(
      "/EmergencyAccess/create",
      location || {}
    );
    return res.data;
  },

  // Patient-facing: Check current active emergency session
  getActiveSession: async (): Promise<ActiveEmergencySession> => {
    const res = await api.get<ActiveEmergencySession>("/EmergencyAccess/active");
    return res.data;
  },

  // Patient-facing: Revoke an active emergency session immediately
  revokeEmergencyAccess: async (
    sessionId: number
  ): Promise<{ message: string }> => {
    const res = await api.post<{ message: string }>(
      `/EmergencyAccess/${sessionId}/revoke`
    );
    return res.data;
  },

  // Public / Anonymous: View temporary emergency medical information
  viewEmergencyAccess: async (token: string): Promise<EmergencyAccessView> => {
    const res = await axios.get<EmergencyAccessView>(
      `${BASE_URL}/EmergencyAccess/view/${token}`
    );
    return res.data;
  },

  // =========================================================================
  // DEMO EMERGENCY DISPATCH SYSTEM (PATIENT & CONTROL ROOM)
  // =========================================================================

  // Patient: Create emergency request (triggered by CALL 108)
  createEmergencyRequest: async (
    payload?: CreateEmergencyRequestPayload
  ): Promise<EmergencyRequestDto> => {
    const res = await api.post<EmergencyRequestDto>(
      "/EmergencyRequests",
      payload || {}
    );
    return res.data;
  },

  // Patient: Get current active emergency request
  getActiveEmergencyRequest: async (): Promise<EmergencyRequestDto | null> => {
    const res = await api.get<EmergencyRequestDto | null>(
      "/EmergencyRequests/active"
    );
    return res.data;
  },

  // Patient / Dispatcher: Get specific emergency request by ID
  getEmergencyRequestById: async (
    id: number
  ): Promise<EmergencyRequestDto> => {
    const res = await api.get<EmergencyRequestDto>(
      `/EmergencyRequests/${id}`
    );
    return res.data;
  },

  // Patient: Cancel active emergency request
  cancelEmergencyRequest: async (
    id: number
  ): Promise<EmergencyRequestDto> => {
    const res = await api.post<EmergencyRequestDto>(
      `/EmergencyRequests/${id}/cancel`
    );
    return res.data;
  },

  // Dispatcher: Get all emergency requests
  getDispatchRequests: async (
    status?: string,
    activeOnly: boolean = false
  ): Promise<EmergencyRequestDto[]> => {
    const params: Record<string, any> = {};
    if (status && status !== "All") params.status = status;
    if (activeOnly) params.activeOnly = true;

    const res = await api.get<EmergencyRequestDto[]>(
      "/EmergencyDispatch/requests",
      { params }
    );
    return res.data;
  },

  // Dispatcher: Get request by ID
  getDispatchRequestById: async (
    id: number
  ): Promise<EmergencyRequestDto> => {
    const res = await api.get<EmergencyRequestDto>(
      `/EmergencyDispatch/requests/${id}`
    );
    return res.data;
  },

  // Dispatcher: Mark emergency as viewed
  markDispatcherViewed: async (
    id: number
  ): Promise<EmergencyRequestDto> => {
    const res = await api.post<EmergencyRequestDto>(
      `/EmergencyDispatch/requests/${id}/view`
    );
    return res.data;
  },

  // Dispatcher: Simulate ambulance dispatch
  dispatchAmbulance: async (
    id: number,
    notes?: string
  ): Promise<EmergencyRequestDto> => {
    const res = await api.post<EmergencyRequestDto>(
      `/EmergencyDispatch/requests/${id}/dispatch`,
      { notes }
    );
    return res.data;
  },

  // Dispatcher: Mark emergency as completed
  completeEmergency: async (
    id: number,
    notes?: string
  ): Promise<EmergencyRequestDto> => {
    const res = await api.post<EmergencyRequestDto>(
      `/EmergencyDispatch/requests/${id}/complete`,
      { notes }
    );
    return res.data;
  },

  // Geocoding helper: Search location / landmark / campus in Kerala / India
  searchLocation: async (query: string): Promise<Array<{ display_name: string; lat: string; lon: string }>> => {
    try {
      const res = await api.get<any[]>("/EmergencyRequests/search-location", {
        params: { query },
      });
      return res.data || [];
    } catch {
      return [];
    }
  },

  // Reverse geocoding helper: Get human-readable address from lat/lon
  reverseGeocode: async (lat: number, lon: number): Promise<string> => {
    try {
      const res = await api.get<{ display_name?: string }>("/EmergencyRequests/reverse-geocode", {
        params: { lat, lon },
      });
      if (res.data?.display_name) {
        return res.data.display_name;
      }
    } catch {
      // fallback
    }
    try {
      const res2 = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
      );
      if (res2.ok) {
        const d = await res2.json();
        const parts = [d.locality, d.city, d.principalSubdivision].filter(Boolean);
        if (parts.length > 0) return parts.join(", ");
      }
    } catch {
      // fallback
    }
    return `${lat.toFixed(5)}°, ${lon.toFixed(5)}°`;
  },
};

/**
 * Accurately parses date strings returned by backend / database.
 * If the string has no timezone indicator ('Z' or offset), it treats it as UTC,
 * ensuring it converts accurately to the user's local timezone (e.g. IST).
 */
export function parseAsLocalDate(dateInput: string | Date | null | undefined): Date {
  if (!dateInput) return new Date();
  if (dateInput instanceof Date) return dateInput;
  let s = String(dateInput).trim();
  if (!s) return new Date();
  if (!s.endsWith("Z") && !/[+-]\d{2}(:\d{2})?$/.test(s)) {
    s = s + "Z";
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? new Date() : d;
}

export function formatToLocalTime(
  dateInput: string | Date | null | undefined,
  includeSeconds = false
): string {
  if (!dateInput) return "--:--";
  const d = parseAsLocalDate(dateInput);
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: includeSeconds ? "2-digit" : undefined,
    hour12: true,
  });
}

export function formatToLocalDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "---";
  const d = parseAsLocalDate(dateInput);
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
