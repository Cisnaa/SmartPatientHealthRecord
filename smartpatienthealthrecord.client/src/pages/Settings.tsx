import {
  User,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  LockKeyhole,
  CreditCard,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";

interface Props {
  patient: PatientProfile;
}

export default function Settings({ patient }: Props) {
  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <TopBar patient={patient} />

        <main className="mx-auto max-w-5xl p-5 md:p-8 space-y-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
              ACCOUNT
            </p>

            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              Settings
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Manage your patient account information and security.
            </p>
          </div>

          {/* Account information */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#121622] shadow-xl overflow-hidden">
            <div className="border-b border-white/[0.08] p-6 bg-[#161B28]">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-bold">
                  <User size={21} />
                </span>

                <div>
                  <h2 className="text-lg font-bold text-white">
                    Account Information
                  </h2>

                  <p className="text-xs text-slate-400">
                    Information associated with your patient account.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
              <InfoCard
                icon={<User size={16} className="text-emerald-400" />}
                label="Full Name"
                value={patient.fullName}
              />

              <InfoCard
                icon={<CreditCard size={16} className="text-emerald-400" />}
                label="Patient ID"
                value={patient.patientCode}
              />

              <InfoCard
                icon={<Mail size={16} className="text-emerald-400" />}
                label="Email"
                value={patient.email || "Not provided"}
              />

              <InfoCard
                icon={<Phone size={16} className="text-emerald-400" />}
                label="Phone"
                value={patient.phone || "Not provided"}
              />

              <InfoCard
                icon={<MapPin size={16} className="text-emerald-400" />}
                label="Address"
                value={patient.address || "Not provided"}
              />
            </div>

            <div className="border-t border-white/[0.06] px-6 py-4 bg-[#0E121B]">
              <p className="text-xs text-slate-400">
                To edit your personal information, open{" "}
                <a href="/profile" className="font-semibold text-emerald-400 hover:text-emerald-300 transition">
                  My Profile
                </a>
                .
              </p>
            </div>
          </section>

          {/* Security */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#121622] shadow-xl overflow-hidden">
            <div className="border-b border-white/[0.08] p-6 bg-[#161B28]">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-bold">
                  <ShieldCheck size={21} />
                </span>

                <div>
                  <h2 className="text-lg font-bold text-white">
                    Security
                  </h2>

                  <p className="text-xs text-slate-400">
                    Manage authentication and account security.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="rounded-2xl border border-white/[0.06] bg-[#0E121B] p-5">
                <div className="flex items-start gap-4">
                  <LockKeyhole
                    size={20}
                    className="mt-1 text-emerald-400 shrink-0"
                  />

                  <div>
                    <h3 className="font-semibold text-white text-sm">
                      Password Management
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      Password changing is not configured yet.
                      Your account password remains securely stored
                      using password hashing.
                    </p>
                  </div>
                </div>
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
    <div className="rounded-2xl border border-white/[0.06] bg-[#0E121B] p-4 shadow-sm">
      <div className="flex items-center gap-2.5 text-slate-400">
        {icon}

        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
      </div>

      <p className="mt-2.5 break-words font-semibold text-white text-sm">
        {value}
      </p>
    </div>
  );
}