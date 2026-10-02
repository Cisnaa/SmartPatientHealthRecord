import { useEffect, useState } from "react";
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  LockKeyhole,
  CreditCard,
  FileText,
  LogOut,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";

import {
  getHospitalProfile,
  type HospitalProfile,
} from "../services/hospitalService";

export default function HospitalSettings() {
  const navigate = useNavigate();
  const [hospital, setHospital] =
    useState<HospitalProfile | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    getHospitalProfile()
      .then((response) => {
        setHospital(response.data);
      })
      .catch((error) => {
        console.error(
          "Failed to load hospital settings:",
          error
        );

        setError("Unable to load hospital information.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-500">
          Loading hospital information...
        </p>
      </div>
    );
  }

  if (error || !hospital) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-red-600">
            Unable to load settings
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Please login again.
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

          {/* Heading */}
          <p className="text-sm font-semibold text-blue-600">
            ACCOUNT
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Settings
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your hospital account information and security.
          </p>

          {/* Account Information */}
          <section className="mt-7 rounded-2xl bg-white shadow-sm">

            <div className="border-b border-slate-100 p-6">
              <div className="flex items-center gap-4">

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Building2 size={21} />
                </span>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Account Information
                  </h2>

                  <p className="text-sm text-slate-500">
                    Information associated with your hospital account.
                  </p>
                </div>

              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">

              <InfoCard
                icon={<Building2 size={18} />}
                label="Hospital Name"
                value={hospital.hospitalName}
              />

              <InfoCard
                icon={<CreditCard size={18} />}
                label="Hospital ID"
                value={hospital.hospitalCode}
              />

              <InfoCard
                icon={<Mail size={18} />}
                label="Email"
                value={hospital.email || "Not provided"}
              />

              <InfoCard
                icon={<Phone size={18} />}
                label="Phone"
                value={hospital.phone || "Not provided"}
              />

              <InfoCard
                icon={<MapPin size={18} />}
                label="Location"
                value={hospital.location || "Not provided"}
              />

              <InfoCard
                icon={<FileText size={18} />}
                label="License Number"
                value={
                  hospital.licenseNumber ||
                  "Not provided"
                }
              />

              <InfoCard
                icon={<FileText size={18} />}
                label="Registration ID"
                value={
                  hospital.registrationId ||
                  "Not provided"
                }
              />

            </div>

            {/* Edit information notice */}
            <div className="border-t border-slate-100 px-6 py-4">
              <p className="text-sm text-slate-500">
                To edit your hospital information, open{" "}
                <span className="font-semibold text-blue-600">
                  Hospital Profile
                </span>
                .
              </p>
            </div>

          </section>

          {/* Security */}
          <section className="mt-7 rounded-2xl bg-white shadow-sm">

            <div className="border-b border-slate-100 p-6">

              <div className="flex items-center gap-4">

                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ShieldCheck size={21} />
                </span>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Security
                  </h2>

                  <p className="text-sm text-slate-500">
                    Manage authentication and account security.
                  </p>
                </div>

              </div>

            </div>

            <div className="p-6">

              <div className="rounded-2xl border border-slate-200 p-5">

                <div className="flex items-start gap-4">

                  <LockKeyhole
                    size={20}
                    className="mt-1 text-slate-500"
                  />

                  <div>

                    <h3 className="font-semibold text-slate-800">
                      Password Management
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Password changing is not available for this account.
                      Use Logout to end the current session on this device.
                    </p>

                  </div>

                </div>

              </div>

              <div className="mt-5 rounded-2xl border border-red-100 bg-red-50 p-5">

                <h3 className="font-semibold text-slate-800">
                  End Current Session
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Sign out of the Hospital Portal on this device.
                </p>

                <button
                  type="button"
                  onClick={logout}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  <LogOut size={17} />
                  Logout
                </button>

              </div>

            </div>

          </section>

        </main>
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 p-5">

      <div className="flex items-center gap-3 text-slate-500">
        {icon}

        <span className="text-sm font-medium">
          {label}
        </span>
      </div>

      <p className="mt-3 break-words font-semibold text-slate-900">
        {value}
      </p>

    </div>
  );
}
