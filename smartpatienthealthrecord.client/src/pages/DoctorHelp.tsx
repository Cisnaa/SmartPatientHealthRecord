import {
  LayoutDashboard,
  User,
  Users,
  FileText,
  Bell,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { useState } from "react";

import DoctorSidebar from "../components/DoctorSidebar";
import DoctorTopBar from "../components/DoctorTopBar";
import type { DoctorProfile } from "../services/doctorService";

interface Props {
  doctor: DoctorProfile;
}

const helpItems = [
  {
    title: "Doctor Dashboard",
    description:
      "View an overview of your professional activity, patients, and recent medical-record activity.",
    icon: <LayoutDashboard size={21} />,
  },
  {
    title: "My Profile",
    description:
      "View and update your editable professional and contact information.",
    icon: <User size={21} />,
  },
  {
    title: "Patients",
    description:
      "Search for patients using available patient information such as patient ID, name, or phone number.",
    icon: <Users size={21} />,
  },
  {
    title: "Medical Records",
    description:
      "View patient medical records and create new medical records for patients under your care.",
    icon: <FileText size={21} />,
  },
  {
    title: "Notifications",
    description:
      "Use the notification bell in the top-right corner to access available notifications.",
    icon: <Bell size={21} />,
  },
  {
    title: "Settings",
    description:
      "Review your account information and available security settings.",
    icon: <Settings size={21} />,
  },
  {
    title: "Logout",
    description:
      "Use Logout in the sidebar to securely end your doctor session.",
    icon: <LogOut size={21} />,
  },
];

export default function DoctorHelp({ doctor }: Props) {
  const [openItem, setOpenItem] = useState<string | null>(null);

  return (
    <div className="relative flex min-h-screen bg-ambient-canvas text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed -top-40 right-1/4 h-96 w-96 rounded-full bg-emerald-500/5 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -left-40 h-96 w-96 rounded-full bg-cyan-500/5 blur-[140px]" />

      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-6xl p-5 md:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400 tracking-wider uppercase mb-2">
            Clinical Documentation
          </div>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            Help & Knowledge Base
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Learn how to leverage the MediRegister Doctor Intelligence Portal.
          </p>

          <section className="mt-7 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/60 via-[#131722] to-cyan-950/40 p-6 text-white shadow-2xl backdrop-blur-xl md:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Doctor Support & SOP
                </p>

                <h2 className="mt-1 text-2xl font-bold text-white">
                  Need help navigating the portal?
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                  Select any section below to learn how it works and how it supports your clinical diagnostic workflow.
                </p>
              </div>

              <div className="shrink-0 rounded-2xl border border-white/[0.1] bg-[#0E121B]/80 px-5 py-4">
                <p className="text-xs text-slate-400">
                  Active Physician
                </p>

                <p className="mt-1 font-bold text-white">
                  Dr. {doctor.fullName}
                </p>

                <p className="mt-1 text-xs text-emerald-400 font-mono">
                  {doctor.doctorCode}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-white">
                Portal Navigation Guide
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Select a section to view detailed guidance.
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
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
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
                        <p className="text-sm leading-6 text-slate-300 md:pl-[60px]">
                          {item.description}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#131722] p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-white">
              Frequently Asked Questions
            </h2>

            <div className="mt-5 space-y-5">
              <div className="rounded-xl border border-white/[0.04] bg-[#0E121B]/60 p-4">
                <h3 className="font-semibold text-white">
                  How do I find a patient?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Open the Patients tab and search using patient ID, name, or phone number.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.04] bg-[#0E121B]/60 p-4">
                <h3 className="font-semibold text-white">
                  How do I view a patient's medical records & longitudinal trends?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Search for the patient, click Overview or Medical Records, or click the "Health Trends" button to see interactive multi-report chart visualizations.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.04] bg-[#0E121B]/60 p-4">
                <h3 className="font-semibold text-white">
                  How do I upload medical documents and run OCR?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  In Medical Records, drag & drop or browse for a PDF or image file (up to 10MB), then click "Run OCR" to automatically parse clinical lab values and generate AI summaries.
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.04] bg-[#0E121B]/60 p-4">
                <h3 className="font-semibold text-white">
                  How do I manage my schedule and appointments?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-400">
                  Go to Appointments to view upcoming bookings, accept or reject pending patient requests, and complete consultations with full record attachments.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}