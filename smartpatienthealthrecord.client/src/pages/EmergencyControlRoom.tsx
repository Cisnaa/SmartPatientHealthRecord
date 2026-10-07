import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldAlert,
  Phone,
  Droplet,
  MapPin,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Volume2,
  VolumeX,
  LogOut,
  RefreshCw,
  Search,
  Radio,
  FileText,
  Activity,
} from "lucide-react";
import {
  emergencyService,
  formatToLocalTime,
  formatToLocalDate,
  type EmergencyRequestDto,
} from "../services/emergencyService";
import { emergencyHub } from "../services/emergencySignalR";

export default function EmergencyControlRoom() {
  const navigate = useNavigate();

  // State
  const [requests, setRequests] = useState<EmergencyRequestDto[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [newAlertBanner, setNewAlertBanner] = useState<string | null>(null);
  const [copiedCoords, setCopiedCoords] = useState(false);

  // Live Clock
  const [currentTime, setCurrentTime] = useState(new Date());

  // Web Audio chime for incoming emergency alert
  const playAlertTone = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.35);

      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.36);
    } catch {
      // AudioContext fallback
    }
  };

  // Clock tick
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch initial requests
  const loadRequests = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      else setRefreshing(true);

      const data = await emergencyService.getDispatchRequests(undefined, false);
      setRequests(data);

      if (data.length > 0 && selectedId === null) {
        setSelectedId(data[0].id);
      }
    } catch (err) {
      console.error("Failed to load emergency dispatch requests:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadRequests(true);
  }, []);

  // Connect to SignalR
  useEffect(() => {
    let unsubscribeNew: (() => void) | undefined;
    let unsubscribeStatus: (() => void) | undefined;

    const setupSignalR = async () => {
      await emergencyHub.joinDispatchGroup();

      unsubscribeNew = emergencyHub.subscribeNewEmergency((newReq) => {
        playAlertTone();
        setNewAlertBanner(
          `🚨 NEW EMERGENCY: ${newReq.patientName} (${newReq.patientCode}) triggered CALL 108!`
        );

        setRequests((prev) => {
          const exists = prev.some((r) => r.id === newReq.id);
          if (exists) {
            return prev.map((r) => (r.id === newReq.id ? newReq : r));
          }
          return [newReq, ...prev];
        });

        setSelectedId(newReq.id);

        setTimeout(() => {
          setNewAlertBanner((curr) =>
            curr?.includes(newReq.patientCode) ? null : curr
          );
        }, 8000);
      });

      unsubscribeStatus = emergencyHub.subscribeStatusUpdate((updatedReq) => {
        setRequests((prev) =>
          prev.map((r) => (r.id === updatedReq.id ? updatedReq : r))
        );
      });
    };

    setupSignalR();

    return () => {
      if (unsubscribeNew) unsubscribeNew();
      if (unsubscribeStatus) unsubscribeStatus();
    };
  }, [soundEnabled]);

  const selectedRequest = useMemo(() => {
    return requests.find((r) => r.id === selectedId) || requests[0] || null;
  }, [requests, selectedId]);

  // Filtered requests list
  const filteredRequests = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return requests;
    return requests.filter(
      (r) =>
        r.patientName.toLowerCase().includes(q) ||
        r.patientCode.toLowerCase().includes(q) ||
        (r.bloodGroup && r.bloodGroup.toLowerCase().includes(q)) ||
        (r.emergencyContactPhone && r.emergencyContactPhone.includes(q))
    );
  }, [requests, searchQuery]);

  const handleCopyCoords = () => {
    if (!selectedRequest?.latitude || !selectedRequest?.longitude) return;
    navigator.clipboard.writeText(
      `${selectedRequest.latitude}, ${selectedRequest.longitude}`
    );
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="flex h-screen flex-col bg-[#070A11] text-slate-100 font-sans select-none overflow-hidden">
      {/* Top Banner Notice: College Demo Live Feed */}
      <div className="flex items-center justify-between border-b border-rose-500/30 bg-gradient-to-r from-rose-950/90 via-[#130E18] to-[#0D1527] px-4 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-0.5 text-[10px] font-black tracking-widest text-white uppercase shadow-sm">
            DISPATCHER MONITOR &bull; READ-ONLY LIVE FEED
          </span>
          <span className="text-rose-200/90 font-medium hidden sm:inline">
            Demonstrating how an authorized 108 dispatcher receives incoming patient data and live GPS telemetry.
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
          <span className="text-amber-400 font-semibold">COLLEGE DEMO</span>
          <span className="hidden md:inline">&bull; Simulated 108 Control Room Display</span>
        </div>
      </div>

      {/* Main Console Header */}
      <header className="flex items-center justify-between border-b border-white/[0.08] bg-[#0A0E1A]/95 px-5 py-3 shadow-lg backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-600 to-red-700 shadow-[0_0_15px_rgba(225,29,72,0.4)] border border-rose-400/30">
            <Radio size={22} className="text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2 leading-none">
              <span>MediRegister</span>
              <span className="text-rose-400 font-extrabold">108 EMERGENCY CONTROL ROOM</span>
            </h1>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-cyan-400 font-mono">
              Live Incoming Patient Feed &bull; No Controls (Read-Only Demo)
            </p>
          </div>
        </div>

        {/* Center Live Clock */}
        <div className="hidden lg:flex items-center gap-6">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3.5 py-1.5">
            <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-ping" />
            <span className="text-xs font-bold text-slate-300">
              Total Incidents:
            </span>
            <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-xs font-mono font-black text-rose-300">
              {requests.length}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-300 rounded-xl border border-white/10 bg-black/40 px-3.5 py-1.5">
            <Clock size={14} className="text-cyan-400" />
            <span>{currentTime.toLocaleTimeString()} IST</span>
          </div>
        </div>

        {/* Right Tools */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition cursor-pointer ${
              soundEnabled
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                : "border-white/10 bg-white/5 text-slate-400"
            }`}
            title={soundEnabled ? "Audio Alert On" : "Audio Alert Muted"}
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            onClick={() => loadRequests(false)}
            disabled={refreshing}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-500/40 hover:bg-cyan-500/10 transition cursor-pointer disabled:opacity-50"
            title="Refresh Feed"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin text-cyan-400" : ""} />
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20 transition cursor-pointer"
            title="Sign Out of Dispatch Console"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Real-time Banner Popup for New Incidents */}
      {newAlertBanner && (
        <div className="flex items-center justify-between bg-gradient-to-r from-red-600 via-rose-600 to-red-700 px-5 py-2.5 text-xs font-black text-white shadow-xl animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-2">
            <Radio size={16} className="animate-spin" />
            <span>{newAlertBanner}</span>
          </div>
          <button
            type="button"
            onClick={() => setNewAlertBanner(null)}
            className="rounded bg-black/30 px-2 py-0.5 text-[10px] hover:bg-black/50"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main 3-Column Console Body */}
      <div className="grid grid-cols-12 flex-1 overflow-hidden">
        {/* ============================================================== */}
        {/* LEFT COLUMN: INCOMING EMERGENCY QUEUE (3.5 Cols) */}
        {/* ============================================================== */}
        <aside className="col-span-12 md:col-span-4 lg:col-span-3 border-r border-white/[0.08] bg-[#0A0D17] flex flex-col overflow-hidden">
          {/* Search Box */}
          <div className="p-3.5 border-b border-white/[0.08] space-y-2.5">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                type="text"
                placeholder="Search patient or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#121624] py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
              <span>Incoming Queue ({filteredRequests.length})</span>
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Feed
              </span>
            </div>
          </div>

          {/* Incidents List */}
          <div className="flex-1 overflow-y-auto divide-y divide-white/[0.04]">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">
                <RefreshCw size={24} className="mx-auto animate-spin text-rose-500 mb-2" />
                <span>Connecting to live emergency dispatch feed...</span>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                <Radio size={28} className="mx-auto text-slate-600 mb-2" />
                <p className="font-semibold text-slate-400">No Incidents Received</p>
                <p className="text-[11px] text-slate-600 mt-1">
                  When a patient clicks "CALL 108", their emergency card will stream here in real time.
                </p>
              </div>
            ) : (
              filteredRequests.map((req) => {
                const isSelected = selectedId === req.id;
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => setSelectedId(req.id)}
                    className={`w-full text-left p-3.5 transition flex flex-col gap-1.5 cursor-pointer ${
                      isSelected
                        ? "bg-[#141B2E] border-l-4 border-rose-500"
                        : "hover:bg-white/[0.03] border-l-4 border-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                        <span className="text-xs font-bold text-white truncate max-w-[130px]">
                          {req.patientName}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 font-semibold">
                        {formatToLocalTime(req.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-cyan-400 font-mono font-semibold">
                        {req.patientCode}
                      </span>
                      {req.bloodGroup && (
                        <span className="rounded bg-rose-500/20 px-1.5 py-0.2 text-[10px] font-bold text-rose-300">
                          {req.bloodGroup}
                        </span>
                      )}
                    </div>

                    {req.locationAddress && (
                      <span className="text-[10px] text-slate-300 font-medium truncate block">
                        📍 {req.locationAddress}
                      </span>
                    )}

                    {req.latitude && req.longitude ? (
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                        <MapPin size={11} className="text-emerald-400 shrink-0" />
                        <span className="truncate">
                          {req.latitude.toFixed(4)}°, {req.longitude.toFixed(4)}°
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 italic">
                        <MapPin size={11} className="text-slate-600 shrink-0" />
                        <span>Location unavailable</span>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* ============================================================== */}
        {/* CENTER COLUMN: SELECTED EMERGENCY DETAILS (5 Cols) */}
        {/* ============================================================== */}
        <main className="col-span-12 md:col-span-8 lg:col-span-5 flex flex-col border-r border-white/[0.08] bg-[#080C14] overflow-y-auto p-5 md:p-6 space-y-6">
          {selectedRequest ? (
            <>
              {/* Emergency Banner Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-gradient-to-r from-rose-950/40 to-[#121622] p-4 shadow-xl">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-rose-600 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                      🚨 LIVE EMERGENCY CALL
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Incident #{selectedRequest.id}
                    </span>
                  </div>
                  <h2 className="mt-2 text-2xl font-black text-white">
                    {selectedRequest.patientName}
                  </h2>
                  <p className="text-xs font-mono text-cyan-400 mt-0.5">
                    Patient ID: {selectedRequest.patientCode}
                  </p>
                </div>

                <div className="text-right">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/50 bg-rose-500/20 px-3 py-1 text-xs font-black uppercase tracking-wider text-rose-300 animate-pulse">
                    <span className="h-2 w-2 rounded-full bg-rose-400" />
                    Incoming Call Active
                  </span>
                  <p className="text-xs text-rose-300 font-mono font-bold mt-1.5 flex items-center justify-end gap-1">
                    <Clock size={12} className="text-rose-400" />
                    <span>Time: {formatToLocalTime(selectedRequest.createdAt, true)}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Date: {formatToLocalDate(selectedRequest.createdAt)}
                  </p>
                </div>
              </div>

              {/* Patient Emergency Information (Approved Only) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-rose-400 flex items-center gap-2">
                    <ShieldAlert size={15} />
                    Approved Emergency Information
                  </h3>
                  <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                    <CheckCircle2 size={12} />
                    Patient-Approved Snapshot
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Blood Group */}
                  <div className="rounded-xl border border-white/5 bg-[#0E121E] p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Droplet size={13} className="text-rose-400" />
                      Blood Group
                    </p>
                    <p className="mt-1 text-xl font-black text-white">
                      {selectedRequest.bloodGroup || (
                        <span className="text-xs font-normal text-slate-500">
                          Not disclosed by patient
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Phone Call Trigger Timestamp */}
                  <div className="rounded-xl border border-white/5 bg-[#0E121E] p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Phone size={13} className="text-emerald-400" />
                      108 Voice Line
                    </p>
                    <p className="mt-1 text-xs font-mono text-emerald-300">
                      {selectedRequest.phoneCallInitiatedAt
                        ? `Initiated: ${formatToLocalTime(
                            selectedRequest.phoneCallInitiatedAt,
                            true
                          )}`
                        : "Calling 108 Active"}
                    </p>
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="rounded-xl border border-white/5 bg-[#0E121E] p-3.5 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Phone size={13} className="text-cyan-400" />
                    Patient Emergency Contact
                  </p>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-white">
                        {selectedRequest.emergencyContactName || "Emergency Contact"}
                      </p>
                      <p className="text-xs font-mono text-slate-300 mt-0.5">
                        {selectedRequest.emergencyContactPhone || (
                          <span className="text-slate-500 italic">None provided</span>
                        )}
                      </p>
                    </div>

                    {selectedRequest.emergencyContactPhone && (
                      <a
                        href={`tel:${selectedRequest.emergencyContactPhone}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 px-3 py-1.5 text-xs font-bold text-cyan-300 transition"
                      >
                        <Phone size={12} />
                        Call Contact
                      </a>
                    )}
                  </div>
                </div>

                {/* Critical Medical Notes */}
                <div className="rounded-xl border border-white/5 bg-[#0E121E] p-3.5 space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <FileText size={13} className="text-amber-400" />
                    Critical Medical Conditions &amp; Allergies
                  </p>
                  {selectedRequest.emergencyInformation ? (
                    <div className="rounded-lg bg-black/40 border border-amber-500/20 p-3 text-xs text-amber-200/90 leading-relaxed font-mono">
                      {selectedRequest.emergencyInformation}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">
                      No additional medical conditions or allergy alerts provided by patient.
                    </p>
                  )}
                </div>

                {/* Privacy Guarantee Note */}
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-3 text-[11px] text-emerald-300/90 leading-relaxed">
                  <strong>Protected Privacy Architecture:</strong> Dispatcher screen displays only the pre-approved emergency information snapshot. Complete health records, consultation documents, OCR text, and lab archives remain securely private.
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500">
              <Radio size={48} className="text-slate-700 mb-3" />
              <p className="text-sm font-bold text-slate-400">Waiting for Emergency Call</p>
              <p className="text-xs text-slate-600 max-w-xs mt-1">
                When a patient initiates CALL 108, their emergency telemetry and location appear here automatically.
              </p>
            </div>
          )}
        </main>

        {/* ============================================================== */}
        {/* RIGHT COLUMN: MAP & LIVE COORDINATES DISPLAY (4 Cols) */}
        {/* ============================================================== */}
        <aside className="col-span-12 lg:col-span-4 flex flex-col bg-[#070A12] overflow-y-auto p-5 md:p-6 space-y-6">
          {selectedRequest ? (
            <>
              {/* Location & Map Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                    <MapPin size={15} />
                    Live Patient GPS Location
                  </h3>
                  {selectedRequest.latitude && selectedRequest.longitude ? (
                    <span className="rounded bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      GPS Telemetry Locked ✓
                    </span>
                  ) : (
                    <span className="rounded bg-slate-800 border border-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                      GPS Unavailable
                    </span>
                  )}
                </div>

                {selectedRequest.latitude && selectedRequest.longitude ? (
                  <div className="space-y-3">
                    {/* Live OpenStreetMap Embed */}
                    <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-[#0F1420]">
                      <iframe
                        title="Emergency GPS Map"
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        scrolling="no"
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${
                          selectedRequest.longitude - 0.008
                        }%2C${selectedRequest.latitude - 0.008}%2C${
                          selectedRequest.longitude + 0.008
                        }%2C${selectedRequest.latitude + 0.008}&layer=mapnik&marker=${
                          selectedRequest.latitude
                        }%2C${selectedRequest.longitude}`}
                      />
                    </div>

                    {/* Coordinates details */}
                    <div className="rounded-xl border border-white/10 bg-[#0E121E] p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-slate-400">
                          Captured Coordinates
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyCoords}
                          className="inline-flex items-center gap-1 rounded bg-white/5 hover:bg-white/10 px-2 py-0.5 text-[10px] font-mono text-cyan-300 transition"
                        >
                          {copiedCoords ? <Check size={11} /> : <Copy size={11} />}
                          <span>{copiedCoords ? "Copied" : "Copy"}</span>
                        </button>
                      </div>

                      {selectedRequest.locationAddress && (
                        <div className="flex items-center gap-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 px-3 py-1.5 text-xs text-emerald-300">
                          <MapPin size={13} className="text-emerald-400 shrink-0" />
                          <span className="font-semibold">{selectedRequest.locationAddress}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                        <div className="rounded-lg bg-black/40 p-2 border border-white/5">
                          <span className="text-[10px] text-slate-500 block">LAT</span>
                          <span className="font-bold text-emerald-400">
                            {selectedRequest.latitude.toFixed(6)}°
                          </span>
                        </div>
                        <div className="rounded-lg bg-black/40 p-2 border border-white/5">
                          <span className="text-[10px] text-slate-500 block">LON</span>
                          <span className="font-bold text-emerald-400">
                            {selectedRequest.longitude.toFixed(6)}°
                          </span>
                        </div>
                      </div>

                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${selectedRequest.latitude},${selectedRequest.longitude}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-950/20 hover:bg-cyan-950/40 p-2 text-xs font-semibold text-cyan-300 transition"
                      >
                        <ExternalLink size={13} />
                        <span>Open in External Map</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/10 bg-[#0E121E] p-6 text-center text-xs text-slate-400">
                    <MapPin size={24} className="mx-auto text-slate-600 mb-2" />
                    <p className="font-semibold text-slate-300">Location Unavailable</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Patient device location was denied or timed out.
                    </p>
                  </div>
                )}
              </div>

              {/* Telemetry Status Card */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#0E121E] p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-300">
                  <Activity size={14} className="text-cyan-400" />
                  <span>Real-Time Dispatch Telemetry</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Incident Channel</span>
                    <span className="font-mono text-cyan-300">SignalR /hubs/emergency</span>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-white/5">
                    <span className="text-slate-400">Data Transmission</span>
                    <span className="font-mono text-emerald-400">Encrypted Snapshot</span>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <span className="text-slate-400">Control Room Status</span>
                    <span className="font-mono text-emerald-400">Active Live Feed</span>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
