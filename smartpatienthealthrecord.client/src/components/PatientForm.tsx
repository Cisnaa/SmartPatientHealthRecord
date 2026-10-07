import { useState } from "react";
import { Link } from "react-router-dom";
import { register } from "../services/authService";
import { CheckCircle2, Copy, Check, Loader2, ArrowRight } from "lucide-react";

interface Props {
  previewData: { name: string; role: string };
  setPreviewData: React.Dispatch<React.SetStateAction<{ name: string; role: string }>>;
}

export default function PatientForm({ previewData, setPreviewData }: Props) {
  const [form, setForm] = useState({
    fullName: "",
    aadhaarNumber: "",
    phone: "",
    gender: "",
    dob: "",
    occupation: "",
    email: "",
    username: "",
    password: "",
    confirmPassword: "",
    bloodGroup: "",
    address: "",
    emergencyContact: "",
  });

  const [displayId, setDisplayId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [aadhaarError, setAadhaarError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const change = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (name === "aadhaarNumber") {
      // Accept only numeric digits and limit to exactly 12 digits
      const digitsOnly = value.replace(/\D/g, "").slice(0, 12);
      setForm((prev) => ({ ...prev, aadhaarNumber: digitsOnly }));
      if (digitsOnly.length > 0 && digitsOnly.length < 12) {
        setAadhaarError("Aadhaar Number must be exactly 12 digits.");
      } else {
        setAadhaarError("");
      }
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === "fullName") {
      setPreviewData({ ...previewData, name: value });
    }
  };

  const handleAadhaarBlur = () => {
    if (!form.aadhaarNumber) {
      setAadhaarError("Aadhaar Number is required.");
    } else if (form.aadhaarNumber.length !== 12) {
      setAadhaarError("Aadhaar Number must be exactly 12 digits.");
    } else {
      setAadhaarError("");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.aadhaarNumber || form.aadhaarNumber.length !== 12) {
      const msg = "Aadhaar Number must be exactly 12 digits.";
      setAadhaarError(msg);
      setError(msg);
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const r = await register({ role: "Patient", ...form });
      setDisplayId(r.data.displayId);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Registration failed. Please check your details.";
      setError(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (displayId) {
    return <Success role="Patient" displayId={displayId} />;
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-white tracking-tight">
          Patient Registration
        </h2>
        <p className="text-xs text-[#94A3B8] mt-0.5">
          Fill in your clinical details to initialize your smart health record.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-950/40 border border-red-500/40 p-3 text-xs text-red-300 flex items-start gap-2">
          <span className="text-red-400 mt-0.5">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Basic Demographics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Full Name *
          </label>
          <input
            required
            name="fullName"
            placeholder="e.g. Eleanor Vance"
            value={form.fullName}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Aadhaar Number *
          </label>
          <input
            required
            type="text"
            inputMode="numeric"
            pattern="[0-9]{12}"
            maxLength={12}
            name="aadhaarNumber"
            placeholder="Enter 12-digit Aadhaar number"
            value={form.aadhaarNumber}
            onChange={change}
            onBlur={handleAadhaarBlur}
            className={`w-full bg-[#080C16]/85 border rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none transition ${
              aadhaarError
                ? "border-red-500/60 focus:border-red-400 focus:shadow-[0_0_15px_rgba(239,68,68,0.3)]"
                : "border-teal-400/25 focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)]"
            }`}
          />
          {aadhaarError && (
            <p className="mt-1 text-[11px] text-red-400 font-medium">{aadhaarError}</p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Phone Number *
          </label>
          <input
            required
            name="phone"
            placeholder="+1 (555) 000-0000"
            value={form.phone}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Gender *
          </label>
          <select
            required
            name="gender"
            value={form.gender}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          >
            <option value="" className="bg-[#080C16] text-slate-400">Select Gender</option>
            <option value="Male" className="bg-[#080C16] text-white">Male</option>
            <option value="Female" className="bg-[#080C16] text-white">Female</option>
            <option value="Other" className="bg-[#080C16] text-white">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Date of Birth *
          </label>
          <input
            required
            type="date"
            name="dob"
            value={form.dob}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition scheme-dark"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Blood Group
          </label>
          <select
            name="bloodGroup"
            value={form.bloodGroup}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          >
            <option value="" className="bg-[#080C16] text-slate-400">Select Blood Group</option>
            <option value="A+" className="bg-[#080C16] text-white">A+</option>
            <option value="A-" className="bg-[#080C16] text-white">A-</option>
            <option value="B+" className="bg-[#080C16] text-white">B+</option>
            <option value="B-" className="bg-[#080C16] text-white">B-</option>
            <option value="AB+" className="bg-[#080C16] text-white">AB+</option>
            <option value="AB-" className="bg-[#080C16] text-white">AB-</option>
            <option value="O+" className="bg-[#080C16] text-white">O+</option>
            <option value="O-" className="bg-[#080C16] text-white">O-</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Emergency Contact
          </label>
          <input
            name="emergencyContact"
            placeholder="Emergency Contact Phone"
            value={form.emergencyContact}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Occupation
          </label>
          <input
            name="occupation"
            placeholder="e.g. Software Engineer"
            value={form.occupation}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
            Email Address *
          </label>
          <input
            required
            type="email"
            name="email"
            placeholder="eleanor@example.com"
            value={form.email}
            onChange={change}
            className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
          Residential Address
        </label>
        <textarea
          rows={2}
          name="address"
          placeholder="Street, City, State, ZIP code"
          value={form.address}
          onChange={change}
          className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] transition"
        />
      </div>

      {/* Account Credentials */}
      <div className="pt-2 border-t border-white/[0.08] space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-400 font-mono">
            Account Access Security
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
              Username *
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
            <span>Initializing Patient Vault...</span>
          </>
        ) : (
          <>
            <span>Complete Patient Registration</span>
            <ArrowRight size={16} />
          </>
        )}
      </button>
    </form>
  );
}

function Success({ role, displayId }: { role: string; displayId: string }) {
  const [copied, setCopied] = useState(false);

  const copyId = () => {
    navigator.clipboard.writeText(displayId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="py-8 space-y-6 text-center animate-fadeIn">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-teal-400/40 bg-teal-500/10 text-teal-400 shadow-[0_0_30px_rgba(45,212,191,0.3)]">
        <CheckCircle2 size={32} />
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-black text-white tracking-tight">
          Registration Complete!
        </h2>
        <p className="text-sm text-slate-400 max-w-sm mx-auto">
          Your universal {role} account has been provisioned. Save your generated identification token below.
        </p>
      </div>

      <div className="mx-auto max-w-md p-5 rounded-2xl bg-[#080C16] border border-teal-400/30 shadow-[0_0_25px_rgba(45,212,191,0.15)] space-y-2">
        <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
          Your Permanent {role} ID
        </p>
        <div className="flex items-center justify-center gap-3">
          <span className="text-2xl sm:text-3xl font-black font-mono tracking-wider text-[#2DD4BF]">
            {displayId}
          </span>
          <button
            type="button"
            onClick={copyId}
            title="Copy ID"
            className="p-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white border border-white/[0.1] transition"
          >
            {copied ? <Check size={16} className="text-teal-400" /> : <Copy size={16} />}
          </button>
        </div>
      </div>

      <div>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0D9488] via-[#0284C7] to-[#2563EB] hover:opacity-95 text-white rounded-xl py-3 px-8 font-extrabold text-sm shadow-[0_8px_25px_rgba(13,148,136,0.4)] transition"
        >
          <span>Proceed to Login</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
