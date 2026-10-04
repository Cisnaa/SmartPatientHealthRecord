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
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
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
        console.error("Failed to load hospital settings:", error);
        setError("Unable to load hospital information.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
          <span>Loading hospital settings...</span>
        </div>
      </div>
    );
  }

  if (error || !hospital) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] p-6">
        <div className="rounded-2xl border border-rose-500/30 bg-[#131722] p-8 text-center shadow-2xl max-w-md">
          <h2 className="text-xl font-bold text-rose-400">
            Unable to load settings
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Please log in again to authenticate your institutional session.
          </p>
          <button
            type="button"
            onClick={logout}
            className="mt-5 rounded-xl bg-cyan-500 px-5 py-2.5 font-semibold text-slate-950 hover:bg-cyan-400 glow-cyan-sm transition"
          >
            Login Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100 selection:bg-cyan-500/20 selection:text-cyan-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-cyan-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-blue-500/5 blur-[140px]" />

      <HospitalSidebar />

      <div className="min-w-0 flex-1">
        <HospitalTopBar hospital={hospital} />

        <main className="mx-auto max-w-5xl p-5 md:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400 tracking-wider uppercase mb-2">
            Institutional Settings
          </div>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Hospital Settings
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your hospital institutional profile, security parameters, and active sessions.
          </p>

          {/* Account Information */}
          <section className="mt-7 rounded-2xl border border-white/[0.08] bg-[#131722] shadow-2xl overflow-hidden">
            <div className="border-b border-white/[0.06] bg-[#0E121B]/80 p-6">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                  <Building2 size={21} />
                </span>

                <div>
                  <h2 className="text-xl font-bold text-white">
                    Facility Information
                  </h2>

                  <p className="text-sm text-slate-400">
                    Accredited information associated with this healthcare institution.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
              <InfoCard
                icon={<Building2 size={18} />}
                label="Hospital Legal Name"
                value={hospital.hospitalName}
              />

              <InfoCard
                icon={<CreditCard size={18} />}
                label="Facility Code"
                value={hospital.hospitalCode}
                isMono
              />

              <InfoCard
                icon={<Mail size={18} />}
                label="Administrative Email"
                value={hospital.email || "Not provided"}
              />

              <InfoCard
                icon={<Phone size={18} />}
                label="Contact Phone"
                value={hospital.phone || "Not provided"}
                isMono
              />

              <InfoCard
                icon={<MapPin size={18} />}
                label="Physical Location"
                value={hospital.location || "Not provided"}
              />

              <InfoCard
                icon={<FileText size={18} />}
                label="License Accreditation Number"
                value={hospital.licenseNumber || "Not provided"}
                isMono
              />

              <InfoCard
                icon={<FileText size={18} />}
                label="Registration Certificate ID"
                value={hospital.registrationId || "Not provided"}
                isMono
              />
            </div>

            <div className="border-t border-white/[0.06] bg-[#0E121B]/50 px-6 py-4">
              <p className="text-xs text-slate-400">
                To edit contact phone, address, or administrative details, open{" "}
                <span className="font-semibold text-cyan-400">
                  Hospital Profile
                </span>
                .
              </p>
            </div>
          </section>

          {/* Security */}
          <section className="mt-7 rounded-2xl border border-white/[0.08] bg-[#131722] shadow-2xl overflow-hidden">
            <div className="border-b border-white/[0.06] bg-[#0E121B]/80 p-6">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                  <ShieldCheck size={21} />
                </span>

                <div>
                  <h2 className="text-xl font-bold text-white">
                    Security & Session Authentication
                  </h2>

                  <p className="text-sm text-slate-400">
                    Manage session tokens, security compliance, and portal sign-out.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0E121B] p-5">
                <div className="flex items-start gap-4">
                  <LockKeyhole
                    size={20}
                    className="mt-1 text-cyan-400"
                  />

                  <div>
                    <h3 className="font-semibold text-white">
                      Token & Access Management
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      Administrative credentials are authenticated via enterprise JWT headers. To change your administrative master password, use the central credential recovery flow.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
                <h3 className="font-semibold text-rose-300">
                  End Current Session
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-300">
                  Sign out of the Hospital Management Portal on this workstation.
                </p>

                <button
                  type="button"
                  onClick={logout}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-600"
                >
                  <LogOut size={16} />
                  Terminate Session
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
  isMono = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  isMono?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#0E121B] p-5 transition hover:border-white/[0.12]">
      <div className="flex items-center gap-3 text-cyan-400">
        {icon}

        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
      </div>

      <p
        className={`mt-3 break-words font-semibold text-white ${
          isMono ? "font-mono text-cyan-300" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}
