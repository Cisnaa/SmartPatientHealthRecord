import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import {
  AlertTriangle,
  Clock,
  Phone,
  Droplet,
  MapPin,
  ShieldAlert,
  ExternalLink,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { emergencyService, type EmergencyAccessView as EmergencyData } from "../services/emergencyService";

export default function EmergencyAccessView() {
  const { token } = useParams<{ token: string }>();

  const [data, setData] = useState<EmergencyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<"not_found" | "expired" | "revoked" | "generic" | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);

  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!token) {
      setErrorStatus("not_found");
      setErrorMessage("No emergency access token was provided.");
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
        setErrorStatus(null);
        setErrorMessage("");

        const result = await emergencyService.viewEmergencyAccess(token);
        setData(result);
        setSecondsRemaining(result.remainingSeconds);
      } catch (err: any) {
        if (err.response) {
          const status = err.response.status;
          const resData = err.response.data;

          if (resData?.isRevoked) {
            setErrorStatus("revoked");
            setErrorMessage(resData.message || "This emergency access session has been revoked by the patient.");
          } else if (resData?.isExpired || status === 410) {
            setErrorStatus("expired");
            setErrorMessage(resData.message || "This temporary emergency access link has expired. Access was limited to 15 minutes.");
          } else if (status === 404) {
            setErrorStatus("not_found");
            setErrorMessage(resData?.message || "Emergency access link is invalid or not found.");
          } else {
            setErrorStatus("generic");
            setErrorMessage(resData?.message || "Unable to retrieve emergency access information.");
          }
        } else {
          setErrorStatus("generic");
          setErrorMessage("Network error connecting to health record services.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token]);

  // Live countdown timer
  useEffect(() => {
    if (secondsRemaining <= 0) return;

    timerRef.current = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setErrorStatus("expired");
          setErrorMessage("This temporary emergency access link has expired. Access was limited to 15 minutes.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [secondsRemaining]);

  const formatCountdown = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-[#070A11] text-slate-100 flex flex-col items-center p-4 sm:p-6 md:p-10 font-sans selection:bg-rose-500/30 selection:text-white">
      {/* Emergency Header Bar */}
      <header className="w-full max-w-3xl flex items-center justify-between border-b border-rose-500/20 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 shadow-lg shadow-rose-500/10">
            <ShieldAlert size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black tracking-widest text-rose-400 uppercase font-mono">
                EMERGENCY MEDICAL INFORMATION
              </span>
            </div>
            <h1 className="text-lg font-black tracking-tight text-white">
              Medi<span className="text-cyan-400">Register</span> Health Assistance
            </h1>
          </div>
        </div>

        {/* Live Expiration Countdown Badge */}
        {!loading && !errorStatus && (
          <div className="flex items-center gap-2 rounded-xl bg-rose-950/40 border border-rose-500/30 px-3.5 py-2 shadow-sm">
            <Clock size={16} className="text-rose-400 animate-pulse" />
            <div className="text-right">
              <p className="text-[10px] uppercase font-bold text-rose-300/80 leading-none">
                Expires in
              </p>
              <p className="text-sm font-black font-mono text-rose-400 leading-tight">
                {formatCountdown(secondsRemaining)}
              </p>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-3xl">
        {/* Loading State */}
        {loading && (
          <div className="rounded-2xl border border-white/10 bg-[#0E121B] p-10 text-center shadow-xl">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-rose-500 border-t-transparent" />
            <p className="mt-4 text-sm font-medium text-slate-300">
              Retrieving authorized emergency information...
            </p>
          </div>
        )}

        {/* Error / Expired / Revoked State */}
        {!loading && errorStatus && (
          <div className="rounded-2xl border border-rose-500/30 bg-[#121622] p-8 text-center shadow-2xl space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
              {errorStatus === "expired" ? (
                <Clock size={32} />
              ) : errorStatus === "revoked" ? (
                <XCircle size={32} />
              ) : (
                <AlertTriangle size={32} />
              )}
            </div>

            <h2 className="text-xl font-bold text-white">
              {errorStatus === "expired"
                ? "Emergency Access Expired"
                : errorStatus === "revoked"
                ? "Emergency Access Revoked"
                : "Invalid Emergency Link"}
            </h2>

            <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              {errorMessage}
            </p>

            <div className="rounded-xl border border-white/10 bg-[#090C13] p-4 text-xs text-slate-400 text-left max-w-md mx-auto">
              <p className="font-semibold text-slate-300 mb-1">Privacy Notice:</p>
              Temporary emergency access is strictly limited to 15 minutes from creation. If this is an ongoing life-threatening emergency, call emergency services directly:
              <div className="mt-3 text-center">
                <a
                  href="tel:108"
                  className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-500 transition shadow-lg shadow-rose-600/30"
                >
                  <Phone size={15} /> CALL 108
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Valid Emergency Profile Display */}
        {!loading && !errorStatus && data && (
          <div className="space-y-6">
            {/* Primary Alert Banner */}
            <div className="rounded-2xl border border-rose-500/30 bg-gradient-to-r from-rose-950/30 via-[#141A28] to-rose-950/20 p-5 shadow-lg flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck size={24} className="text-emerald-400 shrink-0" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
                    Active Emergency Session
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Authorized for medical responders. Access automatically expires in{" "}
                    <span className="font-bold text-rose-400 font-mono">
                      {formatCountdown(secondsRemaining)}
                    </span>
                    .
                  </p>
                </div>
              </div>
            </div>

            {/* Patient Identity & Blood Group */}
            <section className="rounded-2xl border border-white/[0.08] bg-[#0E121B] p-6 shadow-xl space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Patient Name
                  </p>
                  <h2 className="text-2xl font-black text-white mt-0.5">
                    {data.patientName}
                  </h2>
                </div>

                <div className="flex items-center gap-4">
                  <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-4 py-2 text-right">
                    <p className="text-[10px] uppercase font-bold text-cyan-400">
                      Patient ID
                    </p>
                    <p className="text-sm font-bold font-mono text-cyan-200">
                      {data.patientCode}
                    </p>
                  </div>

                  {data.bloodGroup && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 px-4 py-2 text-center">
                      <p className="text-[10px] uppercase font-bold text-rose-400 flex items-center justify-center gap-1">
                        <Droplet size={11} /> Blood Group
                      </p>
                      <p className="text-lg font-black text-rose-300 leading-tight">
                        {data.bloodGroup}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Emergency Contact */}
              {data.emergencyContactPhone || data.emergencyContactName ? (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Phone size={13} /> Designated Emergency Contact
                  </p>
                  <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      {data.emergencyContactName && (
                        <p className="text-sm font-semibold text-white">
                          {data.emergencyContactName}
                        </p>
                      )}
                      {data.emergencyContactPhone && (
                        <p className="text-xs text-slate-300 font-mono mt-0.5">
                          {data.emergencyContactPhone}
                        </p>
                      )}
                    </div>
                    {data.emergencyContactPhone && (
                      <a
                        href={`tel:${data.emergencyContactPhone}`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition shadow-md"
                      >
                        <Phone size={13} /> Call Contact
                      </a>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-xs text-slate-400">
                  No emergency contact was designated for sharing by the patient.
                </div>
              )}

              {/* Emergency Medical Notes / Critical Information */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5 mb-2">
                  <AlertTriangle size={13} /> Emergency Medical Notes &amp; Allergies
                </p>
                {data.emergencyInformation ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-950/10 p-4">
                    <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {data.emergencyInformation}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-xs text-slate-400">
                    No additional emergency notes were marked for sharing.
                  </div>
                )}
              </div>

              {/* Patient Location When Session Created */}
              {data.latitude && data.longitude && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5 mb-2">
                    <MapPin size={13} /> Current Location (When Shared)
                  </p>
                  <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      {data.address && (
                        <p className="text-xs font-medium text-slate-200">
                          {data.address}
                        </p>
                      )}
                      <p className="text-xs font-mono text-cyan-300 mt-0.5">
                        Coordinates: {data.latitude.toFixed(6)}, {data.longitude.toFixed(6)}
                      </p>
                    </div>
                    <a
                      href={`https://www.google.com/maps?q=${data.latitude},${data.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white hover:bg-cyan-500 transition shadow-md"
                    >
                      <ExternalLink size={13} /> View on Map
                    </a>
                  </div>
                </div>
              )}
            </section>

            {/* Privacy & Medical Record Protection Notice */}
            <footer className="rounded-xl border border-white/5 bg-[#090C13] p-4 text-xs text-slate-400 space-y-1.5">
              <p className="font-semibold text-slate-300 flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-400" />
                MediRegister Secure Privacy Protection
              </p>
              <p className="leading-relaxed">
                Emergency access is limited access. The patient&apos;s complete medical history, full medical records, clinical notes, laboratory result archives, AI health summaries, prescriptions, and confidential medical documents remain strictly protected and cannot be viewed through emergency links.
              </p>
            </footer>
          </div>
        )}
      </main>
    </div>
  );
}
