import {
  User,
  Mail,
  Phone,
  Stethoscope,
  Building2,
  ShieldCheck,
  LockKeyhole,
  CreditCard,
} from "lucide-react";

import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import type { DoctorProfile } from "../services/doctorService";

interface Props {
  doctor: DoctorProfile;
}

export default function DoctorSettings({ doctor }: Props) {
  return (
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-cyan-500/5 blur-[140px]" />

      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-5xl p-5 md:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 tracking-wider uppercase mb-2">
            Preferences & Security
          </div>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Doctor Settings
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your doctor account information, security credentials, and preferences.
          </p>

          <section className="mt-7 rounded-2xl border border-white/[0.08] bg-[#131722] shadow-2xl overflow-hidden">
            <div className="border-b border-white/[0.06] bg-[#0E121B]/80 p-6">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                  <User size={21} />
                </span>

                <div>
                  <h2 className="text-xl font-bold text-white">
                    Account Information
                  </h2>

                  <p className="text-sm text-slate-400">
                    Information associated with your verified physician identity.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-6 md:grid-cols-2">
              <InfoCard
                icon={<User size={18} />}
                label="Full Name"
                value={doctor.fullName}
              />

              <InfoCard
                icon={<CreditCard size={18} />}
                label="Doctor ID"
                value={doctor.doctorCode}
              />

              <InfoCard
                icon={<Mail size={18} />}
                label="Email Address"
                value={doctor.email || "Not provided"}
              />

              <InfoCard
                icon={<Phone size={18} />}
                label="Phone Number"
                value={doctor.phone || "Not provided"}
              />

              <InfoCard
                icon={<Stethoscope size={18} />}
                label="Medical Specialty"
                value={doctor.specialization || "Not provided"}
              />

              <InfoCard
                icon={<Building2 size={18} />}
                label="Affiliated Center"
                value={doctor.hospitalName || "Not associated"}
              />

              <InfoCard
                icon={<CreditCard size={18} />}
                label="Registration License"
                value={
                  doctor.medicalRegistrationNumber ||
                  "Not provided"
                }
              />
            </div>

            <div className="border-t border-white/[0.06] bg-[#0E121B]/50 px-6 py-4">
              <p className="text-xs text-slate-400">
                To edit your professional license or contact details, navigate to{" "}
                <span className="font-semibold text-emerald-400">
                  My Profile
                </span>
                .
              </p>
            </div>
          </section>

          <section className="mt-7 rounded-2xl border border-white/[0.08] bg-[#131722] shadow-2xl overflow-hidden">
            <div className="border-b border-white/[0.06] bg-[#0E121B]/80 p-6">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                  <ShieldCheck size={21} />
                </span>

                <div>
                  <h2 className="text-xl font-bold text-white">
                    Authentication & Security
                  </h2>

                  <p className="text-sm text-slate-400">
                    Manage authentication credentials and cryptographic session tokens.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0E121B] p-5">
                <div className="flex items-start gap-4">
                  <LockKeyhole
                    size={20}
                    className="mt-1 text-emerald-400"
                  />

                  <div>
                    <h3 className="font-semibold text-white">
                      Password & Token Security
                    </h3>

                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      Standard JWT encryption active. To update your password, contact institutional administration or use the login recovery flow.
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
    <div className="rounded-2xl border border-white/[0.06] bg-[#0E121B] p-5 transition hover:border-white/[0.12]">
      <div className="flex items-center gap-3 text-emerald-400">
        {icon}

        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {label}
        </span>
      </div>

      <p className="mt-3 break-words font-semibold text-white">
        {value}
      </p>
    </div>
  );
}