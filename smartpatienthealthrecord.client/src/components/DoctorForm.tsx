import { useState } from "react";
import { Link } from "react-router-dom";
import { register } from "../services/authService";
import { CheckCircle2, Copy, Check, Loader2, ArrowRight } from "lucide-react";

interface Props {
  previewData: {
    name: string;
    role: string;
  };
  setPreviewData: React.Dispatch<
    React.SetStateAction<{
      name: string;
      role: string;
    }>
  >;
}

export default function DoctorForm({
  previewData,
  setPreviewData,
}: Props) {
  const [form, setForm] = useState({
    fullName: "",
    medicalRegistrationNumber: "",
    specialization: "",
    hospitalCode: "",
    phone: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
  });

  const [displayId, setDisplayId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const change = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "hospitalCode" ? value.toUpperCase() : value,
    }));

    if (name === "fullName") {
      setPreviewData({
        ...previewData,
        name: value,
      });
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!form.hospitalCode.trim()) {
      setError("Hospital Code is required to affiliate your physician practice.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await register({
        role: "Doctor",
        fullName: form.fullName.trim(),
        medicalRegistrationNumber: form.medicalRegistrationNumber.trim(),
        specialization: form.specialization.trim(),
        hospitalCode: form.hospitalCode.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        username: form.username.trim(),
        password: form.password,
      });

      setDisplayId(response.data.displayId);
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        "Doctor registration failed. Please check your credentials.";

      setError(typeof message === "string" ? message : JSON.stringify(message));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (displayId) {
    return <Success displayId={displayId} />;
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-white tracking-tight">
          Doctor &amp; Clinician Registration
        </h2>
        <p className="text-xs text-[#94A3B8] mt-0.5">
          Join the clinical network with your official medical council registration.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-950/40 border border-red-500/40 p-3 text-xs text-red-300 flex items-start gap-2">
          <span className="text-red-400 mt-0.5">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Physician Demographics & Credentials */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Full Name &amp; Title *
          </label>
          <input
            required
            name="fullName"
            placeholder="Dr. Gregory House, MD"
            value={form.fullName}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Medical Reg. Number *
          </label>
          <input
            required
            name="medicalRegistrationNumber"
            placeholder="e.g. MED-REG-8829"
            value={form.medicalRegistrationNumber}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition font-mono"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Clinical Specialization *
          </label>
          <input
            required
            name="specialization"
            placeholder="e.g. Cardiology, Neurology"
            value={form.specialization}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Affiliated Hospital Code *
          </label>
          <input
            required
            name="hospitalCode"
            placeholder="e.g. HOS-00001"
            value={form.hospitalCode}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition font-mono uppercase"
          />
          <p className="mt-1 text-[10px] text-slate-500">
            Provided by your hospital administrative coordinator.
          </p>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Contact Phone Number *
          </label>
          <input
            required
            name="phone"
            placeholder="+1 (555) 019-2834"
            value={form.phone}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Professional Email *
          </label>
          <input
            required
            type="email"
            name="email"
            placeholder="doctor@hospital.org"
            value={form.email}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>
      </div>

      {/* Account Security */}
      <div className="pt-2 border-t border-white/[0.08] space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 font-mono">
            Physician Credentials
          </p>
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-[11px] text-[#38BDF8] hover:text-cyan-300 transition cursor-pointer font-medium bg-transparent border-none"
          >
            {showPassword ? "Hide Passwords" : "Show Passwords"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
              Portal Username *
            </label>
            <input
              required
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={change}
              className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
              Password *
            </label>
            <input
              required
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={change}
              className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
              Confirm Password *
            </label>
            <input
              required
              type={showPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={change}
              className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full mt-4 bg-gradient-to-r from-[#0D9488] via-[#0284C7] to-[#2563EB] hover:opacity-95 hover:-translate-y-0.5 text-white rounded-xl py-3.5 px-4 font-extrabold text-sm shadow-[0_8px_25px_rgba(13,148,136,0.4)] hover:shadow-[0_12px_30px_rgba(13,148,136,0.5)] transition duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            <span>Verifying Physician Credentials...</span>
          </>
        ) : (
          <>
            <span>Complete Doctor Registration</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
}

function Success({ displayId }: { displayId: string }) {
  const [copied, setCopied] = useState(false);

  const copyId = () => {
    navigator.clipboard.writeText(displayId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="py-8 space-y-6 text-center animate-fadeIn">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/10 text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.3)]">
        <CheckCircle2 size={32} />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-black text-white tracking-tight">
          Physician Enrolled Successfully!
        </h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto">
          Your medical practitioner profile is activated. Retain your assigned Doctor ID for signing and consultations.
        </p>
      </div>

      <div className="mx-auto max-w-md p-5 rounded-2xl bg-[#080C16] border border-emerald-400/30 shadow-[0_0_25px_rgba(16,185,129,0.15)] space-y-2">
        <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
          Your Permanent Doctor ID
        </p>
        <div className="flex items-center justify-center gap-3">
          <span className="text-2xl sm:text-3xl font-black font-mono tracking-wider text-emerald-400">
            {displayId}
          </span>
          <button
            type="button"
            onClick={copyId}
            title="Copy ID"
            className="p-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white border border-white/[0.1] transition"
          >
            {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
          </button>
        </div>
      </div>

      <div>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0D9488] via-[#0284C7] to-[#2563EB] hover:opacity-95 text-white rounded-xl py-3 px-8 font-extrabold text-sm shadow-[0_8px_25px_rgba(13,148,136,0.4)] transition"
        >
          <span>Sign In to Doctor Workspace</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}