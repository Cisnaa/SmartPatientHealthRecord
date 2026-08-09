import DoctorSidebar from "../components/DoctorSidebar";

export default function DoctorHelp() {
  return (
    <div className="flex h-screen bg-gray-100">
      <DoctorSidebar />

      <div className="flex flex-1 flex-col overflow-auto">

        <main className="p-8">
          <h1 className="text-3xl font-bold">
            Help
          </h1>

          <p className="mt-2 text-gray-500">
            Information about using the MediRegister Doctor Portal.
          </p>

          <div className="mt-8 max-w-3xl space-y-4">

            <div className="rounded-xl bg-white p-6 shadow">
              <h2 className="font-bold">
                How do I find a patient?
              </h2>

              <p className="mt-2 text-gray-600">
                Open Patients and search using the patient's
                ID, name, or phone number.
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow">
              <h2 className="font-bold">
                How do I view medical records?
              </h2>

              <p className="mt-2 text-gray-600">
                Open Medical Records and enter the patient's
                ID to view available records.
              </p>
            </div>

            <div className="rounded-xl bg-white p-6 shadow">
              <h2 className="font-bold">
                How do I update my profile?
              </h2>

              <p className="mt-2 text-gray-600">
                Open My Profile and select Edit Profile.
              </p>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}