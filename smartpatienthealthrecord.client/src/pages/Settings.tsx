import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";

interface Props {
  patient: PatientProfile;
}

export default function Settings({ patient }: Props) {
  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        <TopBar patient={patient} />

        <main className="p-8">
          <h1 className="text-3xl font-bold">Settings</h1>

          <p className="mt-2 text-gray-500">
            Manage your account settings.
          </p>

          <div className="mt-8 max-w-3xl space-y-4">
            <div className="rounded-2xl bg-white p-6 shadow">
              <h2 className="text-xl font-bold">Account</h2>

              <p className="mt-2 text-gray-500">
                Manage your account information from your profile.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow">
              <h2 className="text-xl font-bold">Security</h2>

              <p className="mt-2 text-gray-500">
                Password and authentication settings will be
                available here.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}