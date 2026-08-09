import DoctorSidebar from "../components/DoctorSidebar";

export default function DoctorNotifications() {
  return (
    <div className="flex h-screen bg-gray-100">
      <DoctorSidebar />

      <div className="flex flex-1 flex-col overflow-auto">

        <main className="p-8">
          <h1 className="text-3xl font-bold">
            Notifications
          </h1>

          <p className="mt-2 text-gray-500">
            View important notifications and updates.
          </p>

          <div className="mt-8 rounded-2xl bg-white p-8 shadow">
            <div className="flex items-center gap-4">
              <div className="text-3xl">🔔</div>

              <div>
                <h2 className="font-semibold">
                  No new notifications
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  You're all caught up.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}