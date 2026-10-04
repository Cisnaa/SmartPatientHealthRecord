import { ShieldCheck, Sparkles, User, Stethoscope, Building2, QrCode } from "lucide-react";

interface Props {
  previewData: {
    name: string;
    role: string;
  };
}

export default function LivePreview({ previewData }: Props) {
  const isDoctor = previewData.role === "Doctor";
  const isHospital = previewData.role === "Hospital";

  const roleAccent = isDoctor
    ? {
        border: "border-emerald-400/40",
        glow: "shadow-[0_0_35px_rgba(16,185,129,0.2)]",
        badge: "bg-emerald-500/15 border-emerald-400/40 text-emerald-300",
        gradient: "from-emerald-400 via-teal-300 to-cyan-400",
        icon: <Stethoscope size={24} className="text-emerald-400" />,
        type: "Verified Physician Dossier",
      }
    : isHospital
    ? {
        border: "border-cyan-400/40",
        glow: "shadow-[0_0_35px_rgba(6,182,212,0.2)]",
        badge: "bg-cyan-500/15 border-cyan-400/40 text-cyan-300",
        gradient: "from-cyan-400 via-sky-300 to-blue-400",
        icon: <Building2 size={24} className="text-cyan-400" />,
        type: "Accredited Health Center",
      }
    : {
        border: "border-teal-400/40",
        glow: "shadow-[0_0_35px_rgba(45,212,191,0.2)]",
        badge: "bg-teal-500/15 border-teal-400/40 text-teal-300",
        gradient: "from-teal-300 via-cyan-400 to-blue-500",
        icon: <User size={24} className="text-teal-400" />,
        type: "Universal Patient Passport",
      };

  return (
    <div className="w-full max-w-[440px] flex flex-col items-center">
      {/* Live Sync Badge */}
      <div className="mb-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-md text-xs font-mono text-slate-300">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400" />
        </span>
        <span>Real-time Credential Synthesizer</span>
      </div>

      {/* Main Holographic ID Card */}
      <div
        className={`w-full rounded-[26px] bg-[#0D1321]/95 border ${roleAccent.border} p-7 sm:p-8 ${roleAccent.glow} backdrop-blur-2xl relative overflow-hidden transition-all duration-300`}
      >
        {/* Subtle Diagonal Shimmer */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gradient-to-br from-teal-400/10 to-cyan-500/0 blur-2xl" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-gradient-to-tr from-blue-500/10 to-transparent blur-2xl" />

        {/* Card Header with Brand Logo */}
        <div className="flex items-center justify-between pb-6 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#070A11] border border-white/[0.1] flex items-center justify-center shadow-inner">
              <img
                src="/mediregister-icon.png"
                alt="MediRegister Emblem"
                className="h-7 w-7 object-contain drop-shadow-[0_0_8px_rgba(45,212,191,0.5)]"
              />
            </div>
            <div>
              <div className="text-[17px] font-black tracking-tight text-white leading-tight">
                <span>Medi</span>
                <span className="text-[#2DD4BF]">Register</span>
              </div>
              <p className="text-[9px] font-extrabold text-[#38BDF8] tracking-[0.16em] uppercase font-mono">
                Digital Health Identity
              </p>
            </div>
          </div>

          <div className="h-10 w-10 rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center text-slate-300">
            {roleAccent.icon}
          </div>
        </div>

        {/* Dynamic Card Body */}
        <div className="py-6 space-y-5">
          {/* Legal Identity Name */}
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
              Registered Legal Identity
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white tracking-tight break-words">
              {previewData.name?.trim() ? (
                previewData.name
              ) : (
                <span className="text-slate-600 font-normal italic">
                  {isHospital ? "Hospital Facility Name" : isDoctor ? "Dr. Physician Name" : "Patient Full Name"}
                </span>
              )}
            </h2>
          </div>

          {/* Role Pill & Classification */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Portal Classification
              </p>
              <div className="mt-1">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${roleAccent.badge}`}
                >
                  <Sparkles size={12} />
                  <span>{previewData.role}</span>
                </span>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Credential Spec
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-200">
                {roleAccent.type}
              </p>
            </div>
          </div>

          {/* Health ID Barcode / Synthetic Mock */}
          <div className="pt-2">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              <span>Universal Health Token (UUID)</span>
              <span className="text-teal-400">ENCRYPTED</span>
            </div>
            <div className="p-3 rounded-xl bg-[#080C16] border border-white/[0.08] flex items-center justify-between font-mono text-xs">
              <span className="text-teal-300 font-bold tracking-wider">
                {previewData.role.toUpperCase().slice(0, 3)}-••••••••••••
              </span>
              <QrCode size={18} className="text-slate-500" />
            </div>
          </div>
        </div>

        {/* Card Footer Security Guarantee */}
        <div className="pt-5 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-teal-400" />
            <span>AES-256 GCM Vault</span>
          </div>
          <span className="font-mono text-[10px] text-slate-500">
            HL7-FHIR COMPLIANT
          </span>
        </div>
      </div>

      {/* Under-card Micro Info */}
      <p className="mt-4 text-center text-xs text-slate-500 max-w-xs leading-relaxed font-mono">
        Your verified digital credential will be provisioned instantly upon submission.
      </p>
    </div>
  );
}