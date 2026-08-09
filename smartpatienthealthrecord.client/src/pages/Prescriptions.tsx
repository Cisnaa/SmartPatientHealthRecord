import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { getPatientProfile } from "../services/patientService";
import type { PatientProfile } from "../types/auth";

export default function Prescriptions() {
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getPatientProfile()
      .then((response) => {
        setPatient(response.data);
      })
      .catch(() => {
        setError("Unable to load your profile.");
      });
  }, []);

  if (error) {
    return (
      <div className="p-10 text-red-700">
        {error}
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        <TopBar patient={patient} />

        <main className="p-8">
          <h1 className="text-3xl font-bold">
            Prescriptions
          </h1>

          <p className="mt-2 text-gray-500">
            View prescriptions associated with your medical records.
          </p>

          <div className="mt-8 rounded-2xl bg-white p-10 text-center shadow">
            <div className="text-5xl">💊</div>

            <h2 className="mt-4 text-xl font-bold">
              No prescriptions available
            </h2>

            <p className="mt-2 text-gray-500">
              Prescriptions will appear here when they are
              added by an authorized healthcare provider.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}