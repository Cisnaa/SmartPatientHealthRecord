import DoctorSidebar from "../components/DoctorSidebar";

export default function DoctorSettings() {
  return (
    <div className="flex h-screen bg-gray-100">
      <DoctorSidebar />

      <div className="flex flex-1 flex-col overflow-auto">

        <main className="p-8">
          <h1 className="text-3xl font-bold">
            Settings
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your account settings.
          </p>

          <div className="mt-8 max-w-3xl rounded-2xl bg-white p-8 shadow">
            <h2 className="text-xl font-bold">
              Account Settings
            </h2>

            <div className="mt-6 space-y-4">

              <div className="rounded-lg border p-4">
                <h3 className="font-semibold">
                  Account
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Manage your MediRegister account information.
                </p>
              </div>

              <div className="rounded-lg border p-4">
                <h3 className="font-semibold">
                  Security
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Password and authentication settings.
                </p>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}