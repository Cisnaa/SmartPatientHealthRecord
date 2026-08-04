import { useState } from "react";
import PatientForm from "../components/PatientForm";
import DoctorForm from "../components/DoctorForm";
import HospitalForm from "../components/HospitalForm";
import LivePreview from "../components/LivePreview";
import { register } from "../services/authService";

export default function Register() {
  const [role, setRole] = useState("Patient");

  const [previewData, setPreviewData] = useState({
    name: "",
    role: "Patient",
  });

  return (
  <div className="min-h-screen bg-gradient-to-br from-blue-100 via-cyan-50 to-blue-200 flex items-center justify-center p-6">

    <div className="w-full max-w-7xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2">

      {/* LEFT SIDE */}

      <div className="p-10">

        <h1 className="text-4xl font-bold text-blue-700 mb-2">
          Smart Patient Health Record
        </h1>

        <p className="text-gray-500 mb-8">
          Create your account to securely manage healthcare records.
        </p>

        {/* Role Buttons */}

        <div className="flex gap-3 mb-8">

          <button
            onClick={() => {
              setRole("Patient");
              setPreviewData({ ...previewData, role: "Patient" });
            }}
            className={`px-5 py-2 rounded-xl font-semibold transition ${
              role === "Patient"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            Patient
          </button>

          <button
            onClick={() => {
              setRole("Doctor");
              setPreviewData({ ...previewData, role: "Doctor" });
            }}
            className={`px-5 py-2 rounded-xl font-semibold transition ${
              role === "Doctor"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            Doctor
          </button>

          <button
            onClick={() => {
              setRole("Hospital");
              setPreviewData({ ...previewData, role: "Hospital" });
            }}
            className={`px-5 py-2 rounded-xl font-semibold transition ${
              role === "Hospital"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 hover:bg-gray-200"
            }`}
          >
            Hospital
          </button>

        </div>

        {/* Dynamic Forms */}

        {role === "Patient" && (
          <PatientForm
            previewData={previewData}
            setPreviewData={setPreviewData}
          />
        )}

        {role === "Doctor" && (
          <DoctorForm
            previewData={previewData}
            setPreviewData={setPreviewData}
          />
        )}

        {role === "Hospital" && (
          <HospitalForm
            previewData={previewData}
            setPreviewData={setPreviewData}
          />
        )}

      </div>

      {/* RIGHT SIDE */}

      <div className="bg-gradient-to-br from-blue-700 to-cyan-600 flex items-center justify-center p-10">

        <LivePreview previewData={previewData} />

      </div>

    </div>

  </div>
);
}