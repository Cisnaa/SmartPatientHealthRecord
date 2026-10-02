import { useEffect, useState } from "react";
import { Building2, LockKeyhole, Pencil, RotateCcw, Save, X } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { getHospitalProfile, updateHospitalProfile, type HospitalProfile as HospitalProfileData, type UpdateHospitalProfile } from "../services/hospitalService";

const editableFields = (hospital: HospitalProfileData): UpdateHospitalProfile => ({ hospitalName: hospital.hospitalName, location: hospital.location, phone: hospital.phone, email: hospital.email });

export default function HospitalProfile() {
  const [hospital, setHospital] = useState<HospitalProfileData | null>(null);
  const [form, setForm] = useState<UpdateHospitalProfile>({ hospitalName: "", location: "", phone: "", email: "" });
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getHospitalProfile().then(({ data }) => { setHospital(data); setForm(editableFields(data)); }).catch(() => setError("Unable to load hospital profile."));
  }, []);

  const startEditing = () => { setError(""); setMessage(""); setEditing(true); };
  const cancelEditing = () => { if (hospital) setForm(editableFields(hospital)); setError(""); setMessage(""); setEditing(false); };
  const resetForm = () => { if (hospital) setForm(editableFields(hospital)); setMessage(""); };
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true); setError(""); setMessage("");
    try {
      const { data } = await updateHospitalProfile(form);
      setHospital(data); setForm(editableFields(data)); setEditing(false);
      setMessage("Hospital profile updated successfully.");
    } catch { setError("Unable to update hospital profile. Please review the details and try again."); }
    finally { setSaving(false); }
  };

  if (!hospital && !error) return <Loading />;
  if (!hospital) return <Error text={error} />;
  return <div className="flex min-h-screen bg-slate-100"><HospitalSidebar /><div className="min-w-0 flex-1"><HospitalTopBar hospital={hospital} /><main className="mx-auto max-w-5xl p-5 md:p-8"><header className="flex items-start gap-3"><span className="rounded-xl bg-blue-50 p-3 text-blue-600"><Building2 size={24} /></span><div><h1 className="text-3xl font-bold tracking-tight text-slate-900">Hospital Profile</h1><p className="mt-1 text-slate-500">View and manage your hospital account information.</p></div></header><section className="mt-7 rounded-2xl bg-white p-6 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5"><div><h2 className="text-xl font-bold text-slate-900">{hospital.hospitalName}</h2><p className="mt-1 text-sm font-semibold text-blue-600">Hospital Code: {hospital.hospitalCode}</p></div><span className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600"><LockKeyhole size={14} />Registration fields are protected</span></div><form onSubmit={save} className="mt-6"><div className="grid gap-5 md:grid-cols-2"><Field label="Hospital Name" value={form.hospitalName} disabled={!editing || saving} onChange={(value) => setForm({ ...form, hospitalName: value })} /><Field label="Location" value={form.location} disabled={!editing || saving} onChange={(value) => setForm({ ...form, location: value })} /><Field label="Phone" type="tel" value={form.phone} disabled={!editing || saving} onChange={(value) => setForm({ ...form, phone: value })} /><Field label="Email" type="email" value={form.email} disabled={!editing || saving} onChange={(value) => setForm({ ...form, email: value })} /><ReadOnly label="Hospital Code" value={hospital.hospitalCode} /><ReadOnly label="License Number" value={hospital.licenseNumber} /><ReadOnly label="Registration ID" value={hospital.registrationId} /></div>{error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}{message && <p className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}<div className="mt-6 flex flex-wrap gap-3">{editing ? <><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"><Save size={17} />{saving ? "Saving..." : "Save Changes"}</button><button type="button" disabled={saving} onClick={resetForm} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"><RotateCcw size={17} />Reset</button><button type="button" disabled={saving} onClick={cancelEditing} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"><X size={17} />Cancel</button></> : <button type="button" onClick={startEditing} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"><Pencil size={17} />Edit Profile</button>}</div></form></section></main></div></div>;
}

function Field({ label, value, onChange, disabled, type = "text" }: { label: string; value: string; onChange: (value: string) => void; disabled: boolean; type?: string }) { return <label className="block text-sm font-medium text-slate-700">{label}<input required type={type} value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500" /></label>; }
function ReadOnly({ label, value }: { label: string; value: string }) { return <div><p className="text-sm font-medium text-slate-700">{label}</p><p className="mt-2 rounded-xl bg-slate-50 px-3 py-2.5 text-slate-600">{value || "Not provided"}</p></div>; }
function Loading() { return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">Loading hospital information...</div>; }
function Error({ text }: { text: string }) { return <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-red-700">{text}</div>; }
