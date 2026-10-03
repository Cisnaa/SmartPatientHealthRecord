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
    <div className="flex h-screen bg-slate-50">
      <DoctorSidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        {doctor && <DoctorTopBar doctor={doctor} />}

        <main className="p-6 md:p-8">
          <div className="mx-auto max-w-4xl space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                  Doctor Notifications
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Patient appointment requests, schedule cancellations, and medical updates.
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50"
                >
                  <CheckCheck className="h-4 w-4 text-emerald-600" />
                  Mark all as read
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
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
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                      filter === tab
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        filter === tab ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-500"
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
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-400">
                <Bell className="mx-auto h-8 w-8 animate-bounce text-emerald-400" />
                <p className="mt-3 text-sm">Loading doctor notifications...</p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
                <p>{error}</p>
                <button
                  onClick={fetchNotifications}
                  className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Retry
                </button>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-800">
                  No {filter !== "All" ? filter.toLowerCase() : ""} notifications found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  All caught up! Real notifications will appear when patients request or update appointments.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredNotifications.map((notif) => (
                  <div
                    key={notif.notificationId}
                    onClick={() => handleNavigate(notif)}
                    className={`group relative flex cursor-pointer items-start justify-between gap-4 rounded-2xl border p-5 transition hover:shadow-md ${
                      !notif.isRead
                        ? "border-emerald-200 bg-emerald-50/30"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-100">
                        {getIcon(notif.type)}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h4
                            className={`text-base ${
                              !notif.isRead ? "font-bold text-slate-900" : "font-medium text-slate-800"
                            }`}
                          >
                            {notif.title}
                          </h4>
                          {!notif.isRead && (
                            <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                              New
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-sm text-slate-600 leading-relaxed">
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
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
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
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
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