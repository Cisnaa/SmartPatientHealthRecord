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
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
          <span>Loading physician profile...</span>
        </div>
      </div>
    );
  }

  if (!doctor && error) {
    return (
      <div className="flex min-h-screen bg-[#0B0E14]">
        <DoctorSidebar />

        <div className="flex flex-1 items-center justify-center p-8">
          <div className="rounded-2xl border border-rose-500/30 bg-[#131722] p-8 text-center shadow-2xl max-w-md">
            <h2 className="text-xl font-bold text-rose-400">
              Unable to load doctor profile
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              {error}
            </p>

            <button
              type="button"
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.href = "/login";
              }}
              className="mt-5 rounded-xl bg-emerald-500 px-5 py-2.5 font-semibold text-slate-950 hover:bg-emerald-400 glow-emerald-sm transition"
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
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-cyan-500/5 blur-[140px]" />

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
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 tracking-wider uppercase mb-2">
                Account & Credentials
              </div>

              <h1 className="mt-1 text-3xl font-bold text-white md:text-4xl">
                Physician Profile
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Keep your professional license and clinical contact details up to date.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="mb-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                {success}
              </div>
            )}

            {/* Profile Card */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl md:p-8 lg:p-10">
              {/* Doctor Identity */}
              <div className="mb-8 flex flex-col gap-5 border-b border-white/[0.06] pb-8 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-400 to-teal-500 text-3xl font-bold text-slate-950 shadow-lg glow-emerald-sm">
                  {doctor.fullName
                    ? doctor.fullName.charAt(0).toUpperCase()
                    : "D"}
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-white">
                    Dr. {doctor.fullName}
                  </h2>

                  <p className="mt-1 text-xs text-slate-400 font-mono">
                    Doctor ID:{" "}
                    <span className="font-semibold text-emerald-400">
                      {doctor.doctorCode}
                    </span>
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    {doctor.specialization}
                  </p>
                </div>
              </div>

              {/* Form */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* Doctor ID */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Doctor Identifier
                  </label>

                  <input
                    type="text"
                    value={doctor.doctorCode}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-white/[0.06] bg-[#0B0E14] px-4 py-3 text-sm text-slate-400 font-mono outline-none"
                  />
                </div>

                {/* Medical Registration Number */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Medical Registration Number
                  </label>

                  <input
                    type="text"
                    value={doctor.medicalRegistrationNumber}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-white/[0.06] bg-[#0B0E14] px-4 py-3 text-sm text-slate-400 font-mono outline-none"
                  />
                </div>

                {/* Full Name */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                {/* Specialization */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Specialization
                  </label>

                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 font-mono"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                {/* Hospital */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Affiliated Hospital
                  </label>

                  <input
                    type="text"
                    value={doctor.hospitalName || "Not linked"}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-white/[0.06] bg-[#0B0E14] px-4 py-3 text-sm text-slate-400 outline-none"
                  />

                  <label className="mb-2 mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Hospital Code
                  </label>

                  <input
                    type="text"
                    value={doctor.hospitalCode || "Not linked"}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-white/[0.06] bg-[#0B0E14] px-4 py-3 text-sm text-slate-400 font-mono outline-none"
                  />

                  <p className="mt-2 text-xs text-slate-500">
                    Hospital association is governed cryptographically by institutional administrators and cannot be changed from this profile.
                  </p>
                </div>
              </div>

              {/* Save */}
              <div className="mt-8 border-t border-white/[0.06] pt-6">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 glow-emerald-sm disabled:cursor-not-allowed disabled:opacity-60"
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
