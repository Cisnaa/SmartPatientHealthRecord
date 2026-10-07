import { useState } from "react";
import { login } from "../services/authService";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Loader2, Sparkles, Activity, FileText, Pill } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    if (isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const response = await login({ username, password });
      const session = response.data;
      localStorage.setItem("token", session.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          userId: session.userId,
          username: session.username,
          role: session.role,
        })
      );

      if (session.role === "Patient") {
        navigate("/dashboard", { replace: true });
      } else if (session.role === "Doctor") {
        navigate("/doctor-dashboard", { replace: true });
      } else if (session.role === "Hospital") {
        navigate("/hospital-dashboard", { replace: true });
      } else if (session.role === "EmergencyDispatcher") {
        navigate("/emergency-control-room", { replace: true });
      } else {
        setError(`${session.role} dashboard is not available yet.`);
      }
    } catch {
      setError("Invalid username or password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060B14] relative overflow-hidden flex items-center justify-center p-4 sm:p-6 lg:p-8 text-slate-100">
      {/* Background Ambient Radial Glows (Concept B2 Vector Data Flow Aesthetic) */}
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
          backgroundImage: "linear-gradient(rgba(56, 189, 248, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.08) 1px, transparent 1px)",
          backgroundSize: "36px 36px"
        }}
      />

      {/* Main Split Container */}
      <div className="relative z-10 w-full max-w-[1180px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
        
        {/* ==============================================================
             LEFT WING: CLINICAL INTELLIGENCE ARCHITECTURE & ORB VISUAL
             ============================================================== */}
        <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center space-y-7 px-2 sm:px-6">
          
          {/* Architecture Badge */}
          <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-400 text-xs font-semibold tracking-wide uppercase font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            Clinical Intelligence Architecture
          </div>

          {/* Heading & Core Mission */}
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.15]">
              Transforming Medical Records Into{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-cyan-400 to-blue-500">
                Structured Intelligence
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-400 max-w-xl leading-relaxed">
              "Securely manage patient records, prescriptions, laboratory reports, and AI clinical summaries."
            </p>
          </div>

          {/* ==============================================================
               CHOICE 2: GLOWING BIOMETRIC ORB VISUAL (Aesthetic Centerpiece)
               ============================================================== */}
          <div className="relative py-8 sm:py-10 flex flex-col items-center justify-center">
            
            {/* Ambient Background Aura */}
            <div className="absolute w-72 h-72 rounded-full bg-cyan-500/10 blur-[60px] pointer-events-none" />

            {/* Orbit Container */}
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
              
              {/* Outer Dashed Orbit Ring (Slow continuous spin) */}
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-teal-400/30 animate-spin-slow" />
              
              {/* Secondary Inner Fine Orbit Ring */}
              <div className="absolute inset-4 rounded-full border border-cyan-400/20" />

              {/* Glowing Center Core */}
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-b from-[#091528] to-[#040812] border-2 border-teal-400/50 flex flex-col items-center justify-center shadow-[0_0_40px_rgba(45,212,191,0.35)] animate-pulse-subtle">
                <img
                  src="/mediregister-icon.png"
                  alt="MediRegister Emblem"
                  className="h-20 w-20 sm:h-24 sm:w-24 object-contain drop-shadow-[0_0_20px_rgba(45,212,191,0.7)] select-none pointer-events-none"
                />
              </div>

              {/* Orbiting Satellite Data Tags (Choice 2 Signature Elements) */}
              <div className="absolute -top-3.5 px-3 py-1 rounded-full bg-[#0D1527]/90 border border-cyan-400/40 text-cyan-300 text-xs font-semibold tracking-wide shadow-lg backdrop-blur-md flex items-center gap-1.5">
                <FileText size={13} className="text-cyan-400" />
                <span>Lab Panels</span>
              </div>

              <div className="absolute -bottom-3.5 px-3 py-1 rounded-full bg-[#0D1527]/90 border border-teal-400/40 text-teal-300 text-xs font-semibold tracking-wide shadow-lg backdrop-blur-md flex items-center gap-1.5">
                <Sparkles size={13} className="text-teal-400" />
                <span>AI Summaries</span>
              </div>

              <div className="absolute -left-6 px-3 py-1 rounded-full bg-[#0D1527]/90 border border-indigo-400/40 text-indigo-300 text-xs font-semibold tracking-wide shadow-lg backdrop-blur-md flex items-center gap-1.5 hidden sm:flex">
                <Pill size={13} className="text-indigo-400" />
                <span>Prescriptions</span>
              </div>

              <div className="absolute -right-6 px-3 py-1 rounded-full bg-[#0D1527]/90 border border-emerald-400/40 text-emerald-300 text-xs font-semibold tracking-wide shadow-lg backdrop-blur-md flex items-center gap-1.5 hidden sm:flex">
                <Activity size={13} className="text-emerald-400" />
                <span>Vital Trends</span>
              </div>
            </div>

            {/* Dossier Micro-caption */}
            <p className="mt-6 text-xs text-slate-400 font-mono tracking-wider uppercase text-center flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Synthesized Longitudinal Patient Dossier
            </p>
          </div>

          {/* Security & Cryptography Guarantee */}
          <div className="pt-2 flex items-center gap-2 text-xs font-mono text-slate-400">
            <ShieldCheck size={16} className="text-teal-400 shrink-0" />
            <span>Protected by Enterprise Clinical Encryption (AES-256 GCM)</span>
          </div>
        </div>

        {/* ==============================================================
             RIGHT WING: ELEVATED LOGIN FORM CARD (EXACT PREVIEW MATCH)
             ============================================================== */}
        <div className="lg:col-span-6 xl:col-span-5 flex justify-center lg:justify-end">
          <div className="w-full max-w-[440px] rounded-[26px] bg-[#0D1321]/90 border border-teal-400/35 p-7 sm:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.65),0_0_35px_rgba(45,212,191,0.15)] backdrop-blur-2xl">
            
            {/* Top Brand Header (Exact Preview Markup) */}
            <div className="flex items-center gap-3 mb-5">
              <div className="h-[46px] w-[46px] rounded-[14px] bg-[#070A11] border border-teal-400/35 flex items-center justify-center shadow-[0_0_18px_rgba(45,212,191,0.25)] shrink-0">
                <img
                  src="/mediregister-icon.png"
                  alt="Current Logo"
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

            {/* Card Titles (Exact 18px / 12px styling from preview) */}
            <div className="mb-5.5">
              <h4 className="text-[18px] font-extrabold text-white mb-1">
                Sign In to Workspace
              </h4>
              <p className="text-xs text-[#94A3B8]">
                Unified authentication for Patient &amp; Doctor portals
              </p>
            </div>

            {/* Login Form (Clean inputs without internal icons, glowing border on focus) */}
            <form onSubmit={handleLogin} className="space-y-4">
              
              {/* Username Field */}
              <div className="text-left">
                <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-1.5">
                  Username / Registered Email
                </label>
                <input
                  type="text"
                  className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:ring-0 focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] focus:bg-[#0A101E]/95 transition duration-200"
                  placeholder="Username or email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleLogin();
                    }
                  }}
                />
              </div>

              {/* Password Field with Sleek Text Toggle */}
              <div className="text-left">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold uppercase tracking-[0.04em] text-[#94A3B8] mb-0">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-[#38BDF8] hover:text-cyan-300 transition cursor-pointer font-medium bg-transparent border-none"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full bg-[#080C16]/85 border border-teal-400/25 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#2DD4BF] focus:ring-0 focus:shadow-[0_0_15px_rgba(45,212,191,0.3)] focus:bg-[#0A101E]/95 transition duration-200"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleLogin();
                    }
                  }}
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="rounded-xl bg-red-950/40 border border-red-500/40 p-3 text-xs text-red-300 flex items-start gap-2 animate-fadeIn">
                  <span className="text-red-400 mt-0.5">⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button (Exact Preview Gradient & Shadow) */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 bg-gradient-to-r from-[#0D9488] via-[#0284C7] to-[#2563EB] hover:opacity-95 hover:-translate-y-0.5 text-white rounded-xl py-3.5 px-4 font-extrabold text-sm shadow-[0_8px_25px_rgba(13,148,136,0.4)] hover:shadow-[0_12px_30px_rgba(13,148,136,0.5)] transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Authenticating Workspace...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to MediRegister</span>
                    <span>→</span>
                  </>
                )}
              </button>
            </form>

            {/* Bottom Portal Notice & Registration Link (Exact Preview Footer) */}
            <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs">
              <span className="text-[#64748B]">
                Role auto-routes after login
              </span>
              <Link
                to="/register"
                className="text-[#2DD4BF] hover:text-teal-300 font-bold transition inline-flex items-center"
              >
                Register Here →
              </Link>
            </div>

            {/* Demo Dispatcher Access Quick Fill */}
            <div className="mt-3 rounded-xl border border-rose-500/20 bg-rose-950/20 px-3 py-1.5 text-center text-[11px] text-rose-300 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-ping" />
                Demo 108 Dispatcher:
              </span>
              <button
                type="button"
                onClick={() => {
                  setUsername("dispatcher108");
                  setPassword("Dispatcher@108");
                }}
                className="font-mono font-bold text-rose-400 hover:text-rose-200 underline cursor-pointer"
              >
                dispatcher108
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
