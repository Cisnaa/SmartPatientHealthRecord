import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Calendar,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  CheckCheck,
} from "lucide-react";
import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import { getDoctorProfile, type DoctorProfile } from "../services/doctorService";
import { notificationService, type NotificationItem } from "../services/notificationService";

type FilterType = "All" | "Unread" | "Medical" | "Appointments";

export default function DoctorNotifications() {
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("All");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    getDoctorProfile()
      .then((res) => setDoctor(res.data))
      .catch(() => console.error("Could not fetch doctor profile"));
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await notificationService.getMyNotifications();
      setNotifications(data);
    } catch {
      setError("Failed to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.notificationId === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNavigate = (item: NotificationItem) => {
    handleMarkAsRead(item.notificationId);
    if (item.type === "Appointment") {
      navigate("/doctor/appointments");
    } else if (item.type === "MedicalDocument" || item.type === "MedicalRecord") {
      navigate("/doctor/medical-records");
    }
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === "Unread") return !n.isRead;
      if (filter === "Medical") return n.type === "MedicalDocument" || n.type === "MedicalRecord";
      if (filter === "Appointments") return n.type === "Appointment";
      return true;
    });
  }, [notifications, filter]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  const getIcon = (type: string) => {
    switch (type) {
      case "Appointment":
        return <Calendar className="h-5 w-5 text-amber-500" />;
      case "MedicalRecord":
        return <FileText className="h-5 w-5 text-emerald-500" />;
      case "MedicalDocument":
        return <FileText className="h-5 w-5 text-blue-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-indigo-500" />;
    }
  };

  return (
    <div className="relative flex h-screen bg-ambient-canvas text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-cyan-500/5 blur-[140px]" />

      <DoctorSidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        {doctor && <DoctorTopBar doctor={doctor} />}

        <main className="p-6 md:p-8">
          <div className="mx-auto max-w-4xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 tracking-wider uppercase mb-2">
                  System Alerts
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                  Doctor Notifications
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  Patient appointment requests, schedule cancellations, and medical updates.
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#131722] px-4 py-2.5 text-xs font-semibold text-slate-200 shadow-sm transition hover:border-white/[0.25] hover:text-white"
                >
                  <CheckCheck className="h-4 w-4 text-emerald-400" />
                  Mark all as read
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.06] pb-3">
              {(["All", "Unread", "Medical", "Appointments"] as FilterType[]).map((tab) => {
                const count =
                  tab === "All"
                    ? notifications.length
                    : tab === "Unread"
                    ? unreadCount
                    : tab === "Medical"
                    ? notifications.filter((n) => n.type === "MedicalDocument" || n.type === "MedicalRecord").length
                    : notifications.filter((n) => n.type === "Appointment").length;

                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition ${
                      filter === tab
                        ? "bg-emerald-500 text-slate-950 font-semibold shadow-lg shadow-emerald-500/20 glow-emerald-sm"
                        : "border border-white/[0.08] bg-[#131722] text-slate-400 hover:text-white hover:border-white/[0.16]"
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        filter === tab ? "bg-slate-950/20 text-slate-950" : "bg-white/[0.06] text-slate-400"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Content List */}
            {loading ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center text-slate-400">
                <Bell className="mx-auto h-8 w-8 animate-bounce text-emerald-400" />
                <p className="mt-3 text-sm">Loading doctor notifications...</p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-rose-300">
                <p>{error}</p>
                <button
                  onClick={fetchNotifications}
                  className="mt-3 rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white"
                >
                  Retry
                </button>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#131722] p-12 text-center shadow-xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#0E121B] text-emerald-400">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">
                  No {filter !== "All" ? filter.toLowerCase() : ""} notifications found
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  All caught up! Real notifications will appear when patients request or update appointments.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredNotifications.map((notif) => (
                  <div
                    key={notif.notificationId}
                    onClick={() => handleNavigate(notif)}
                    className={`group relative flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-5 transition hover:border-white/[0.2] ${
                      !notif.isRead
                        ? "border-emerald-500/30 bg-[#131722] shadow-lg shadow-emerald-500/5"
                        : "border-white/[0.06] bg-[#0E121B]/80 hover:bg-[#0E121B]"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#0E121B]">
                        {getIcon(notif.type)}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4
                            className={`text-base ${
                              !notif.isRead ? "font-bold text-white" : "font-medium text-slate-300"
                            }`}
                          >
                            {notif.title}
                          </h4>
                          {!notif.isRead && (
                            <span className="inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                              New
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                          {notif.message}
                        </p>

                        <div className="mt-2.5 flex items-center gap-4 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 font-mono">
                            <Clock size={12} />
                            {new Date(notif.createdAt).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </span>
                          <span className="rounded-md border border-white/[0.06] bg-white/[0.04] px-2 py-0.5 font-medium text-slate-400">
                            {notif.type}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {!notif.isRead && (
                        <button
                          type="button"
                          onClick={(e) => handleMarkAsRead(notif.notificationId, e)}
                          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                        >
                          Mark as read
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
    </div>
  );
}