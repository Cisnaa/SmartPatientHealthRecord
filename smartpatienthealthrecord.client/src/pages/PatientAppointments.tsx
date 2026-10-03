import { useEffect, useState, useMemo } from "react";
import {
  Calendar,
  Clock,
  Plus,
  X,
  AlertCircle,
  CheckCircle2,
  XCircle,
  CalendarCheck,
  Stethoscope,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";
import {
  appointmentService,
  type AppointmentItem,
  type DoctorOption,
  type CreateAppointmentPayload,
} from "../services/appointmentService";

interface Props {
  patient: PatientProfile;
}

const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "14:00", "14:30",
  "15:00", "15:30", "16:00", "16:30",
];

export default function PatientAppointments({ patient }: Props) {
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("All");

  // Booking Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | "">("");
  const [appointmentDate, setAppointmentDate] = useState<string>("");
  const [appointmentTime, setAppointmentTime] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await appointmentService.getMyPatientAppointments();
      setAppointments(data);
    } catch {
      setError("Unable to load your appointments. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const data = await appointmentService.getAvailableDoctors();
      setDoctors(data);
      if (data.length > 0 && selectedDoctorId === "") {
        setSelectedDoctorId(data[0].doctorId);
      }
    } catch {
      console.error("Failed to load doctor list");
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
  }, []);

  // When doctor or date changes, fetch booked slots
  useEffect(() => {
    if (selectedDoctorId && appointmentDate) {
      appointmentService
        .getDoctorBookedSlots(Number(selectedDoctorId), appointmentDate)
        .then((slots) => setBookedSlots(slots))
        .catch(() => setBookedSlots([]));
    } else {
      setBookedSlots([]);
    }
  }, [selectedDoctorId, appointmentDate]);

  // Today's date in YYYY-MM-DD for min date
  const todayStr = useMemo(() => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  }, []);

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorId || !appointmentDate || !appointmentTime || !reason.trim()) {
      setBookingError("Please complete all required fields.");
      return;
    }

    try {
      setBookingLoading(true);
      setBookingError(null);
      const payload: CreateAppointmentPayload = {
        doctorId: Number(selectedDoctorId),
        appointmentDate,
        appointmentTime,
        reason: reason.trim(),
      };
      await appointmentService.createAppointment(payload);
      setBookingSuccess("Appointment requested successfully!");
      setTimeout(() => {
        setIsModalOpen(false);
        setBookingSuccess(null);
        setReason("");
        setAppointmentDate("");
        setAppointmentTime("");
        fetchAppointments();
      }, 1200);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Failed to book appointment.";
      setBookingError(typeof msg === "string" ? msg : "This time slot is no longer available.");
    } finally {
      setBookingLoading(false);
    }
  };

  const handleCancel = async (id: number) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      await appointmentService.updateAppointmentStatus(id, "Cancelled");
      setAppointments((prev) =>
        prev.map((a) => (a.appointmentId === id ? { ...a, status: "Cancelled" } : a))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to cancel appointment.");
    }
  };

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (filter === "All") return true;
      if (filter === "Pending") return a.status === "Pending";
      if (filter === "Confirmed") return a.status === "Confirmed";
      if (filter === "Completed") return a.status === "Completed";
      if (filter === "Cancelled/Rejected")
        return a.status === "Cancelled" || a.status === "Rejected";
      return true;
    });
  }, [appointments, filter]);

  const getStatusBadge = (status: AppointmentItem["status"]) => {
    switch (status) {
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-300 border border-amber-500/30 glow-amber-sm">
            <Clock size={12} /> Pending
          </span>
        );
      case "Confirmed":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300 border border-cyan-500/30 glow-cyan-sm">
            <CalendarCheck size={12} /> Confirmed
          </span>
        );
      case "Completed":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30 glow-emerald-sm">
            <CheckCircle2 size={12} /> Completed
          </span>
        );
      case "Rejected":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-300 border border-rose-500/30 glow-rose-sm">
            <XCircle size={12} /> Rejected
          </span>
        );
      case "Cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-400 border border-white/10">
            <XCircle size={12} /> Cancelled
          </span>
        );
    }
  };

  return (
    <div className="flex h-screen bg-ambient-canvas text-slate-100">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        <TopBar patient={patient} />

        <main className="p-6 md:p-8">
          <div className="mx-auto max-w-5xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                  Appointments
                </h1>
                <p className="mt-1 text-xs font-medium text-slate-400">
                  Manage your doctor consultations, bookings, and visit schedules.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(true);
                  setBookingError(null);
                  setBookingSuccess(null);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg glow-emerald-sm hover:from-emerald-400 hover:to-teal-500 transition active:scale-95"
              >
                <Plus size={18} />
                Book New Appointment
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-3">
              {["All", "Pending", "Confirmed", "Completed", "Cancelled/Rejected"].map((tab) => {
                const count =
                  tab === "All"
                    ? appointments.length
                    : tab === "Pending"
                    ? appointments.filter((a) => a.status === "Pending").length
                    : tab === "Confirmed"
                    ? appointments.filter((a) => a.status === "Confirmed").length
                    : tab === "Completed"
                    ? appointments.filter((a) => a.status === "Completed").length
                    : appointments.filter((a) => a.status === "Cancelled" || a.status === "Rejected").length;

                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      filter === tab
                        ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md glow-emerald-sm"
                        : "border border-white/10 bg-[#161B28] text-slate-300 hover:border-emerald-500/30 hover:bg-[#1a2131]"
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        filter === tab ? "bg-black/30 text-white" : "bg-white/10 text-slate-400"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Appointment Cards List */}
            {loading ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-12 text-center text-slate-400 shadow-xl">
                <Calendar className="mx-auto h-8 w-8 animate-bounce text-emerald-400" />
                <p className="mt-3 text-sm text-white">Loading appointments...</p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 text-center text-rose-300 shadow-xl">
                <p>{error}</p>
                <button
                  onClick={fetchAppointments}
                  className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-500"
                >
                  Retry
                </button>
              </div>
            ) : filteredAppointments.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-12 text-center shadow-xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#161B28] border border-white/5 text-slate-400">
                  <CalendarCheck size={28} />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">
                  No appointments found
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  You do not have any {filter !== "All" ? filter.toLowerCase() : ""} appointments.
                </p>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 glow-emerald-sm transition"
                >
                  <Plus size={16} /> Request an Appointment
                </button>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredAppointments.map((app) => (
                  <div
                    key={app.appointmentId}
                    className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121622] p-5 shadow-xl transition hover:border-white/20"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-bold">
                            <Stethoscope size={22} />
                          </div>
                          <div>
                            <h3 className="font-bold text-white">
                              Dr. {app.doctorName}
                            </h3>
                            <p className="text-xs text-slate-400">
                              {app.doctorSpecialization}
                            </p>
                          </div>
                        </div>

                        <div>{getStatusBadge(app.status)}</div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.06] bg-[#161B28] p-3 text-xs text-slate-300">
                        <div className="flex items-center gap-1.5 font-medium">
                          <Calendar size={14} className="text-emerald-400" />
                          <span>
                            {new Date(app.appointmentDate).toLocaleDateString(undefined, {
                              dateStyle: "medium",
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 font-medium">
                          <Clock size={14} className="text-emerald-400" />
                          <span>{app.appointmentTime}</span>
                        </div>
                      </div>

                      <div className="mt-3">
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          Reason for Visit
                        </p>
                        <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                          {app.reason}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs text-slate-400">
                      <span>
                        Requested {new Date(app.createdAt).toLocaleDateString()}
                      </span>

                      {(app.status === "Pending" || app.status === "Confirmed") && (
                        <button
                          type="button"
                          onClick={() => handleCancel(app.appointmentId)}
                          className="font-semibold text-rose-400 hover:text-rose-300 transition"
                        >
                          Cancel Appointment
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#121622] shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#161B28] px-6 py-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-400" />
                <h3 className="font-bold text-white">Request Appointment</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleBookSubmit} className="p-6 space-y-4">
              {bookingError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 text-sm text-rose-300">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{bookingError}</span>
                </div>
              )}

              {bookingSuccess && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-sm text-emerald-300">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>{bookingSuccess}</span>
                </div>
              )}

              {/* Select Doctor */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Select Doctor *
                </label>
                <select
                  value={selectedDoctorId}
                  onChange={(e) => setSelectedDoctorId(Number(e.target.value))}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
                >
                  <option value="" disabled>
                    -- Select a Doctor --
                  </option>
                  {doctors.map((d) => (
                    <option key={d.doctorId} value={d.doctorId}>
                      Dr. {d.fullName} ({d.specialization}) {d.hospitalName ? `— ${d.hospitalName}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Appointment Date *
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={appointmentDate}
                  onChange={(e) => {
                    setAppointmentDate(e.target.value);
                    setAppointmentTime("");
                  }}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
                />
              </div>

              {/* Available Time Slots */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Select Time Slot *
                </label>
                {!appointmentDate ? (
                  <p className="text-xs text-slate-500 italic">
                    Please pick a date first to view available times.
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = appointmentTime === slot;

                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setAppointmentTime(slot)}
                          className={`rounded-lg py-2 text-xs font-semibold transition ${
                            isBooked
                              ? "bg-white/5 text-slate-600 line-through cursor-not-allowed"
                              : isSelected
                              ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md glow-emerald-sm"
                              : "border border-white/5 bg-[#161B28] text-slate-300 hover:border-emerald-500/30 hover:bg-[#1a2131]"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Reason for Consultation *
                </label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="E.g., Routine health checkup, follow-up on lab tests, fever..."
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/20"
                />
              </div>

              {/* Submit Buttons */}
              <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg glow-emerald-sm hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 transition"
                >
                  {bookingLoading ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
