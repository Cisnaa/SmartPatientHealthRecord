import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";

interface Props {
  patient: PatientProfile;
}

export default function Help({ patient }: Props) {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        <TopBar patient={patient} />

        <main className="p-8">
          <h1 className="text-3xl font-bold">Help</h1>

          <p className="mt-2 text-gray-500">
            Get help using the MediRegister patient portal.
          </p>

          <div className="mt-8 max-w-3xl space-y-4">
            <div className="rounded-xl bg-white p-6 shadow">
              <h2 className="font-bold">
                How do I view my medical records?
              </h2>

              <p className="mt-2 text-gray-600">
                Open Medical Records from the sidebar to view
                records associated with your account.
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow">
              <h2 className="font-bold">
                How do I update my profile?
              </h2>

              <p className="mt-2 text-gray-600">
                Open My Profile and use the edit option.
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow">
              <h2 className="font-bold">
                Where will my prescriptions appear?
              </h2>

              <p className="mt-2 text-gray-600">
                Prescriptions added by authorized healthcare
                providers will appear under Prescriptions.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}