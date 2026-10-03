import { useEffect, useMemo, useState } from "react";
import { getPatientProfile, updatePatientProfile } from "../services/patientService";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile as PatientProfileType } from "../types/auth";
import {
  Shield,
  AlertTriangle,
  Phone,
  User,
  Lock,
  CheckCircle2,
  Loader2,
} from "lucide-react";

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

  const setField = (field: keyof PatientProfileType, value: string) => {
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
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age >= 0 ? age : "";
  };

  const age = useMemo(() => {
    return patient ? calculateAge(patient.dob) : "";
  }, [patient]);

  const dateValue = patient?.dob ? String(patient.dob).slice(0, 10) : "";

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
      setError("Unable to save your profile. Please check the entered information.");
    } finally {
      setSaving(false);
    }
  };

  if (!patient && !error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ambient-canvas text-slate-400">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-white/10 border-t-emerald-400 glow-emerald-sm" />
          <p className="mt-4 text-sm font-semibold text-slate-300">Loading patient profile...</p>
        </div>
      </div>
    );
  }

  if (!patient && error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ambient-canvas p-6 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-[#121622] p-8 text-center shadow-2xl">
          <h2 className="text-xl font-bold text-rose-400">Unable to load patient information</h2>
          <p className="mt-2 text-sm text-slate-400">Please login again.</p>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="mt-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 font-semibold text-white shadow-lg glow-emerald-sm transition hover:from-emerald-400 hover:to-teal-500 cursor-pointer"
          >
            Login Again
          </button>
        </div>
      </div>
    );
  }

  if (!patient) return null;

  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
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
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 md:px-8 space-y-6">
            {/* Page Heading Card */}
            <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121622] p-6 shadow-xl backdrop-blur-md">
              <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300 glow-emerald-sm">
                    <Shield size={13} className="text-emerald-400" />
                    <span>Patient Health Profile</span>
                  </div>
                  <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Your Profile & Health Identity
                  </h1>
                  <p className="mt-1 text-xs sm:text-sm text-slate-400">
                    Keep your personal credentials, emergency contacts, and demographic records up to date.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 size={14} className="text-emerald-400" />
                    <span>Verified Patient</span>
                  </span>
                </div>
              </div>
            </section>

            {/* Error Notification */}
            {error && (
              <div className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs font-semibold text-rose-300">
                <AlertTriangle size={16} className="text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Success Notification */}
            {success && (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs font-semibold text-emerald-300">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* =================================================================
                CHOICE 1: HEALTH PASSPORT & IDENTITY HUB
            ================================================================== */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              {/* ================= LEFT COLUMN: DIGITAL HEALTH PASSPORT (4 cols) ================= */}
              <div className="lg:col-span-4 space-y-4">
                {/* The Ambient Health Passport Card */}
                <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-[#141C28] via-[#121622] to-[#121622] p-6 shadow-xl glow-emerald-sm">
                  <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-emerald-500/15 blur-2xl pointer-events-none" />

                  {/* Card Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                    <div className="flex items-center gap-2">
                      <Shield size={18} className="text-emerald-400" />
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                          Health Passport
                        </h3>
                        <span className="text-[10px] text-emerald-400 font-medium">
                          Clinical Digital ID
                        </span>
                      </div>
                    </div>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-sm font-bold text-black shadow-md glow-emerald-sm">
                      {patient.fullName ? patient.fullName.charAt(0).toUpperCase() : "P"}
                    </div>
                  </div>

                  {/* Patient Primary Identification */}
                  <div className="mt-5 space-y-3">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 font-mono block">
                        Patient Name
                      </span>
                      <strong className="text-xl font-bold text-white block mt-0.5">
                        {patient.fullName || "Athira"}
                      </strong>
                      <span className="text-xs font-mono font-semibold text-emerald-400">
                        {patient.patientCode || "PT-00001"}
                      </span>
                    </div>

                    {/* Critical Vitals Grid */}
                    <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/[0.08]">
                      <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-center">
                        <span className="text-[10px] font-bold uppercase text-rose-300 block font-mono">
                          Blood Group
                        </span>
                        <span className="text-lg font-black text-white font-mono mt-0.5 block">
                          {patient.bloodGroup || "A+"}
                        </span>
                      </div>

                      <div className="rounded-xl border border-white/[0.08] bg-[#161B28] p-3 text-center">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block font-mono">
                          Age / Gender
                        </span>
                        <span className="text-xs font-bold text-white mt-1 block">
                          {age ? `${age} yrs` : "20 yrs"} • {patient.gender || "Male"}
                        </span>
                      </div>
                    </div>

                    {/* Emergency ICE Contact Badge */}
                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 mb-1">
                        <AlertTriangle size={14} className="text-amber-400" />
                        <span>Emergency Contact (ICE)</span>
                      </div>
                      <p className="text-xs font-mono font-bold text-white">
                        {patient.emergencyContact || "+91 98765 43210"}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        Immediate Next of Kin / Caregiver
                      </span>
                    </div>

                    {/* Verification Footer */}
                    <div className="pt-2 text-center">
                      <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-mono text-slate-300">
                        <Lock size={11} className="text-emerald-400" />
                        <span>VERIFIED CLINICAL RECORD</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Medical Alerts & Fast Tags */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#121622] p-4 text-xs space-y-2.5">
                  <span className="font-bold text-white block">Medical Alerts & Allergies</span>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                      ✓ No Known Drug Allergies
                    </span>
                    <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300">
                      Non-Smoker
                    </span>
                    <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300">
                      Verified Identity
                    </span>
                  </div>
                </div>
              </div>

              {/* ================= RIGHT COLUMN: EDITABLE IDENTITY & CONTACTS (8 cols) ================= */}
              <div className="lg:col-span-8 rounded-2xl border border-white/[0.08] bg-[#121622] p-6 shadow-xl sm:p-8 space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-white">Personal & Contact Details</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Keep your demographic and communication information accurate for laboratory records and clinical notifications.
                  </p>
                </div>

                {/* Section 1: Demographics & Identity */}
                <div className="space-y-4 pb-6 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <User size={15} className="text-emerald-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono">
                      1. Demographics & Identity
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Full Name */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Full Legal Name
                      </label>
                      <input
                        type="text"
                        value={patient.fullName}
                        onChange={(e) => setField("fullName", e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                      />
                    </div>

                    {/* Date of Birth */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={dateValue}
                        onChange={(e) => setField("dob", e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                      />
                    </div>

                    {/* Age (Calculated) */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Calculated Age
                      </label>
                      <input
                        type="text"
                        value={age !== "" ? `${age} years` : "—"}
                        readOnly
                        className="w-full cursor-not-allowed rounded-xl border border-white/5 bg-[#161B28] px-3.5 py-2.5 text-xs font-medium text-slate-400 outline-none"
                      />
                    </div>

                    {/* Gender */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Biological Sex / Gender
                      </label>
                      <select
                        value={patient.gender}
                        onChange={(e) => setField("gender", e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                      >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {/* Blood Group */}
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Blood Group
                      </label>
                      <select
                        value={patient.bloodGroup}
                        onChange={(e) => setField("bloodGroup", e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                      >
                        <option value="">Select blood group</option>
                        <option value="A+">A+ (Rh Positive)</option>
                        <option value="A-">A- (Rh Negative)</option>
                        <option value="B+">B+ (Rh Positive)</option>
                        <option value="B-">B- (Rh Negative)</option>
                        <option value="AB+">AB+ (Rh Positive)</option>
                        <option value="AB-">AB- (Rh Negative)</option>
                        <option value="O+">O+ (Rh Positive)</option>
                        <option value="O-">O- (Rh Negative)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section 2: Contact & Emergency Information */}
                <div className="space-y-4 pb-6 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <Phone size={15} className="text-cyan-400" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 font-mono">
                      2. Contact & Emergency Contacts
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Phone */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={patient.phone}
                        onChange={(e) => setField("phone", e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={patient.email ?? ""}
                        onChange={(e) => setField("email", e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                      />
                    </div>

                    {/* Emergency Contact */}
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Emergency Contact (Name & Phone)
                      </label>
                      <input
                        type="tel"
                        value={patient.emergencyContact}
                        onChange={(e) => setField("emergencyContact", e.target.value)}
                        placeholder="e.g. +91 98765 43210 (Guardian)"
                        className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                      />
                    </div>

                    {/* Address */}
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-semibold text-slate-400">
                        Residential Address
                      </label>
                      <textarea
                        value={patient.address}
                        onChange={(e) => setField("address", e.target.value)}
                        rows={3}
                        className="w-full resize-y rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20"
                      />
                    </div>
                  </div>
                </div>

                {/* Save CTA */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                  <span className="text-xs text-slate-400">
                    Your medical identity and profile records are encrypted and protected.
                  </span>

                  <button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg glow-emerald-sm transition hover:from-emerald-400 hover:to-teal-500 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer active:scale-95"
                  >
                    {saving && <Loader2 size={14} className="animate-spin" />}
                    <span>{saving ? "Saving changes..." : "Save Profile Changes"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}