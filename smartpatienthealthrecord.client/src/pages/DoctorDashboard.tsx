import { useEffect, useState } from "react";
import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import { getDoctorProfile, type DoctorProfile } from "../services/doctorService";

export default function DoctorDashboard() {
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getDoctorProfile()
      .then((r) => setDoctor(r.data))
      .catch(() => setError("Unable to load doctor dashboard."));
  }, []);

  if (error) {
    return <div className="p-10 text-red-700">{error}</div>;
  }

  if (!doctor) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      <DoctorSidebar />

      <div className="flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="p-8">
          <h1 className="text-3xl font-bold">
            Welcome, Dr. {doctor.fullName}
          </h1>

          <p className="mt-2 text-gray-500">
            Doctor ID · {doctor.doctorCode}
          </p>

          <p className="text-gray-500">
            {doctor.specialization} · Reg.{" "}
            {doctor.medicalRegistrationNumber}
          </p>

          <p className="mt-2 text-gray-500">
            Manage patient consultations and medical records securely.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <Card
              title="Doctor ID"
              value={doctor.doctorCode}
            />

            <Card
              title="Specialization"
              value={doctor.specialization}
            />

            <Card
              title="Registration No."
              value={doctor.medicalRegistrationNumber}
            />
            <Card
                title="Patients"
                value="0"
            />
          </div>

          <section className="mt-8 rounded-2xl bg-white p-6 shadow-md">
            <h2 className="text-xl font-bold">
              Practice Information
            </h2>

            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Info
                label="Phone"
                value={doctor.phone}
              />

              <Info
                label="Email"
                value={doctor.email || "Not provided"}
              />

              <Info
                label="Hospital"
                value={doctor.hospitalName || "Not linked"}
              />
            </dl>
          </section>
        </main>
      </div>
    </div>
  );
}

const Card = ({
  title,
  value,
}: {
  title: string;
  value: string;
}) => (
  <div className="rounded-2xl bg-white p-6 shadow-md">
    <p className="text-gray-500">{title}</p>

    <p className="mt-2 text-xl font-bold">
      {value}
    </p>
  </div>
);

const Info = ({
  label,
  value,
}: {
  label: string;
  value: string;
}) => (
  <div>
    <dt className="text-sm text-gray-400">
      {label}
    </dt>

    <dd>{value}</dd>
  </div>
);