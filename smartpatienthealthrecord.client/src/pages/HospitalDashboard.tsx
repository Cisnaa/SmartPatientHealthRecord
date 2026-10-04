import { useEffect, useState } from "react";
import {
  Activity,
  Building2,
  FileText,
  Stethoscope,
  Users,
} from "lucide-react";

import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import RoleStatCard from "../components/RoleStatCard";
import {
  getHospitalDashboard,
  getHospitalProfile,
  type HospitalDashboardData,
  type HospitalProfile,
} from "../services/hospitalService";

const date = (value: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(new Date(value));

export default function HospitalDashboard() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [dashboard, setDashboard] =
    useState<HospitalDashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      getHospitalProfile(),
      getHospitalDashboard(),
    ])
      .then(([profile, data]) => {
        setHospital(profile.data);
        setDashboard(data.data);
      })
      .catch(() => {
        setError("Unable to load hospital dashboard.");
      });
  }, []);

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] p-6 text-rose-400">
        {error}
      </div>
    );
  }

  if (!hospital || !dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
        Loading hospital operations...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
      <HospitalSidebar />

      <div className="min-w-0 flex-1">
        <HospitalTopBar hospital={hospital} />

        <main className="mx-auto max-w-7xl p-5 md:p-8 space-y-6">

          {/* HEADER */}
          <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-sm">
            <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold text-sky-400 font-mono uppercase tracking-wider glow-cyan-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse" />
                  Hospital Operations Active
                </div>

                <h1 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight text-white">
                  {hospital.hospitalName}
                </h1>

                <p className="mt-1 text-xs sm:text-sm text-slate-400">
                  Hospital Code: <span className="font-mono text-sky-400">{hospital.hospitalCode}</span> · Institutional Governance &amp; Telemetry
                </p>
              </div>
            </div>
          </section>

          {/* STATISTICS */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <RoleStatCard
              title="Total Patients"
              value={dashboard.totalPatients}
              detail="Patients with recorded care"
              icon={Users}
              tone="blue"
            />

            <RoleStatCard
              title="Total Doctors"
              value={dashboard.totalDoctors}
              detail="Doctors associated with this hospital"
              icon={Stethoscope}
              tone="emerald"
            />

            <RoleStatCard
              title="Patient Visits"
              value={dashboard.patientVisits}
              detail="Recorded clinical visits"
              icon={Activity}
              tone="blue"
            />

            <RoleStatCard
              title="Medical Records"
              value={dashboard.totalMedicalRecords}
              detail="Records stored in encrypted registry"
              icon={FileText}
              tone="indigo"
            />

          </section>

          {/* RECENT MEDICAL RECORDS */}
          <section>
            <Panel title="Recent Medical Records">

              {dashboard.recentVisits.length > 0 ? (
                <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.06]">

                  {/* TABLE HEADER */}
                  <div className="grid grid-cols-12 border-b border-white/[0.06] bg-[#0E121B] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">

                    <div className="col-span-4">
                      Patient
                    </div>

                    <div className="col-span-4">
                      Diagnosis
                    </div>

                    <div className="col-span-4">
                      Date
                    </div>

                  </div>

                  {/* RECORDS */}
                  <div className="divide-y divide-white/[0.05]">

                    {dashboard.recentVisits.map((record) => (
                      <div
                        key={record.medicalRecordId}
                        className="grid grid-cols-12 items-center px-4 py-3.5 text-sm hover:bg-white/[0.02] transition"
                      >

                        <div className="col-span-4 flex items-center gap-3">

                          <span className="rounded-xl bg-sky-500/10 border border-sky-500/20 p-2 text-sky-400 glow-cyan-sm shrink-0">
                            <FileText size={16} />
                          </span>

                          <span className="font-semibold text-white truncate">
                            {record.patientName}
                          </span>

                        </div>

                        <div className="col-span-4 text-slate-300 truncate">
                          {record.diagnosis}
                        </div>

                        <div className="col-span-4 text-xs font-mono text-slate-400">
                          {date(record.createdAt)}
                        </div>

                      </div>
                    ))}

                  </div>
                </div>
              ) : (
                <Empty text="No medical records have been created yet." />
              )}

            </Panel>
          </section>

          {/* HOSPITAL OVERVIEW */}
          <section>

            <Panel title="Hospital Institutional Credentials">

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                <InfoItem
                  label="Hospital Code"
                  value={hospital.hospitalCode}
                />

                <InfoItem
                  label="Registration ID"
                  value={
                    hospital.registrationId || "Not available"
                  }
                />

                <InfoItem
                  label="License Number"
                  value={
                    hospital.licenseNumber || "Not available"
                  }
                />

                <InfoItem
                  label="Location"
                  value={
                    hospital.location || "Not available"
                  }
                />

                <InfoItem
                  label="Phone"
                  value={
                    hospital.phone || "Not available"
                  }
                />

                <InfoItem
                  label="Email"
                  value={
                    hospital.email || "Not available"
                  }
                />

              </div>

            </Panel>

          </section>

          {/* INFORMATION NOTICE */}
          <section>

            <div className="flex items-start gap-3 rounded-2xl border border-sky-500/25 bg-gradient-to-r from-sky-950/20 via-[#131722] to-blue-950/20 p-5 shadow-sm glow-cyan-sm">

              <span className="rounded-xl bg-sky-500/10 border border-sky-500/20 p-2.5 text-sky-400 glow-cyan-sm shrink-0">
                <Building2 size={20} />
              </span>

              <div>

                <h2 className="font-bold text-white">
                  Hospital Health Record Interoperability
                </h2>

                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-300">
                  Use the Patients, Doctors, and Medical Records registries to govern patient admissions, authorize clinical workflows, and manage institutional records with zero data leakage.
                </p>

              </div>

            </div>

          </section>

        </main>
      </div>
    </div>
  );
}

/* -------------------- COMPONENTS -------------------- */

function Panel({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <article
      className={`rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-sm ${className}`}
    >
      <h2 className="text-base font-bold text-white tracking-tight">
        {title}
      </h2>

      {children}
    </article>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="mt-4 rounded-xl border border-white/[0.05] bg-[#0E121B] p-4 text-xs text-slate-400">
      {text}
    </p>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/[0.05] bg-[#0E121B] p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
        {label}
      </p>

      <p className="mt-1 font-semibold text-white">
        {value}
      </p>
    </div>
  );
}