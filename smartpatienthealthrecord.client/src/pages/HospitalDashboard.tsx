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
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-red-700">
        {error}
      </div>
    );
  }

  if (!hospital || !dashboard) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading hospital dashboard...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <HospitalSidebar />

      <div className="min-w-0 flex-1">
        <HospitalTopBar hospital={hospital} />

        <main className="mx-auto max-w-7xl p-5 md:p-8">

          {/* HEADER */}
          <section>
            <p className="text-sm font-semibold text-blue-600">
              HOSPITAL OPERATIONS
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              {hospital.hospitalName}
            </h1>

            <p className="mt-2 text-slate-500">
              Hospital code {hospital.hospitalCode} · Operational overview
            </p>
          </section>

          {/* STATISTICS */}
          <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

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
              tone="blue"
            />

            <RoleStatCard
              title="Patient Visits"
              value={dashboard.patientVisits}
              detail="Recorded patient visits"
              icon={Activity}
              tone="blue"
            />

            <RoleStatCard
              title="Medical Records"
              value={dashboard.totalMedicalRecords}
              detail="Records associated with this hospital"
              icon={FileText}
              tone="blue"
            />

          </section>

          {/* RECENT MEDICAL RECORDS */}
          <section className="mt-6">
            <Panel title="Recent Medical Records">

              {dashboard.recentVisits.length > 0 ? (
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-100">

                  {/* TABLE HEADER */}
                  <div className="grid grid-cols-12 border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">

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
                  <div className="divide-y divide-slate-100">

                    {dashboard.recentVisits.map((record) => (
                      <div
                        key={record.medicalRecordId}
                        className="grid grid-cols-12 items-center px-4 py-4 text-sm"
                      >

                        <div className="col-span-4 flex items-center gap-3">

                          <span className="rounded-lg bg-blue-50 p-2 text-blue-600">
                            <FileText size={17} />
                          </span>

                          <span className="font-semibold text-slate-800">
                            {record.patientName}
                          </span>

                        </div>

                        <div className="col-span-4 text-slate-600">
                          {record.diagnosis}
                        </div>

                        <div className="col-span-4 text-slate-500">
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
          <section className="mt-6">

            <Panel title="Hospital Overview">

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
          <section className="mt-6">

            <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">

              <span className="rounded-lg bg-white p-2 text-blue-600">
                <Building2 size={20} />
              </span>

              <div>

                <h2 className="font-semibold text-slate-900">
                  Hospital Record Management
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Use the Patients, Doctors and Medical Records
                  sections to manage and review information associated
                  with this hospital.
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
      className={`rounded-2xl bg-white p-6 shadow-sm ${className}`}
    >
      <h2 className="text-lg font-bold text-slate-900">
        {title}
      </h2>

      {children}
    </article>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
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
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 font-medium text-slate-800">
        {value}
      </p>
    </div>
  );
}