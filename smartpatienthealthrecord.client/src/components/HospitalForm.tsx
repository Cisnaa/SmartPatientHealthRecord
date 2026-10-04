import { useState } from "react";
import { Link } from "react-router-dom";
import { register } from "../services/authService";
import { CheckCircle2, Copy, Check, Loader2, ArrowRight } from "lucide-react";

interface Props {
  previewData: { name: string; role: string };
  setPreviewData: React.Dispatch<React.SetStateAction<{ name: string; role: string }>>;
}

export default function HospitalForm({ previewData, setPreviewData }: Props) {
  const [form, setForm] = useState({
    hospitalName: "",
    licenseNumber: "",
    registrationId: "",
    location: "",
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

  const change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (name === "hospitalName") {
      setPreviewData({ ...previewData, name: value });
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const r = await register({ role: "Hospital", ...form });
      setDisplayId(r.data.displayId);
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data ||
        "Hospital facility registration failed. Please review your entries.";
      setError(typeof msg === "string" ? msg : JSON.stringify(msg));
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
          Hospital &amp; Facility Registration
        </h2>
        <p className="text-xs text-[#94A3B8] mt-0.5">
          Enroll an institutional healthcare center to authorize department and physician accounts.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-950/40 border border-red-500/40 p-3 text-xs text-red-300 flex items-start gap-2">
          <span className="text-red-400 mt-0.5">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Facility Demographics & Certifications */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Hospital / Facility Legal Name *
          </label>
          <input
            required
            name="hospitalName"
            placeholder="e.g. St. Jude Metropolitan Medical Center"
            value={form.hospitalName}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Operational License Number *
          </label>
          <input
            required
            name="licenseNumber"
            placeholder="e.g. LIC-HC-99210"
            value={form.licenseNumber}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition font-mono"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Health Authority Reg. ID *
          </label>
          <input
            required
            name="registrationId"
            placeholder="e.g. REG-HA-4819"
            value={form.registrationId}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition font-mono"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Facility Physical Location *
          </label>
          <input
            required
            name="location"
            placeholder="City, State / Metro Area"
            value={form.location}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Administrative Switchboard Phone *
          </label>
          <input
            required
            name="phone"
            placeholder="+1 (555) 012-3456"
            value={form.phone}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Official Institutional Email *
          </label>
          <input
            required
            type="email"
            name="email"
            placeholder="admin@metrohealth.org"
            value={form.email}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>
      </div>

      {/* Account Security */}
      <div className="pt-2 border-t border-white/[0.08] space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400 font-mono">
            Facility Administrator Credentials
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
              Admin Username *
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
            <span>Provisioning Facility Gateway...</span>
          </>
        ) : (
          <>
            <span>Complete Hospital Registration</span>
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
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/10 text-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
        <CheckCircle2 size={32} />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-black text-white tracking-tight">
          Facility Provisioned Successfully!
        </h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto">
          Your hospital center has been accredited. This Hospital ID must be shared with your affiliated doctors to link their registrations.
        </p>
      </div>

      <div className="mx-auto max-w-md p-5 rounded-2xl bg-[#080C16] border border-cyan-400/30 shadow-[0_0_25px_rgba(6,182,212,0.15)] space-y-2">
        <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
          Your Facility Hospital ID
        </p>
        <div className="flex items-center justify-center gap-3">
          <span className="text-2xl sm:text-3xl font-black font-mono tracking-wider text-cyan-400">
            {displayId}
          </span>
          <button
            type="button"
            onClick={copyId}
            title="Copy ID"
            className="p-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white border border-white/[0.1] transition"
          >
            {copied ? <Check size={16} className="text-cyan-400" /> : <Copy size={16} />}
          </button>
        </div>
      </div>

      <div>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0D9488] via-[#0284C7] to-[#2563EB] hover:opacity-95 text-white rounded-xl py-3 px-8 font-extrabold text-sm shadow-[0_8px_25px_rgba(13,148,136,0.4)] transition"
        >
          <span>Sign In to Hospital Portal</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
