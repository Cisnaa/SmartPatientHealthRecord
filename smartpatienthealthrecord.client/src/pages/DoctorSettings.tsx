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
    <div className="flex min-h-screen bg-slate-100">
      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-5xl p-5 md:p-8">
          <p className="text-sm font-semibold text-blue-600">
            ACCOUNT
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Settings
          </h1>

          <p className="mt-2 text-slate-500">
            Manage your doctor account information and security.
          </p>

          <section className="mt-7 rounded-2xl bg-white shadow-sm">
            <div className="border-b border-slate-100 p-6">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <User size={21} />
                </span>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Account Information
                  </h2>

                  <p className="text-sm text-slate-500">
                    Information associated with your doctor account.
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
                label="Email"
                value={doctor.email || "Not provided"}
              />

              <InfoCard
                icon={<Phone size={18} />}
                label="Phone"
                value={doctor.phone || "Not provided"}
              />

              <InfoCard
                icon={<Stethoscope size={18} />}
                label="Specialization"
                value={doctor.specialization || "Not provided"}
              />

              <InfoCard
                icon={<Building2 size={18} />}
                label="Hospital"
                value={doctor.hospitalName || "Not associated"}
              />

              <InfoCard
                icon={<CreditCard size={18} />}
                label="Medical Registration Number"
                value={
                  doctor.medicalRegistrationNumber ||
                  "Not provided"
                }
              />
            </div>

            <div className="border-t border-slate-100 px-6 py-4">
              <p className="text-sm text-slate-500">
                To edit your professional information, open{" "}
                <span className="font-semibold text-blue-600">
                  My Profile
                </span>
                .
              </p>
            </div>
          </section>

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
                      Password changing is not configured yet.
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