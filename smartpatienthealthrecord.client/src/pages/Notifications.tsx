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
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";
import { notificationService, type NotificationItem } from "../services/notificationService";

interface Props {
  patient: PatientProfile;
}

type FilterType = "All" | "Unread" | "Medical" | "Appointments";

export default function Notifications({ patient }: Props) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("All");
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await notificationService.getMyNotifications();
      setNotifications(data);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("notifications-updated"));
      }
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
      navigate("/appointments");
    } else if (item.type === "MedicalDocument" || item.type === "MedicalRecord") {
      navigate("/medical-records");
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
    <div className="flex h-screen bg-ambient-canvas text-slate-100">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        <TopBar patient={patient} />

        <main className="p-6 md:p-8">
          <div className="mx-auto max-w-4xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                  Notifications &amp; Alerts
                </h1>
                <p className="mt-1 text-xs text-slate-400 font-medium">
                  Stay updated with medical records, lab reports, and doctor appointments.
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#161B28] px-4 py-2.5 text-xs font-semibold text-slate-300 shadow-md hover:border-emerald-500/30 hover:bg-[#1c2233] transition"
                >
                  <CheckCheck className="h-4 w-4 text-emerald-400" />
                  Mark all as read
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-3">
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

            {/* Content List */}
            {loading ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-12 text-center text-slate-400 shadow-xl">
                <Bell className="mx-auto h-8 w-8 animate-bounce text-emerald-400" />
                <p className="mt-3 text-sm text-white">Loading your notifications...</p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 text-center text-rose-300 shadow-xl">
                <p>{error}</p>
                <button
                  onClick={fetchNotifications}
                  className="mt-3 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-500"
                >
                  Retry
                </button>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-12 text-center shadow-xl">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#161B28] border border-white/5 text-slate-400">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="mt-4 text-base font-bold text-white">
                  No {filter !== "All" ? filter.toLowerCase() : ""} notifications found
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  You are completely caught up! New notifications will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredNotifications.map((notif) => (
                  <div
                    key={notif.notificationId}
                    onClick={() => handleNavigate(notif)}
                    className={`group relative flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-5 transition hover:shadow-xl ${
                      !notif.isRead
                        ? "border-emerald-500/30 bg-[#161B28] shadow-lg ring-1 ring-emerald-500/20 glow-emerald-sm"
                        : "border-white/[0.08] bg-[#121622] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0E121B] border border-white/10 shadow-sm">
                        {getIcon(notif.type)}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4
                            className={`text-sm ${
                              !notif.isRead ? "font-bold text-white" : "font-medium text-slate-300"
                            }`}
                          >
                            {notif.title}
                          </h4>
                          {!notif.isRead && (
                            <span className="inline-flex items-center rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300 glow-emerald-sm">
                              New
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                          {notif.message}
                        </p>

                        <div className="mt-2.5 flex items-center gap-4 text-xs text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} />
                            {new Date(notif.createdAt).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </span>
                          <span className="rounded-md border border-white/10 bg-[#0E121B] px-2 py-0.5 text-[11px] font-medium text-slate-400">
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
                          className="rounded-lg border border-white/10 bg-[#0E121B] px-3 py-1.5 text-xs font-semibold text-slate-300 shadow-sm hover:border-emerald-500/30 hover:text-white transition"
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