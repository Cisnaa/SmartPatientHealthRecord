import { useEffect, useState } from "react";
import { Eye, FileText, Search, X } from "lucide-react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import { getHospitalMedicalRecordDetails, getHospitalMedicalRecords, getHospitalProfile, type HospitalMedicalRecord, type HospitalProfile } from "../services/hospitalService";

const formatDate = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));

export default function HospitalMedicalRecords() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [records, setRecords] = useState<HospitalMedicalRecord[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [record, setRecord] = useState<HospitalMedicalRecord | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const closeDetails = () => { setRecord(null); setDetailsError(""); setDetailsLoading(false); };

  useEffect(() => { getHospitalProfile().then((response) => setHospital(response.data)).catch(() => setError("Unable to load hospital information.")); }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => { setLoading(true); getHospitalMedicalRecords(query).then((response) => { setRecords(response.data); setError(""); }).catch(() => setError("Unable to load hospital medical records.")).finally(() => setLoading(false)); }, 250);
    return () => window.clearTimeout(timer);
  }, [query]);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") closeDetails(); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const viewRecord = async (medicalRecordId: number) => {
    setDetailsLoading(true); setDetailsError(""); setRecord(null);
    try { setRecord((await getHospitalMedicalRecordDetails(medicalRecordId)).data); }
    catch { setDetailsError("Unable to load medical record details."); }
    finally { setDetailsLoading(false); }
  };

  if (!hospital && !error) return <Loading label="Loading medical records..." />;
  if (!hospital) return <Error text={error} />;
  return <div className="flex min-h-screen bg-slate-100"><HospitalSidebar /><div className="min-w-0 flex-1"><HospitalTopBar hospital={hospital} /><main className="mx-auto max-w-7xl p-5 md:p-8"><p className="text-sm font-semibold text-blue-600">RECORDED CARE</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Medical Records</h1><p className="mt-2 text-slate-500">Records created by doctors associated with {hospital.hospitalName}.</p><section className="mt-7 rounded-2xl bg-white p-5 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-3"><span className="rounded-xl bg-blue-50 p-3 text-blue-600"><FileText size={22} /></span><div><h2 className="font-bold text-slate-900">Hospital Medical Records</h2><p className="text-sm text-slate-500">{loading ? "Loading..." : `${records.length} record${records.length === 1 ? "" : "s"} found`}</p></div></div><label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-slate-400"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Patient, doctor, ID, diagnosis" className="w-56 bg-transparent text-sm text-slate-700 outline-none" /></label></div>{error ? <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : loading ? <p className="mt-6 text-sm text-slate-500">Loading medical records...</p> : records.length === 0 ? <p className="mt-6 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">No hospital medical records available.</p> : <RecordsTable records={records} viewRecord={viewRecord} />}</section></main></div>{(detailsLoading || record || detailsError) && <DetailsModal record={record} loading={detailsLoading} error={detailsError} close={closeDetails} />}</div>;
}

function RecordsTable({ records, viewRecord }: { records: HospitalMedicalRecord[]; viewRecord: (id: number) => void }) { return <div className="mt-6 overflow-x-auto"><table className="min-w-full text-left text-sm"><thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Patient</th><th className="px-4 py-3">Patient ID</th><th className="px-4 py-3">Doctor</th><th className="px-4 py-3">Doctor ID</th><th className="px-4 py-3">Diagnosis</th><th className="px-4 py-3">Date</th><th className="px-4 py-3 text-right">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{records.map((item) => <tr key={item.medicalRecordId} className="text-slate-700"><td className="px-4 py-4 font-semibold text-slate-900">{item.patientName}</td><td className="px-4 py-4 font-medium text-blue-700">{item.patientCode}</td><td className="px-4 py-4">{item.doctorName}</td><td className="px-4 py-4">{item.doctorCode}</td><td className="px-4 py-4 font-medium text-slate-900">{item.diagnosis}</td><td className="whitespace-nowrap px-4 py-4">{formatDate(item.createdAt)}</td><td className="px-4 py-4 text-right"><button type="button" onClick={() => void viewRecord(item.medicalRecordId)} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"><Eye size={15} />View</button></td></tr>)}</tbody></table></div>; }

function DetailsModal({ record, loading, error, close }: { record: HospitalMedicalRecord | null; loading: boolean; error: string; close: () => void }) { return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="dialog" aria-modal="true" aria-labelledby="medical-record-details-title" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl"><div className="flex items-center justify-between border-b border-slate-100 px-6 py-4"><div><p className="text-xs font-semibold tracking-wide text-blue-600">MEDICAL RECORD DETAILS</p><h2 id="medical-record-details-title" className="mt-1 text-xl font-bold text-slate-900">{record?.patientName || "Medical Record"}</h2></div><button type="button" onClick={close} aria-label="Close medical record details" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button></div><div className="p-6">{loading ? <p className="text-sm text-slate-500">Loading medical record details...</p> : error ? <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p> : record && <dl className="grid gap-5 sm:grid-cols-2"><Detail label="Patient name" value={record.patientName} /><Detail label="Patient ID" value={record.patientCode} /><Detail label="Doctor name" value={record.doctorName} /><Detail label="Doctor code" value={record.doctorCode} /><Detail label="Diagnosis" value={record.diagnosis} /><Detail label="Date" value={formatDate(record.createdAt)} /><Detail label="Symptoms" value={record.symptoms || "Not recorded"} full /><Detail label="Clinical notes" value={record.notes || "Not recorded"} full /></dl>}</div></div></div>; }
function Detail({ label, value, full = false }: { label: string; value: string; full?: boolean }) { return <div className={full ? "sm:col-span-2" : ""}><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm font-medium text-slate-900">{value}</dd></div>; }
function Loading({ label }: { label: string }) { return <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">{label}</div>; }
function Error({ text }: { text: string }) { return <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-red-700">{text}</div>; }
