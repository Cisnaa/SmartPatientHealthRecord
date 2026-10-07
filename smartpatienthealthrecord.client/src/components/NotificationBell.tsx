import { Bell, Calendar, FileText, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { notificationService, type NotificationItem } from "../services/notificationService";

interface NotificationBellProps {
  notificationsPath: string;
  theme?: "light" | "dark";
}

export default function NotificationBell({
  notificationsPath,
  theme = "light",
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const loadUnreadCount = useCallback(async () => {
    try {
      const count = await notificationService.getUnreadCount();
      setUnreadCount(count);
    } catch {
      // Ignore if unauthenticated or network error
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const list = await notificationService.getMyNotifications();
      setNotifications(list.slice(0, 5)); // show latest 5 in dropdown
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 15000); // refresh every 15s

    const handleUpdate = () => {
      loadUnreadCount();
      if (open) {
        loadNotifications();
      }
    };

    const handleFocus = () => {
      loadUnreadCount();
    };

    window.addEventListener("notifications-updated", handleUpdate);
    window.addEventListener("focus", handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener("notifications-updated", handleUpdate);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadUnreadCount, open, loadNotifications]);

  useEffect(() => {
    if (open) {
      loadNotifications();
      loadUnreadCount();
    }
  }, [open, loadNotifications, loadUnreadCount]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const viewAll = () => {
    setOpen(false);
    navigate(notificationsPath);
  };

  const handleNotificationClick = async (notif: NotificationItem) => {
    try {
      if (!notif.isRead) {
        await notificationService.markAsRead(notif.notificationId);
        setNotifications((prev) =>
          prev.map((n) =>
            n.notificationId === notif.notificationId ? { ...n, isRead: true } : n
          )
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch {
      // continue navigation regardless
    }

    setOpen(false);

    // Route navigation
    const isDoctor = notificationsPath.startsWith("/doctor");
    if (notif.type === "Appointment") {
      navigate(isDoctor ? "/doctor/appointments" : "/appointments");
    } else if (notif.type === "MedicalDocument" || notif.type === "MedicalRecord") {
      navigate(isDoctor ? "/doctor/medical-records" : "/medical-records");
    } else {
      navigate(notificationsPath);
    }
  };

  const formatRelativeTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSec < 60) return "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} min ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "Yesterday";
    return `${diffDays} days ago`;
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "Appointment":
        return <Calendar className="h-4 w-4 text-amber-500" />;
      case "MedicalRecord":
        return <FileText className="h-4 w-4 text-emerald-500" />;
      case "MedicalDocument":
        return <FileText className="h-4 w-4 text-blue-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-indigo-500" />;
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Bell button */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : "Notifications"}
        aria-expanded={open}
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${
          theme === "dark"
            ? "border border-white/5 bg-[#121622] text-slate-300 hover:border-cyan-500/30 hover:bg-white/5 hover:text-white"
            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        }`}
      >
        <Bell size={19} />

        {unreadCount > 0 ? (
          <span
            className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-extrabold text-white shadow-sm shadow-rose-950/50 border-2 border-[#090C13] leading-none"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </button>

      {/* Notification dropdown */}
      {open && (
        <div
          className={`absolute right-0 top-12 z-50 w-84 overflow-hidden rounded-2xl shadow-2xl transition-all sm:w-96 ${
            theme === "dark"
              ? "border border-white/10 bg-[#121620] text-slate-100 divide-y divide-white/5"
              : "border border-slate-200 bg-white shadow-2xl"
          }`}
        >
          {/* Header */}
          <div
            className={`flex items-center justify-between border-b px-5 py-3.5 ${
              theme === "dark"
                ? "border-white/5 bg-[#161B26]"
                : "border-slate-100 bg-slate-50/75"
            }`}
          >
            <div className="flex items-center gap-2">
              <h3 className={`font-bold ${theme === "dark" ? "text-white" : "text-slate-900"}`}>
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    theme === "dark"
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {unreadCount} unread
                </span>
              )}
            </div>

            <button
              onClick={viewAll}
              className={`text-xs font-medium ${
                theme === "dark" ? "text-cyan-400 hover:text-cyan-300" : "text-blue-600 hover:text-blue-800"
              }`}
            >
              View all
            </button>
          </div>

          {/* List or Empty State */}
          <div
            className={`max-h-96 divide-y overflow-y-auto ${
              theme === "dark" ? "divide-white/5" : "divide-slate-100"
            }`}
          >
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-400">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <div
                  className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
                    theme === "dark" ? "bg-white/5 text-slate-400" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <CheckCircle size={22} />
                </div>
                <h4
                  className={`mt-3 font-semibold ${
                    theme === "dark" ? "text-slate-200" : "text-slate-800"
                  }`}
                >
                  No notifications
                </h4>
                <p className="mt-1 text-sm text-slate-500">
                  You're all caught up.
                </p>
              </div>
            ) : (
              notifications.map((notif) => (
                <button
                  key={notif.notificationId}
                  onClick={() => handleNotificationClick(notif)}
                  className={`flex w-full items-start gap-3.5 p-4 text-left transition ${
                    theme === "dark"
                      ? !notif.isRead
                        ? "bg-white/[0.04] hover:bg-white/[0.08]"
                        : "bg-transparent hover:bg-white/[0.03]"
                      : !notif.isRead
                      ? "bg-blue-50/40 hover:bg-slate-50"
                      : "bg-white hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      theme === "dark" ? "bg-white/10" : "bg-slate-100"
                    }`}
                  >
                    {getIcon(notif.type)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p
                        className={`truncate text-sm ${
                          !notif.isRead
                            ? theme === "dark"
                              ? "font-semibold text-white"
                              : "font-semibold text-slate-900"
                            : theme === "dark"
                            ? "font-medium text-slate-300"
                            : "font-medium text-slate-700"
                        }`}
                      >
                        {notif.title}
                      </p>
                      {!notif.isRead && (
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            theme === "dark" ? "bg-emerald-400 glow-emerald-sm" : "bg-blue-600"
                          }`}
                        />
                      )}
                    </div>
                    <p className={`mt-0.5 line-clamp-2 text-xs ${theme === "dark" ? "text-slate-400" : "text-slate-500"}`}>
                      {notif.message}
                    </p>
                    <div className="mt-1.5 flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock size={11} />
                      <span>{formatRelativeTime(notif.createdAt)}</span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* View all */}
          <div className={`p-2.5 ${theme === "dark" ? "border-t border-white/5 bg-[#141822]" : "border-t border-slate-100 bg-slate-50/50"}`}>
            <button
              type="button"
              onClick={viewAll}
              className={`w-full rounded-xl py-2 text-center text-xs font-semibold text-white shadow-sm transition ${
                theme === "dark"
                  ? "bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 glow-emerald-sm"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              Open Notifications Page
            </button>
          </div>
        </div>
      )}
    </div>
  );
}