import { Bell, CheckCircle } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { useEffect, useState } from "react";
import {
  getHospitalProfile,
  type HospitalProfile,
} from "../services/hospitalService";

export default function HospitalNotifications() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getHospitalProfile()
      .then((response) => {
        setHospital(response.data);
      })
      .catch(() => {
        setError("Unable to load hospital information.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading notifications...
      </div>
    );
  }

  if (error || !hospital) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-red-600">
            Unable to load notifications
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "Hospital information was not found."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <HospitalSidebar />

      <div className="min-w-0 flex-1">
        <HospitalTopBar hospital={hospital} />

        <main className="mx-auto max-w-5xl p-5 md:p-8">
          <p className="text-sm font-semibold text-blue-600">
            ALERT CENTER
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Alerts & Notifications
          </h1>

          <p className="mt-2 text-slate-500">
            Important updates and notifications related to your hospital.
          </p>

          <section className="mt-7 overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="flex items-center gap-4 border-b border-slate-100 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Bell size={22} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Notifications
                </h2>

                <p className="text-sm text-slate-500">
                  Your latest hospital alerts will appear here.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <CheckCircle size={30} />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-slate-800">
                No new notifications
              </h3>

              <p className="mt-2 max-w-md text-sm text-slate-500">
                There are currently no new alerts or notifications for
                this hospital.
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}