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
  const [editing, setEditing] = useState(false);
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
      const response = await getDoctorProfile();

      setDoctor(response.data);

      setFormData({
        fullName: response.data.fullName,
        specialization: response.data.specialization,
        phone: response.data.phone,
        email: response.data.email || "",
      });
    } catch (error) {
      console.error(error);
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
  };

  const handleEdit = () => {
    if (!doctor) return;

    setFormData({
      fullName: doctor.fullName,
      specialization: doctor.specialization,
      phone: doctor.phone,
      email: doctor.email || "",
    });

    setEditing(true);
    setError("");
  };

  const handleCancel = () => {
    if (!doctor) return;

    setFormData({
      fullName: doctor.fullName,
      specialization: doctor.specialization,
      phone: doctor.phone,
      email: doctor.email || "",
    });

    setEditing(false);
    setError("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");

      const response = await updateDoctorProfile(formData);

      setDoctor(response.data);

      setFormData({
        fullName: response.data.fullName,
        specialization: response.data.specialization,
        phone: response.data.phone,
        email: response.data.email || "",
      });

      setEditing(false);
    } catch (error) {
      console.error(error);
      setError("Unable to update doctor profile.");
    } finally {
      setSaving(false);
    }
  };

  if (error && !doctor) {
    return (
      <div className="flex min-h-screen bg-gray-100">
        <DoctorSidebar />

        <div className="flex flex-1 items-center justify-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <DoctorSidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        <DoctorTopBar doctor={doctor} />

        <main className="p-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                My Profile
              </h1>

              <p className="mt-2 text-gray-500">
                Manage your professional profile information.
              </p>
            </div>

            {!editing && (
              <button
                onClick={handleEdit}
                className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Edit Profile
              </button>
            )}
          </div>

          {error && (
            <div className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          <div className="mt-8 max-w-4xl rounded-2xl bg-white p-8 shadow-md">

            <h2 className="text-2xl font-bold">
              Dr. {doctor.fullName}
            </h2>

            <div className="mt-6 grid gap-6 sm:grid-cols-2">

              {/* Doctor ID - READ ONLY */}
              <div>
                <p className="text-sm text-gray-400">
                  Doctor ID
                </p>

                <p className="mt-1 font-semibold">
                  {doctor.doctorCode}
                </p>
              </div>

              {/* Medical Registration Number - READ ONLY */}
              <div>
                <p className="text-sm text-gray-400">
                  Medical Registration Number
                </p>

                <p className="mt-1 font-semibold">
                  {doctor.medicalRegistrationNumber}
                </p>
              </div>

              {/* Full Name */}
              <div>
                <p className="text-sm text-gray-400">
                  Full Name
                </p>

                {editing ? (
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                  />
                ) : (
                  <p className="mt-1">
                    {doctor.fullName}
                  </p>
                )}
              </div>

              {/* Specialization */}
              <div>
                <p className="text-sm text-gray-400">
                  Specialization
                </p>

                {editing ? (
                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                  />
                ) : (
                  <p className="mt-1">
                    {doctor.specialization}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <p className="text-sm text-gray-400">
                  Phone
                </p>

                {editing ? (
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                  />
                ) : (
                  <p className="mt-1">
                    {doctor.phone}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <p className="text-sm text-gray-400">
                  Email
                </p>

                {editing ? (
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-lg border border-gray-300 p-3"
                  />
                ) : (
                  <p className="mt-1">
                    {doctor.email || "Not provided"}
                  </p>
                )}
              </div>

              {/* Hospital - READ ONLY */}
              <div className="sm:col-span-2">
                <p className="text-sm text-gray-400">
                  Hospital
                </p>

                <p className="mt-1">
                  {doctor.hospitalName || "Not linked"}
                </p>
              </div>

            </div>

            {/* Save / Cancel */}
            {editing && (
              <div className="mt-8 flex gap-3">

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="rounded-lg bg-gray-200 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-300"
                >
                  Cancel
                </button>

              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}