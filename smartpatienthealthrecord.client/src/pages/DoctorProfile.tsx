import { useEffect, useState } from "react";
import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import {
  getDoctorProfile,
  updateDoctorProfile,
  type DoctorProfile,
} from "../services/doctorService";

export default function DoctorProfilePage() {
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    specialization: "",
    phone: "",
    email: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setError("");

      const response = await getDoctorProfile();

      setDoctor(response.data);

      setFormData({
        fullName: response.data.fullName,
        specialization: response.data.specialization,
        phone: response.data.phone,
        email: response.data.email || "",
      });
    } catch (err) {
      console.error("Failed to load doctor profile:", err);
      setError("Unable to load doctor profile.");
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateDoctorProfile(formData);

      setDoctor(response.data);

      setFormData({
        fullName: response.data.fullName,
        specialization: response.data.specialization,
        phone: response.data.phone,
        email: response.data.email || "",
      });

      setSuccess("Profile updated successfully.");
    } catch (err) {
      console.error("Failed to update doctor profile:", err);

      setError(
        "Unable to update your profile. Please check the entered information."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!doctor && !error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-500">
          Loading doctor profile...
        </p>
      </div>
    );
  }

  if (!doctor && error) {
    return (
      <div className="flex min-h-screen bg-gray-100">
        <DoctorSidebar />

        <div className="flex flex-1 items-center justify-center p-8">
          <div className="rounded-xl bg-white p-8 text-center shadow">
            <h2 className="text-xl font-bold text-red-600">
              Unable to load doctor profile
            </h2>

            <p className="mt-2 text-gray-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.href = "/login";
              }}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
            >
              Login Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!doctor) return null;

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* Doctor Sidebar */}
      <DoctorSidebar />

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Doctor Top Bar */}
        <DoctorTopBar doctor={doctor} />

        {/* Page */}
        <main className="flex-1 overflow-y-auto">

          <div className="px-6 py-8 md:px-10 lg:px-12">

            {/* Page Header */}
            <div className="mb-8">

              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gray-500">
                Account
              </p>

              <h1 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                Your profile
              </h1>

              <p className="mt-2 text-gray-500">
                Keep your professional and contact details up to date.
              </p>

            </div>

            {/* Error */}
            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                {success}
              </div>
            )}

            {/* Profile Card */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8 lg:p-10">

              {/* Doctor Identity */}
              <div className="mb-8 flex flex-col gap-5 border-b border-gray-200 pb-8 sm:flex-row sm:items-center">

                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white">
                  {doctor.fullName
                    ? doctor.fullName.charAt(0).toUpperCase()
                    : "D"}
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Dr. {doctor.fullName}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Doctor ID:{" "}
                    <span className="font-semibold text-gray-700">
                      {doctor.doctorCode}
                    </span>
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    {doctor.specialization}
                  </p>
                </div>

              </div>

              {/* Form */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                {/* Doctor ID */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Doctor ID
                  </label>

                  <input
                    type="text"
                    value={doctor.doctorCode}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600 outline-none"
                  />
                </div>

                {/* Medical Registration Number */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Medical Registration Number
                  </label>

                  <input
                    type="text"
                    value={doctor.medicalRegistrationNumber}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600 outline-none"
                  />
                </div>

                {/* Full Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Full name
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Specialization */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Specialization
                  </label>

                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Phone number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Hospital */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Hospital
                  </label>

                  <input
                    type="text"
                    value={doctor.hospitalName || "Not linked"}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600 outline-none"
                  />

                  <label className="mb-2 mt-4 block text-sm font-medium text-gray-700">
                    Hospital ID
                  </label>

                  <input
                    type="text"
                    value={doctor.hospitalCode || "Not linked"}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-gray-600 outline-none"
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    Hospital association is managed separately and cannot
                    be changed from this profile.
                  </p>
                </div>

              </div>

              {/* Save */}
              <div className="mt-8 border-t border-gray-200 pt-6">

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving changes..."
                    : "Save changes"}
                </button>

              </div>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
}
