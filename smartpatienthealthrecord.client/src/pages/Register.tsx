import { useState } from "react";
import { Link } from "react-router-dom";
import PatientForm from "../components/PatientForm";
import DoctorForm from "../components/DoctorForm";
import HospitalForm from "../components/HospitalForm";
import LivePreview from "../components/LivePreview";
import { ShieldCheck, User, Stethoscope, Building2, Sparkles, Activity, FileText } from "lucide-react";

export default function Register() {
  const [role, setRole] = useState("Patient");

  const [previewData, setPreviewData] = useState({
    name: "",
    role: "Patient",
  });

  return (
    <div className="min-h-screen bg-[#060B14] relative overflow-hidden flex items-center justify-center p-4 sm:p-6 lg:p-8 text-slate-100">
      {/* Background Ambient Radial Glows (Same as Login Aesthetic) */}
      <div
        className="absolute top-[-10%] left-[-10%] w-[55vw] h-[55vw] rounded-full pointer-events-none opacity-25 blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(14, 165, 233, 0.4) 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-[-15%] right-[-10%] w-[50vw] h-[50vw] rounded-full pointer-events-none opacity-20 blur-[130px]"
        style={{ background: "radial-gradient(circle, rgba(45, 212, 191, 0.35) 0%, transparent 70%)" }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] pointer-events-none opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(rgba(56, 189, 248, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.08) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      {/* Main Split Container */}
      <div className="relative z-10 w-full max-w-[1260px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start my-auto py-6">
        
        {/* ==============================================================
             LEFT WING: ELEVATED REGISTRATION FORM CARD
             ============================================================== */}
        <div className="lg:col-span-7 xl:col-span-7 flex justify-center lg:justify-start">
          <div className="w-full rounded-[26px] bg-[#0D1321]/90 border border-teal-400/35 p-6 sm:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.65),0_0_35px_rgba(45,212,191,0.15)] backdrop-blur-2xl">
            
            {/* Top Brand Header (Exact Login Preview Header) */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-[46px] w-[46px] rounded-[14px] bg-[#070A11] border border-teal-400/35 flex items-center justify-center shadow-[0_0_18px_rgba(45,212,191,0.25)] shrink-0">
                <img
                  src="/mediregister-icon.png"
                  alt="MediRegister Emblem"
                  className="h-8 w-8 object-contain"
                />
              </div>
              <div>
                <h3 className="text-[20px] font-black text-white tracking-tight leading-[1.1]">
                  <span>Medi</span>
                  <span className="text-[#2DD4BF]">Register</span>
                </h3>
                <p className="text-[9.5px] font-extrabold text-[#38BDF8] tracking-[0.18em] uppercase font-mono mt-0.5">
                  Smart Patient Health Record
                </p>
              </div>
            </div>

            {/* Role Switcher Pill Bar */}
            <div className="mb-6">
              <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-2 font-mono">
                Select Account Designation
              </label>

              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#080C16] border border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => {
                    setRole("Patient");
                    setPreviewData((prev) => ({ ...prev, role: "Patient" }));
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    role === "Patient"
                      ? "bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-[0_0_15px_rgba(45,212,191,0.35)] border border-teal-400/50"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.03]"
                  }`}
                >
                  <User size={15} />
                  <span>Patient</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole("Doctor");
                    setPreviewData((prev) => ({ ...prev, role: "Doctor" }));
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    role === "Doctor"
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.35)] border border-emerald-400/50"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.03]"
                  }`}
                >
                  <Stethoscope size={15} />
                  <span>Doctor</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole("Hospital");
                    setPreviewData((prev) => ({ ...prev, role: "Hospital" }));
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                    role === "Hospital"
                      ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.35)] border border-cyan-400/50"
                      : "text-slate-400 hover:text-white hover:bg-white/[0.03]"
                  }`}
                >
                  <Building2 size={15} />
                  <span>Hospital</span>
                </button>
              </div>
            </div>

            {/* Dynamic Role Form */}
            <div className="pt-1">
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

            {/* Bottom Footer Link to Login */}
            <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between text-xs">
              <span className="text-[#64748B]">
                Already have a provisioned account?
              </span>
              <Link
                to="/login"
                className="text-[#2DD4BF] hover:text-teal-300 font-bold transition inline-flex items-center"
              >
                Sign In to Workspace →
              </Link>
            </div>
          </div>
        </div>

        {/* ==============================================================
             RIGHT WING: LIVE DIGITAL HEALTH IDENTITY PASSPORT & ECOSYSTEM
             ============================================================== */}
        <div className="lg:col-span-5 xl:col-span-5 flex flex-col items-center lg:items-end space-y-6">
          
          {/* Live Preview Card */}
          <LivePreview previewData={previewData} />

          {/* Clinical Architecture Features Capsule */}
          <div className="w-full max-w-[440px] rounded-2xl bg-[#090E1A]/80 border border-white/[0.08] p-5 backdrop-blur-md space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-teal-400">
              <Sparkles size={14} />
              <span>Platform Capabilities</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs text-slate-300">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <Activity size={14} className="text-emerald-400" />
                <span>Biometric Trends</span>
              </div>
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <FileText size={14} className="text-cyan-400" />
                <span>AI Lab Summaries</span>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2 text-[11px] font-mono text-slate-400">
              <ShieldCheck size={14} className="text-teal-400 shrink-0" />
              <span>Protected by Enterprise Clinical Encryption (AES-256 GCM)</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
