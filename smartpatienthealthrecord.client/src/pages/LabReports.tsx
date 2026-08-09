import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";

interface Props {
  patient: PatientProfile;
}

export default function LabReports({ patient }: Props) {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        <TopBar patient={patient} />

        <main className="p-8">
          <h1 className="text-3xl font-bold">Lab Reports</h1>

          <p className="mt-2 text-gray-500">
            View laboratory reports associated with your healthcare records.
          </p>

          <div className="mt-8 rounded-2xl bg-white p-10 text-center shadow">
            <div className="text-5xl">🧪</div>

            <h2 className="mt-4 text-xl font-bold">
              No lab reports available
            </h2>

            <p className="mt-2 text-gray-500">
              Laboratory reports will appear here when they are
              uploaded by an authorized healthcare provider.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}