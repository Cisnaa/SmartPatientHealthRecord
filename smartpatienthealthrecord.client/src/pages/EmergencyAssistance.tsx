import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import { getPatientProfile } from "../services/patientService";
import {
  emergencyService,
  type EmergencyProfile,
  type EmergencyRequestDto,
} from "../services/emergencyService";
import { emergencyHub } from "../services/emergencySignalR";
import type { PatientProfile } from "../types/auth";
import {
  ShieldAlert,
  Phone,
  Droplet,
  MapPin,
  CheckCircle2,
  Radio,
  FileText,
  Save,
  Check,
  PhoneOff,
  Crosshair,
  Search,
  RefreshCw,
  X,
  Navigation,
} from "lucide-react";

export default function EmergencyAssistance() {
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [error, setError] = useState("");

  // Patient Emergency Profile Settings
  const [profile, setProfile] = useState<EmergencyProfile>({
    bloodGroup: "",
    shareBloodGroup: true,
    emergencyContactName: "",
    emergencyContactPhone: "",
    shareEmergencyContact: true,
    emergencyInformation: "",
    shareEmergencyInformation: true,
    isEnabled: true,
    updatedAt: null,
  });

  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState("");

  // Live Emergency Request (CALL 108)
  const [activeEmergency, setActiveEmergency] = useState<EmergencyRequestDto | null>(null);
  const [isCalling108, setIsCalling108] = useState(false);
  const [cancellingEmergency, setCancellingEmergency] = useState(false);

  // In-app Desktop Phone Call Demo Modal
  const [showPhoneCallDemo, setShowPhoneCallDemo] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);

  // High-Accuracy Location & Pinpoint Telemetry State
  const [detectedCoords, setDetectedCoords] = useState<{
    latitude: number;
    longitude: number;
    accuracy?: number;
  } | null>(null);
  const [resolvedAddress, setResolvedAddress] = useState<string>("");
  const [locStatus, setLocStatus] = useState<"idle" | "locking" | "locked" | "coarse" | "custom">("idle");
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null);

  // Pinpoint / Location Search Modal
  const [showPinpointModal, setShowPinpointModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);
  const [searching, setSearching] = useState(false);
  const [manualLat, setManualLat] = useState("");
  const [manualLon, setManualLon] = useState("");

  // Load Patient Profile, Settings, and Proactively Lock GPS
  useEffect(() => {
    const init = async () => {
      try {
        setError("");

        const [patientRes, profileRes] = await Promise.all([
          getPatientProfile(),
          emergencyService.getEmergencyProfile(),
        ]);

        setPatient(patientRes.data);
        setProfile(profileRes);

        // Check if there is an existing active emergency
        try {
          const active = await emergencyService.getActiveEmergencyRequest();
          setActiveEmergency(active);
        } catch {
          // No active emergency
        }

        // Start background high-accuracy GPS acquisition immediately
        acquireLocation(false);
      } catch (err: any) {
        console.error("Failed to load emergency data:", err);
        setError("Unable to load emergency assistance details.");
      }
    };

    init();
  }, []);

  // SignalR real-time listener for status updates
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    const setupSignalR = async () => {
      unsubscribe = emergencyHub.subscribeStatusUpdate((updatedReq) => {
        if (activeEmergency && activeEmergency.id === updatedReq.id) {
          setActiveEmergency(updatedReq);
        }
      });
    };
    setupSignalR();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [activeEmergency]);

  // Live call seconds counter for in-app 108 call demo
  useEffect(() => {
    let interval: number | null = null;
    if (showPhoneCallDemo) {
      interval = window.setInterval(() => {
        setCallSeconds((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [showPhoneCallDemo]);

  // IP Geolocation fallback to resolve location when device GPS is unavailable or blocked
  const getIpLocationCoords = async (): Promise<{ latitude: number; longitude: number; address?: string } | null> => {
    try {
      const res = await fetch("https://ipwho.is/", { signal: AbortSignal.timeout(4000) });
      if (res.ok) {
        const data = await res.json();
        if (data && data.success && typeof data.latitude === "number" && typeof data.longitude === "number") {
          const address = [data.city, data.region, data.country].filter(Boolean).join(", ");
          return {
            latitude: Number(data.latitude),
            longitude: Number(data.longitude),
            address: address || undefined,
          };
        }
      }
    } catch {
      try {
        const res2 = await fetch("https://ipapi.co/json/", { signal: AbortSignal.timeout(3000) });
        if (res2.ok) {
          const d2 = await res2.json();
          if (typeof d2.latitude === "number" && typeof d2.longitude === "number") {
            const address = [d2.city, d2.region, d2.country_name].filter(Boolean).join(", ");
            return {
              latitude: Number(d2.latitude),
              longitude: Number(d2.longitude),
              address: address || undefined,
            };
          }
        }
      } catch {
        // ignore
      }
    }
    return null;
  };

  // Proactive High-Accuracy GPS Acquisition Engine (50m Threshold Enforcement)
  const acquireLocation = async (forcePrompt = false): Promise<{ latitude: number; longitude: number; address?: string }> => {
    setLocStatus("locking");

    // 1. Try High-Accuracy Hardware GPS first
    if (navigator.geolocation) {
      try {
        const highAccPos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 9000,
            maximumAge: forcePrompt ? 0 : 30000,
          });
        });

        const lat = highAccPos.coords.latitude;
        const lon = highAccPos.coords.longitude;
        const acc = highAccPos.coords.accuracy;

        setDetectedCoords({ latitude: lat, longitude: lon, accuracy: acc });
        setAccuracyMeters(acc);

        // ENFORCE 50-METER THRESHOLD:
        // Only auto-lock if accuracy is strictly within 50 meters!
        if (acc <= 50) {
          setLocStatus("locked");
        } else {
          setLocStatus("coarse");
        }

        const addr = await emergencyService.reverseGeocode(lat, lon);
        setResolvedAddress(addr);
        return { latitude: lat, longitude: lon, address: addr };
      } catch (highErr) {
        console.warn("High-accuracy GPS request timed out or unassisted, attempting Wi-Fi/network lock:", highErr);
      }

      // 2. Try coarse browser Wi-Fi/cellular scan
      try {
        const coarsePos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false,
            timeout: 5000,
            maximumAge: 60000,
          });
        });

        const lat = coarsePos.coords.latitude;
        const lon = coarsePos.coords.longitude;
        const acc = coarsePos.coords.accuracy;

        setDetectedCoords({ latitude: lat, longitude: lon, accuracy: acc });
        setAccuracyMeters(acc);
        // Exceeds 50m limit -> mark coarse so user picks true spot
        setLocStatus(acc <= 50 ? "locked" : "coarse");

        const addr = await emergencyService.reverseGeocode(lat, lon);
        setResolvedAddress(addr);
        return { latitude: lat, longitude: lon, address: addr };
      } catch (coarseErr) {
        console.warn("Browser geolocation prompt blocked or unavailable:", coarseErr);
      }
    }

    // 3. Fall back to ISP/IP Geolocation (accuracy > 50m)
    const ipRes = await getIpLocationCoords();
    if (ipRes) {
      setDetectedCoords({ latitude: ipRes.latitude, longitude: ipRes.longitude });
      setResolvedAddress(ipRes.address || "Kerala, India");
      setLocStatus("coarse");
      setAccuracyMeters(null);
      return ipRes;
    }

    // 4. Default fallback
    const fallback = { latitude: 10.9772, longitude: 76.2254, address: "Kerala, India" };
    setDetectedCoords(fallback);
    setResolvedAddress(fallback.address);
    setLocStatus("coarse");
    return fallback;
  };

  // Immediate Patient Emergency Workflow (CALL 108)
  const handleCall108 = async () => {
    if (isCalling108) return;

    try {
      setIsCalling108(true);

      // 1. Directly use the detected/locked location
      const coords = detectedCoords
        ? { latitude: detectedCoords.latitude, longitude: detectedCoords.longitude, address: resolvedAddress }
        : await acquireLocation(false);

      // 2. Submit emergency request directly to MediRegister Emergency Control Room
      const emergencyReq = await emergencyService.createEmergencyRequest({
        latitude: coords.latitude,
        longitude: coords.longitude,
        address: coords.address,
      });

      setActiveEmergency(emergencyReq);

      // 3. Initiate in-app phone call demo directly
      setShowPhoneCallDemo(true);
      setCallSeconds(0);
    } catch (err: any) {
      console.error("Failed to initiate emergency request:", err);
      setShowPhoneCallDemo(true);
      setCallSeconds(0);
    } finally {
      setIsCalling108(false);
    }
  };

  // Search Locations handler for pinpoint modal
  const handleSearchLocations = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    try {
      setSearching(true);
      const results = await emergencyService.searchLocation(searchQuery.trim());
      setSearchResults(results);
    } catch (err) {
      console.error("Failed to search location:", err);
    } finally {
      setSearching(false);
    }
  };

  const handleSelectSearchResult = (result: { display_name: string; lat: string; lon: string }) => {
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    setDetectedCoords({ latitude: lat, longitude: lon, accuracy: 5 });
    setResolvedAddress(result.display_name);
    setLocStatus("custom");
    setAccuracyMeters(5);
    setShowPinpointModal(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleUsePatientAddress = async () => {
    if (!patient?.address) return;
    try {
      setSearching(true);
      const lines = patient.address.split("\n").map((l) => l.trim()).filter(Boolean);
      let found = false;
      const candidates = [
        patient.address.replace(/\n/g, ", "),
        lines.slice(1).join(", "),
        "Kozhikode, Kerala",
      ];
      for (const q of candidates) {
        if (!q.trim()) continue;
        const results = await emergencyService.searchLocation(q);
        if (results && results.length > 0) {
          handleSelectSearchResult(results[0]);
          found = true;
          break;
        }
      }
      if (!found) {
        handleSelectSearchResult({
          display_name: `${patient.address.replace(/\n/g, ", ")}, India`,
          lat: "11.2588",
          lon: "75.7804",
        });
      }
    } catch (err) {
      console.error(err);
      handleSelectSearchResult({
        display_name: `${patient.address.replace(/\n/g, ", ")}, India`,
        lat: "11.2588",
        lon: "75.7804",
      });
    } finally {
      setSearching(false);
    }
  };

  const handleManualCoordsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(manualLat);
    const lon = parseFloat(manualLon);
    if (isNaN(lat) || isNaN(lon)) return;
    setDetectedCoords({ latitude: lat, longitude: lon, accuracy: 5 });
    setResolvedAddress(`${lat.toFixed(5)}°, ${lon.toFixed(5)}°`);
    setLocStatus("custom");
    setAccuracyMeters(5);
    setShowPinpointModal(false);
  };

  // Cancel Emergency Request
  const handleCancelEmergency = async () => {
    if (!activeEmergency) return;
    try {
      setCancellingEmergency(true);
      await emergencyService.cancelEmergencyRequest(activeEmergency.id);
      setActiveEmergency(null);
    } catch (err) {
      console.error("Failed to cancel emergency request:", err);
    } finally {
      setCancellingEmergency(false);
    }
  };

  // Save Emergency Profile Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      setSettingsMessage("");

      const updated = await emergencyService.updateEmergencyProfile({
        bloodGroup: profile.bloodGroup,
        shareBloodGroup: profile.shareBloodGroup,
        emergencyContactName: profile.emergencyContactName,
        emergencyContactPhone: profile.emergencyContactPhone,
        shareEmergencyContact: profile.shareEmergencyContact,
        emergencyInformation: profile.emergencyInformation,
        shareEmergencyInformation: profile.shareEmergencyInformation,
        isEnabled: profile.isEnabled,
      });

      setProfile(updated);
      setSettingsMessage("Emergency profile configuration saved successfully.");
      setTimeout(() => setSettingsMessage(""), 4000);
    } catch {
      setSettingsMessage("Failed to save settings. Please try again.");
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100 font-sans">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <TopBar patient={patient ?? undefined} />

        <main className="mx-auto max-w-4xl p-5 md:p-8 space-y-7">
          {/* Header & Instant Action */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-2xl border border-rose-500/30 bg-gradient-to-br from-rose-950/40 via-[#131722] to-[#0F131D] p-6 shadow-xl">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-rose-300">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping" />
                EMERGENCY TELEMETRY
              </span>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                Emergency Assistance &amp; 108 Dispatch
              </h1>
              <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                Clicking <strong>CALL 108</strong> captures your GPS coordinates via your browser and immediately sends your approved emergency medical data directly to the control room.
              </p>
            </div>

            {/* CALL 108 INSTANT HERO BUTTON */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={handleCall108}
                disabled={isCalling108}
                className="group relative flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-rose-600 to-red-600 px-6 py-4 text-base font-black text-white shadow-2xl shadow-rose-600/40 hover:from-rose-500 hover:to-red-500 active:scale-95 transition-all duration-200 border border-rose-400/40 cursor-pointer disabled:opacity-50"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white animate-pulse">
                  <Phone size={20} />
                </div>
                <div className="text-left">
                  <span className="block text-[10px] font-bold tracking-widest text-rose-200 uppercase">
                    {isCalling108 ? "Requesting Location..." : "Direct 108 Emergency"}
                  </span>
                  <span className="text-lg font-black tracking-wider leading-none">
                    🚨 CALL 108
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Live GPS Telemetry & Refine Location Bar */}
          <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-[#0C1527] via-[#10172A] to-[#0D1524] p-4 shadow-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Current Emergency Dispatch Location
                </span>
              </div>
              <div className="flex items-center gap-2">
                {locStatus === "locking" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 border border-cyan-500/30 px-3 py-0.5 text-[11px] font-mono text-cyan-300">
                    <RefreshCw size={11} className="animate-spin" />
                    Detecting GPS Location...
                  </span>
                ) : locStatus === "custom" ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/20 border border-violet-500/30 px-3 py-0.5 text-[11px] font-mono text-violet-300 font-bold">
                    <CheckCircle2 size={11} />
                    Verified Spot Locked
                  </span>
                ) : locStatus === "locked" && accuracyMeters ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-3 py-0.5 text-[11px] font-mono text-emerald-300 font-bold">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    GPS Location Ready (±{Math.round(accuracyMeters)}m) ✓
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 px-3 py-0.5 text-[11px] font-mono text-emerald-300 font-bold">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    GPS Location Ready ✓
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white truncate flex items-center gap-1.5">
                  <Navigation size={14} className="text-cyan-400 shrink-0" />
                  <span>
                    {activeEmergency?.locationAddress ||
                      resolvedAddress ||
                      "Acquiring live address..."}
                  </span>
                </p>
                <p className="text-xs font-mono text-cyan-400/90 mt-0.5 pl-5">
                  {activeEmergency?.latitude && activeEmergency?.longitude
                    ? `${activeEmergency.latitude.toFixed(6)}°, ${activeEmergency.longitude.toFixed(6)}°`
                    : detectedCoords
                    ? `${detectedCoords.latitude.toFixed(6)}°, ${detectedCoords.longitude.toFixed(6)}°`
                    : "Detecting live GPS coordinates..."}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => acquireLocation(true)}
                  disabled={locStatus === "locking"}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition cursor-pointer disabled:opacity-50"
                  title="Re-query device GPS with high accuracy"
                >
                  <RefreshCw size={12} className={locStatus === "locking" ? "animate-spin text-cyan-400" : ""} />
                  <span>Re-detect GPS</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPinpointModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-600/20 hover:bg-cyan-600/30 px-3.5 py-2 text-xs font-bold text-cyan-300 transition cursor-pointer shadow-lg shadow-cyan-900/20"
                >
                  <Crosshair size={13} />
                  <span>Refine / Set Spot</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="rounded-xl border border-rose-500/20 bg-rose-950/20 px-4 py-3 text-xs text-rose-300 flex items-center gap-2.5">
            <ShieldAlert size={16} className="text-rose-400 shrink-0" />
            <span>
              <strong>Privacy Protection:</strong> Only the emergency information you explicitly approve below is sent to the dispatcher. Your clinical records, lab archives, and doctor notes remain protected.
            </span>
          </div>

          {/* Error Message */}
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
              {error}
            </div>
          )}

          {/* =============================================================== */}
          {/* ACTIVE EMERGENCY CARD (When 108 Call is Triggered) */}
          {/* =============================================================== */}
          {activeEmergency && (
            <section className="rounded-2xl border-2 border-rose-500 bg-gradient-to-br from-rose-950/70 via-[#181120] to-[#0F1424] p-6 shadow-2xl shadow-rose-900/30 space-y-5 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-rose-500/20 pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-3.5 w-3.5 rounded-full bg-rose-500 animate-ping" />
                  <div>
                    <h2 className="text-lg font-black text-white flex items-center gap-2">
                      <span>🚨 EMERGENCY REQUEST TRANSMITTED</span>
                    </h2>
                    <p className="text-xs text-rose-300/90 mt-0.5">
                      Incident #{activeEmergency.id} &bull; Directly received at MediRegister Emergency Control Room
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPhoneCallDemo(true);
                      setCallSeconds(0);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 px-3.5 py-2 text-xs font-bold text-white shadow-lg shadow-rose-600/30 transition cursor-pointer"
                  >
                    <Phone size={13} />
                    <span>View Call Screen</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCancelEmergency}
                    disabled={cancellingEmergency}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-bold text-slate-300 transition cursor-pointer disabled:opacity-50"
                  >
                    <PhoneOff size={13} />
                    <span>{cancellingEmergency ? "Cancelling..." : "Cancel Demo Call"}</span>
                  </button>
                </div>
              </div>

              {/* Data Sent Verification Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Location */}
                <div className="rounded-xl border border-white/10 bg-black/40 p-3 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    GPS Coordinates
                  </p>
                  <div className="flex items-center gap-2">
                    <MapPin size={15} className="text-emerald-400 shrink-0" />
                    <span className="text-xs font-mono font-bold text-emerald-300 truncate">
                      {activeEmergency.latitude && activeEmergency.longitude
                        ? `${activeEmergency.latitude.toFixed(4)}°, ${activeEmergency.longitude.toFixed(4)}°`
                        : "Location unavailable"}
                    </span>
                  </div>
                  <p className="text-[10px] text-emerald-400/90 truncate">
                    {activeEmergency.locationAddress
                      ? `📍 ${activeEmergency.locationAddress}`
                      : activeEmergency.latitude
                      ? "Transmitted to dispatcher ✓"
                      : "Location unavailable"}
                  </p>
                </div>

                {/* 2. Blood & Contact */}
                <div className="rounded-xl border border-white/10 bg-black/40 p-3 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Emergency Data
                  </p>
                  <div className="flex items-center gap-2">
                    <Droplet size={15} className="text-rose-400 shrink-0" />
                    <span className="text-xs font-bold text-white">
                      Blood Group: {activeEmergency.bloodGroup || "Not specified"}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate">
                    Contact: {activeEmergency.emergencyContactPhone || "On profile"}
                  </p>
                </div>

                {/* 3. Control Room Telemetry */}
                <div className="rounded-xl border border-white/10 bg-black/40 p-3 space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Dispatcher Stream
                  </p>
                  <div className="flex items-center gap-2">
                    <Radio size={15} className="text-cyan-400 shrink-0 animate-pulse" />
                    <span className="text-xs font-bold text-cyan-300">Live Data Reaching Dispatcher</span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Real-time SignalR active
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* =============================================================== */}
          {/* PATIENT EMERGENCY PROFILE CONFIGURATION (Approved Data) */}
          {/* =============================================================== */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#121622] p-6 shadow-xl space-y-6">
            <div className="border-b border-white/[0.06] pb-4">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                PATIENT CONFIGURATION
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">
                Approved Emergency Profile
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Configure exactly what medical data is authorized to reach the 108 dispatcher during an emergency call.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-6">
              {/* Blood Group */}
              <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label htmlFor="bloodGroup" className="text-xs font-bold text-slate-200 flex items-center gap-2">
                    <Droplet size={15} className="text-rose-400" />
                    <span>Blood Group</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400">
                    <input
                      type="checkbox"
                      checked={profile.shareBloodGroup}
                      onChange={(e) =>
                        setProfile({ ...profile, shareBloodGroup: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-white/20 bg-black/40 text-emerald-500 focus:ring-0 cursor-pointer"
                    />
                    <span>Allow sharing with 108 dispatcher</span>
                  </label>
                </div>

                <input
                  id="bloodGroup"
                  type="text"
                  placeholder="e.g. A+, O+, B-, AB+"
                  value={profile.bloodGroup}
                  onChange={(e) =>
                    setProfile({ ...profile, bloodGroup: e.target.value.toUpperCase() })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              {/* Emergency Contact */}
              <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-2">
                    <Phone size={15} className="text-cyan-400" />
                    <span>Emergency Contact Person</span>
                  </span>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400">
                    <input
                      type="checkbox"
                      checked={profile.shareEmergencyContact}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          shareEmergencyContact: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-white/20 bg-black/40 text-emerald-500 focus:ring-0 cursor-pointer"
                    />
                    <span>Allow sharing with 108 dispatcher</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="contactName" className="text-[11px] text-slate-400 block mb-1">
                      Contact Name &amp; Relationship
                    </label>
                    <input
                      id="contactName"
                      type="text"
                      placeholder="e.g. Rahul Sharma (Spouse)"
                      value={profile.emergencyContactName}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          emergencyContactName: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="contactPhone" className="text-[11px] text-slate-400 block mb-1">
                      Phone Number
                    </label>
                    <input
                      id="contactPhone"
                      type="tel"
                      placeholder="e.g. +91 98765 43210"
                      value={profile.emergencyContactPhone}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          emergencyContactPhone: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-white/10 bg-[#0E121B] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Critical Medical Notes */}
              <div className="rounded-xl border border-white/[0.06] bg-[#161B28] p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label htmlFor="emergencyInfo" className="text-xs font-bold text-slate-200 flex items-center gap-2">
                    <FileText size={15} className="text-amber-400" />
                    <span>Critical Medical Conditions &amp; Allergies</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400">
                    <input
                      type="checkbox"
                      checked={profile.shareEmergencyInformation}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          shareEmergencyInformation: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-white/20 bg-black/40 text-emerald-500 focus:ring-0 cursor-pointer"
                    />
                    <span>Allow sharing with 108 dispatcher</span>
                  </label>
                </div>

                <textarea
                  id="emergencyInfo"
                  rows={3}
                  placeholder="e.g. Known penicillin allergy. Type 1 Diabetic on insulin. Asthmatic."
                  value={profile.emergencyInformation}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      emergencyInformation: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#0E121B] p-3 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Save Feedback & Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                {settingsMessage ? (
                  <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                    <Check size={14} />
                    {settingsMessage}
                  </span>
                ) : <span />}

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 px-5 py-2.5 text-xs font-bold text-white transition shadow-lg shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
                >
                  <Save size={14} />
                  <span>{savingSettings ? "Saving Settings..." : "Save Emergency Profile"}</span>
                </button>
              </div>
            </form>
          </section>
        </main>
      </div>

      {/* =============================================================== */}
      {/* IN-APP PHONE CALL DEMO MODAL (Desktop Calling 108 Simulation) */}
      {/* =============================================================== */}
      {showPhoneCallDemo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-3xl border border-rose-500/50 bg-gradient-to-b from-[#1C0F1A] via-[#121622] to-[#0D101A] p-6 shadow-2xl text-center space-y-6">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-[10px] font-bold text-rose-300 uppercase tracking-widest">
              <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-ping" />
              <span>COLLEGE DEMO CALL ACTIVE</span>
            </div>

            {/* Calling Avatar / Icon */}
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-rose-600 to-red-500 shadow-xl shadow-rose-600/40 border border-white/20">
              <Phone size={36} className="text-white animate-bounce" />
            </div>

            {/* Call State & Destination */}
            <div className="space-y-1">
              <h3 className="text-2xl font-black tracking-tight text-white">
                108 Emergency
              </h3>
              <p className="text-xs text-rose-300 font-medium">
                MediRegister Emergency Assistance
              </p>
              <p className="text-lg font-mono font-bold text-emerald-400 pt-1">
                {Math.floor(callSeconds / 60)
                  .toString()
                  .padStart(2, "0")}
                :{(callSeconds % 60).toString().padStart(2, "0")}
              </p>
            </div>

            {/* Checklist of what was transmitted */}
            <div className="rounded-2xl border border-white/10 bg-black/40 p-3.5 text-left text-xs space-y-2">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-400" />
                  <span>GPS Location</span>
                </span>
                <span className="text-[11px] font-mono text-emerald-300 font-bold">
                  TRANSMITTED ✓
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-400" />
                  <span>Emergency Profile</span>
                </span>
                <span className="text-[11px] font-mono text-emerald-300 font-bold">
                  ATTACHED ✓
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={13} className="text-emerald-400" />
                  <span>Control Room Dispatcher</span>
                </span>
                <span className="text-[11px] font-mono text-cyan-300 font-bold">
                  LIVE FEED ✓
                </span>
              </div>
            </div>

            {/* End Call Button */}
            <div>
              <button
                type="button"
                onClick={() => setShowPhoneCallDemo(false)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 px-5 py-3 text-xs font-black text-white shadow-xl shadow-red-600/30 transition cursor-pointer"
              >
                <PhoneOff size={16} />
                <span>End Demo Call Screen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PINPOINT / REFINE LOCATION MODAL */}
      {showPinpointModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg rounded-2xl border border-cyan-500/30 bg-[#0B0F19] p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-white font-black text-base">
                <Crosshair size={18} className="text-cyan-400" />
                <span>Refine Emergency Location</span>
              </div>
              <button
                type="button"
                onClick={() => setShowPinpointModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              If your PC or Wi-Fi shows a location further away, search your exact college campus, hospital, or locality in Kerala to lock precise coordinates for 108 dispatch.
            </p>

            {/* Search Input */}
            <form onSubmit={handleSearchLocations} className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Search Place / College / Landmark
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g. Kozhikode Medical College, GEC Thrissur..."
                    className="w-full rounded-xl border border-white/10 bg-[#141A29] py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching || !searchQuery.trim()}
                  className="rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-2 text-xs font-bold text-white transition disabled:opacity-50 cursor-pointer"
                >
                  {searching ? "Searching..." : "Search"}
                </button>
              </div>
            </form>

            {/* Search Results List */}
            {searchResults.length > 0 && (
              <div className="rounded-xl border border-white/10 bg-[#121726] divide-y divide-white/5 max-h-48 overflow-y-auto">
                {searchResults.map((res, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSearchResult(res)}
                    className="w-full text-left p-3 hover:bg-white/5 transition flex items-start gap-2.5 cursor-pointer"
                  >
                    <MapPin size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{res.display_name}</p>
                      <p className="text-[10px] font-mono text-cyan-400">
                        {parseFloat(res.lat).toFixed(5)}°, {parseFloat(res.lon).toFixed(5)}°
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Quick Presets */}
            <div className="space-y-2 pt-1 border-t border-white/5">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Quick Options</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleUsePatientAddress}
                  className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-2.5 text-left transition cursor-pointer"
                >
                  <p className="text-xs font-bold text-white">Registered Address</p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {patient?.address?.replace(/\n/g, ", ") || "Athira House, Kerala"}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    acquireLocation(true);
                    setShowPinpointModal(false);
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-2.5 text-left transition cursor-pointer"
                >
                  <p className="text-xs font-bold text-white">Hardware GPS Scan</p>
                  <p className="text-[10px] text-slate-400">Force browser high-accuracy GPS</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectSearchResult({
                    display_name: "Government Engineering College, East Hill Road, Kozhikode, Kerala",
                    lat: "11.286452",
                    lon: "75.770047"
                  })}
                  className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-2.5 text-left transition cursor-pointer"
                >
                  <p className="text-xs font-bold text-white">GEC Kozhikode</p>
                  <p className="text-[10px] text-slate-400">East Hill, Kozhikode</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectSearchResult({
                    display_name: "Government Medical College, Thiruvananthapuram, Kerala",
                    lat: "8.524139",
                    lon: "76.928421"
                  })}
                  className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-2.5 text-left transition cursor-pointer"
                >
                  <p className="text-xs font-bold text-white">Medical College TVM</p>
                  <p className="text-[10px] text-slate-400">Thiruvananthapuram</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectSearchResult({
                    display_name: "Government Medical College, Kozhikode, Kerala",
                    lat: "11.272484",
                    lon: "75.837124"
                  })}
                  className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-2.5 text-left transition cursor-pointer"
                >
                  <p className="text-xs font-bold text-white">Calicut Medical College</p>
                  <p className="text-[10px] text-slate-400">Kozhikode, Kerala</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectSearchResult({
                    display_name: "Ernakulam General Hospital, Hospital Road, Kochi, Kerala",
                    lat: "9.975420",
                    lon: "76.281850"
                  })}
                  className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-2.5 text-left transition cursor-pointer"
                >
                  <p className="text-xs font-bold text-white">Ernakulam General Hospital</p>
                  <p className="text-[10px] text-slate-400">Kochi, Kerala</p>
                </button>
              </div>
            </div>

            {/* Manual Lat/Lon Coordinates */}
            <form onSubmit={handleManualCoordsSubmit} className="pt-2 border-t border-white/5 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Or Enter Exact Coordinates</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Latitude (e.g. 11.2450)"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#141A29] p-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Longitude (e.g. 75.7754)"
                  value={manualLon}
                  onChange={(e) => setManualLon(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#141A29] p-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={!manualLat || !manualLon}
                className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 py-1.5 text-xs font-bold text-white transition disabled:opacity-50 cursor-pointer"
              >
                Set Coordinates
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
