import {
  Building2,
  Users,
  UserRound,
  CalendarDays,
  FileText,
  Bed,
  FlaskConical,
  Pill,
  Bell,
  Settings,
  LogOut,
  LayoutDashboard,
  ChevronDown,
} from "lucide-react";
import { useEffect, useState } from "react";
import HospitalSidebar from "../components/HospitalSidebar";
import HospitalTopBar from "../components/HospitalTopBar";
import {
  getHospitalProfile,
  type HospitalProfile,
} from "../services/hospitalService";

interface HelpItem {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const helpItems: HelpItem[] = [
  {
    title: "Hospital Dashboard",
    description:
      "View an overview of hospital activity, including doctors, patients, visits, and recent medical activity.",
    icon: <LayoutDashboard size={21} />,
  },
  {
    title: "Hospital Profile",
    description:
      "View your hospital information and update editable details such as hospital name, location, phone number, and email.",
    icon: <Building2 size={21} />,
  },
  {
    title: "Departments",
    description:
      "Use this section to manage and view hospital departments when department management is available.",
    icon: <Building2 size={21} />,
  },
  {
    title: "Doctors",
    description:
      "View doctors associated with your hospital. You can search the doctor directory by name, doctor code, or specialization.",
    icon: <UserRound size={21} />,
  },
  {
    title: "Patients",
    description:
      "View patients who have recorded care through doctors associated with your hospital. Patient information is based on available medical records.",
    icon: <Users size={21} />,
  },
  {
    title: "Appointments",
    description:
      "Use this section for appointment-related information when appointment management is available in the system.",
    icon: <CalendarDays size={21} />,
  },
  {
    title: "Medical Records",
    description:
      "Access medical-record information associated with your hospital's doctors and patient care.",
    icon: <FileText size={21} />,
  },
  {
    title: "Reports & Analytics",
    description:
      "Use reports and analytics to review hospital-related information, trend charts, and disease prevalence summaries.",
    icon: <FileText size={21} />,
  },
  {
    title: "Bed Management",
    description:
      "Use this section for hospital bed information when bed-management functionality is available.",
    icon: <Bed size={21} />,
  },
  {
    title: "Lab & Diagnostics",
    description:
      "Use this section for laboratory and diagnostic information when those features are available.",
    icon: <FlaskConical size={21} />,
  },
  {
    title: "Pharmacy",
    description:
      "Use this section for pharmacy-related information when pharmacy management features are available.",
    icon: <Pill size={21} />,
  },
  {
    title: "Notifications",
    description:
      "Click the notification bell in the top-right corner to view real-time patient requests and operational broadcasts.",
    icon: <Bell size={21} />,
  },
  {
    title: "Settings",
    description:
      "Manage available hospital account information, cryptographic session security, and institutional metadata.",
    icon: <Settings size={21} />,
  },
  {
    title: "Logout",
    description:
      "Use Logout in the sidebar to securely end your current hospital session.",
    icon: <LogOut size={21} />,
  },
];

export default function HospitalHelp() {
  const [hospital, setHospital] = useState<HospitalProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openItem, setOpenItem] = useState<string | null>(null);

  useEffect(() => {
    getHospitalProfile()
      .then((response) => {
        setHospital(response.data);
      })
      .catch(() => {
        setError("Unable to load hospital information.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] text-slate-400">
        <div className="flex items-center gap-3">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" />
          <span>Loading documentation...</span>
        </div>
      </div>
    );
  }

  if (error || !hospital) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0E14] p-6">
        <div className="rounded-2xl border border-rose-500/30 bg-[#131722] p-8 text-center shadow-2xl max-w-md">
          <h2 className="text-xl font-bold text-rose-400">
            Unable to load documentation
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {error || "Hospital information was not found."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100 selection:bg-cyan-500/20 selection:text-cyan-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-cyan-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-blue-500/5 blur-[140px]" />

      <HospitalSidebar />

      <div className="min-w-0 flex-1">
        <HospitalTopBar hospital={hospital} />

        <main className="mx-auto max-w-6xl p-5 md:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400 tracking-wider uppercase mb-2">
            Institutional Guide
          </div>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Hospital Help & Knowledge Base
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Learn how to use the MediRegister Hospital Management Portal and navigate institutional subsystems.
          </p>

          {/* Quick information */}
          <section className="mt-7 rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/60 via-[#131722] to-blue-950/40 p-6 text-white shadow-2xl backdrop-blur-xl md:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                  Institutional Portal Guide
                </p>

                <h2 className="mt-1 text-2xl font-bold text-white">
                  Need assistance with facility workflows?
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                  Select any section below to learn about institutional data management, doctor affiliations, and centralized patient health records.
                </p>
              </div>

              <div className="shrink-0 rounded-2xl border border-white/[0.1] bg-[#0E121B]/80 px-5 py-4">
                <p className="text-xs text-slate-400">
                  Active Facility
                </p>

                <p className="mt-1 font-bold text-white">
                  {hospital.hospitalName}
                </p>

                <p className="mt-1 font-mono text-xs text-cyan-400">
                  {hospital.hospitalCode}
                </p>
              </div>
            </div>
          </section>

          {/* FAQ / Help cards */}
          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-white">
                Subsystem Navigation
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Select a section to view architectural and operational details.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {helpItems.map((item) => {
                const isOpen = openItem === item.title;

                return (
                  <div
                    key={item.title}
                    className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#131722] shadow-xl transition-colors hover:border-white/[0.15]"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenItem(isOpen ? null : item.title)
                      }
                      className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-white/[0.02]"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 text-cyan-400">
                          {item.icon}
                        </span>

                        <span className="font-semibold text-white">
                          {item.title}
                        </span>
                      </div>

                      <ChevronDown
                        size={19}
                        className={`shrink-0 text-slate-400 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="border-t border-white/[0.06] bg-[#0E121B]/60 px-5 pb-5 pt-4">
                        <p className="pl-0 text-sm leading-6 text-slate-300 md:pl-[60px]">
                          {item.description}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* General FAQ */}
          <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white">
              Frequently Asked Questions
            </h2>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-white/[0.04] bg-[#0E121B]/60 p-4">
                <h3 className="font-semibold text-white">
                  Why don't I see patients immediately upon facility registration?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Hospital patients are populated from clinical consultations logged by affiliated physicians. As doctors conduct appointments and archive medical records, patients appear automatically in your directory.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.04] bg-[#0E121B]/60 p-4">
                <h3 className="font-semibold text-white">
                  How are doctors affiliated with this facility?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Clinicians register with your unique Facility Code (found on your Dashboard & Profile). The system establishes a cryptographic association granting them access to institutional care protocols.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.04] bg-[#0E121B]/60 p-4">
                <h3 className="font-semibold text-white">
                  Can I change the Hospital Code?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  The Facility Code is an immutable cryptographic identifier linked to institutional accreditation and cannot be edited.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.04] bg-[#0E121B]/60 p-4">
                <h3 className="font-semibold text-white">
                  Where can I find notifications & alerts?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Use the notification bell in the top-right corner to review incoming alerts and institutional updates.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}