import { useEffect, useState } from "react";
import { Building2, LockKeyhole, Pencil, RotateCcw, Save, X } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import {
  getHospitalProfile,
  updateHospitalProfile,
  type HospitalProfile as HospitalProfileData,
  type UpdateHospitalProfile,
} from "../services/hospitalService";

const editableFields = (hospital: HospitalProfileData): UpdateHospitalProfile => ({
  hospitalName: hospital.hospitalName,
  location: hospital.location,
  phone: hospital.phone,
  email: hospital.email,
});

export default function HospitalProfile() {
  const [hospital, setHospital] = useState<HospitalProfileData | null>(null);
  const [form, setForm] = useState<UpdateHospitalProfile>({
    hospitalName: "",
    location: "",
    phone: "",
    email: "",
  });
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getHospitalProfile()
      .then(({ data }) => {
        setHospital(data);
        setForm(editableFields(data));
      })
      .catch(() => setError("Unable to load hospital profile."));
  }, []);

  const startEditing = () => {
    setError("");
    setMessage("");
    setEditing(true);
  };

  const cancelEditing = () => {
    if (hospital) setForm(editableFields(hospital));
    setError("");
    setMessage("");
    setEditing(false);
  };

  const resetForm = () => {
    if (hospital) setForm(editableFields(hospital));
    setMessage("");
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { data } = await updateHospitalProfile(form);
      setHospital(data);
      setForm(editableFields(data));
      setEditing(false);
      setMessage("Hospital profile updated successfully.");
    } catch {
      setError(
        "Unable to update hospital profile. Please review the details and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (!hospital && !error) return <Loading />;
  if (!hospital) return <Error text={error} />;

  return (
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100 selection:bg-cyan-500/20 selection:text-cyan-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-cyan-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-blue-500/5 blur-[140px]" />

      <HospitalSidebar />

      <div className="min-w-0 flex-1">
        <HospitalTopBar hospital={hospital} />

        <main className="mx-auto max-w-5xl p-5 md:p-8">
          <header className="flex items-start gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400 shadow-lg glow-cyan-sm">
              <Building2 size={24} />
            </span>
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400 tracking-wider uppercase mb-1">
                Institutional Credential
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white">
                Hospital Profile
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                View and configure hospital facility records, accreditation, and administrative contact channels.
              </p>
            </div>
          </header>

          <section className="mt-7 rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-5">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {hospital.hospitalName}
                </h2>
                <p className="mt-1 font-mono text-xs font-semibold text-cyan-400">
                  Facility Code: {hospital.hospitalCode}
                </p>
              </div>

              <span className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0E121B] px-3.5 py-1.5 text-xs font-medium text-slate-300">
                <LockKeyhole size={13} className="text-cyan-400" />
                Accreditation fields are immutable
              </span>
            </div>

            <form onSubmit={save} className="mt-6">
              <div className="grid gap-5 md:grid-cols-2">
                <Field
                  label="Hospital Legal Name"
                  value={form.hospitalName}
                  disabled={!editing || saving}
                  onChange={(value) => setForm({ ...form, hospitalName: value })}
                />
                <Field
                  label="Location & Address"
                  value={form.location}
                  disabled={!editing || saving}
                  onChange={(value) => setForm({ ...form, location: value })}
                />
                <Field
                  label="Contact Phone"
                  type="tel"
                  value={form.phone}
                  disabled={!editing || saving}
                  onChange={(value) => setForm({ ...form, phone: value })}
                />
                <Field
                  label="Administrative Email"
                  type="email"
                  value={form.email}
                  disabled={!editing || saving}
                  onChange={(value) => setForm({ ...form, email: value })}
                />
                <ReadOnly label="Hospital Code" value={hospital.hospitalCode} isMono />
                <ReadOnly label="License Accreditation" value={hospital.licenseNumber} isMono />
                <ReadOnly label="Ministry Registration ID" value={hospital.registrationId} isMono />
              </div>

              {error && (
                <p className="mt-5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
                  {error}
                </p>
              )}

              {message && (
                <p className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                  {message}
                </p>
              )}

              <div className="mt-8 border-t border-white/[0.06] pt-6 flex flex-wrap gap-3">
                {editing ? (
                  <>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400 glow-cyan-sm disabled:opacity-60"
                    >
                      <Save size={16} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={resetForm}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0E121B] px-5 py-2.5 font-semibold text-slate-300 hover:bg-white/[0.05] disabled:opacity-60 transition"
                    >
                      <RotateCcw size={16} />
                      Reset
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={cancelEditing}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0E121B] px-5 py-2.5 font-semibold text-slate-300 hover:bg-white/[0.05] disabled:opacity-60 transition"
                    >
                      <X size={16} />
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={startEditing}
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400 glow-cyan-sm"
                  >
                    <Pencil size={16} />
                    Edit Profile
                  </button>
                )}
              </div>
            </form>
          </section>
        </main>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  type?: string;
}) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
      {label}
      <input
        required
        type={type}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-white/[0.1] bg-[#0B0E14] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 disabled:cursor-not-allowed disabled:border-white/[0.04] disabled:text-slate-400"
      />
    </label>
  );
}

function ReadOnly({
  label,
  value,
  isMono = false,
}: {
  label: string;
  value: string;
  isMono?: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p
        className={`mt-2 rounded-xl border border-white/[0.06] bg-[#0E121B] px-4 py-3 text-sm text-slate-300 ${
          isMono ? "font-mono text-cyan-300" : ""
        }`}
      >
        {value || "Not provided"}
      </p>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
      <div className="flex items-center gap-3">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
        <span>Loading hospital information...</span>
      </div>
    </div>
  );
}

function Error({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] p-6 text-rose-400">
      {text}
    </div>
  );
}
