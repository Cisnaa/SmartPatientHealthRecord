import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

interface NotificationBellProps {
  notificationsPath: string;
}

export default function NotificationBell({
  notificationsPath,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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

  return (
    <div
      ref={containerRef}
      className="relative"
    >
      {/* Bell button */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Notifications"
        aria-expanded={open}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
      >
        <Bell size={21} />

        {/* Notification indicator */}
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-slate-300" />
      </button>

      {/* Notification dropdown */}
      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="font-bold text-slate-900">
              Notifications
            </h3>

            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-500">
              0 new
            </span>
          </div>

          {/* Empty state */}
          <div className="px-5 py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Bell size={22} />
            </div>

            <h4 className="mt-4 font-semibold text-slate-800">
              No new notifications
            </h4>

            <p className="mt-1 text-sm text-slate-500">
              You're all caught up.
            </p>
          </div>

          {/* View all */}
          <div className="border-t border-slate-100 p-3">
            <button
              type="button"
              onClick={viewAll}
              className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}