import { useEffect, useMemo, useState } from "react";
import { getPatientProfile, updatePatientProfile } from "../services/patientService";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type {
  PatientProfile as PatientProfileType,
} from "../types/auth";

export default function PatientProfile() {
  const [patient, setPatient] = useState<PatientProfileType | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPatient();
  }, []);

  const loadPatient = async () => {
    try {
      setError("");

      const response = await getPatientProfile();

      setPatient(response.data);
    } catch (err) {
      console.error("Failed to load patient profile:", err);
      setError("Unable to load patient information. Please login again.");
    }
  };

  const setField = (
    field: keyof PatientProfileType,
    value: string
  ) => {
    if (!patient) return;

    setPatient({
      ...patient,
      [field]: value,
    });

    setSuccess("");
    setError("");
  };

  const calculateAge = (dob: string | Date) => {
    if (!dob) return "";

    const birthDate = new Date(dob);

    if (Number.isNaN(birthDate.getTime())) {
      return "";
    }

    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const monthDifference =
      today.getMonth() - birthDate.getMonth();

    if (
      monthDifference < 0 ||
      (monthDifference === 0 &&
        today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age >= 0 ? age : "";
  };

  const age = useMemo(() => {
    return patient ? calculateAge(patient.dob) : "";
  }, [patient]);

  const dateValue = patient?.dob
    ? String(patient.dob).slice(0, 10)
    : "";

  const save = async () => {
    if (!patient) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await updatePatientProfile({
        fullName: patient.fullName.trim(),
        gender: patient.gender.trim(),
        dob: patient.dob,
        bloodGroup: patient.bloodGroup.trim(),
        phone: patient.phone.trim(),
        email: patient.email?.trim() ?? "",
        address: patient.address.trim(),
        emergencyContact: patient.emergencyContact.trim(),
      });

      setPatient(response.data);

      setSuccess("Profile updated successfully.");

    } catch (err) {
      console.error("Failed to save patient profile:", err);

      setError(
        "Unable to save your profile. Please check the entered information."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!patient && !error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-500">
          Loading patient profile...
        </p>
      </div>
    );
  }

  if (!patient && error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
        <div className="rounded-xl bg-white p-8 text-center shadow-lg">
          <h2 className="text-xl font-bold text-red-600">
            Unable to load patient information
          </h2>

          <p className="mt-2 text-gray-500">
            Please login again.
          </p>

          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="mt-5 rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white hover:bg-indigo-700"
          >
            Login Again
          </button>
        </div>
      </div>
    );
  }

  if (!patient) return null;

  return (
    <div className="flex min-h-screen bg-gray-100">

      {/* =========================
          PATIENT SIDEBAR
      ========================= */}

      <Sidebar />

      {/* =========================
          MAIN CONTENT
      ========================= */}

      <div className="flex min-w-0 flex-1 flex-col">

        {/* Top Header */}
        <TopBar patient={patient} />

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto">

          <div className="px-6 py-8 md:px-10 lg:px-12">

            {/* Page Heading */}

            <div className="mb-8">

              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
                Account
              </p>

              <h1 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">
                Your profile
              </h1>

              <p className="mt-2 text-base text-slate-500">
                Keep your personal and contact details up to date.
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

            {/* =========================
                PROFILE FORM CARD
            ========================= */}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 lg:p-10">

              {/* Patient identity */}

              <div className="mb-8 flex flex-col gap-5 border-b border-slate-200 pb-8 sm:flex-row sm:items-center">

                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-3xl font-bold text-white">
                  {patient.fullName
                    ? patient.fullName.charAt(0).toUpperCase()
                    : "P"}
                </div>

                <div>

                  <h2 className="text-2xl font-bold text-slate-900">
                    {patient.fullName}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Patient ID:{" "}
                    <span className="font-semibold text-slate-700">
                      {patient.patientCode}
                    </span>
                  </p>

                </div>

              </div>

              {/* =========================
                  FORM
              ========================= */}

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                {/* Full Name */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Full name
                  </label>

                  <input
                    type="text"
                    value={patient.fullName}
                    onChange={(e) =>
                      setField("fullName", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* Date of Birth */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Date of birth
                  </label>

                  <input
                    type="date"
                    value={dateValue}
                    onChange={(e) =>
                      setField("dob", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* Age */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Age
                  </label>

                  <input
                    type="text"
                    value={age !== "" ? `${age}` : ""}
                    readOnly
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-600 outline-none"
                  />
                </div>

                {/* Gender */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Gender
                  </label>

                  <select
                    value={patient.gender}
                    onChange={(e) =>
                      setField("gender", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Blood Group */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Blood group
                  </label>

                  <select
                    value={patient.bloodGroup}
                    onChange={(e) =>
                      setField("bloodGroup", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">Select blood group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>

                {/* Phone */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Phone number
                  </label>

                  <input
                    type="tel"
                    value={patient.phone}
                    onChange={(e) =>
                      setField("phone", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* Email */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Email
                  </label>

                  <input
                    type="email"
                    value={patient.email ?? ""}
                    onChange={(e) =>
                      setField("email", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* Emergency Contact */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Emergency contact
                  </label>

                  <input
                    type="tel"
                    value={patient.emergencyContact}
                    onChange={(e) =>
                      setField(
                        "emergencyContact",
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {/* Address */}

                <div className="md:col-span-2">

                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Address
                  </label>

                  <textarea
                    value={patient.address}
                    onChange={(e) =>
                      setField("address", e.target.value)
                    }
                    rows={4}
                    className="w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />

                </div>

              </div>

              {/* =========================
                  SAVE BUTTON
              ========================= */}

              <div className="mt-8 border-t border-slate-200 pt-6">

                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving changes..." : "Save changes"}
                </button>

              </div>

            </div>

          </div>

        </main>

      </div>

    </div>
  );
}