import {
  CalendarDays,
  Brain,
  Bell,
  FileText,
  FolderOpen,
  Pill,
  Search,
  Settings,
  User,
  LogOut,
  ChevronDown,
  FlaskConical,
} from "lucide-react";
import { useState } from "react";

import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";

interface Props {
  patient: PatientProfile;
}

interface HelpItem {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const helpItems: HelpItem[] = [
  {
    title: "Dashboard",
    description:
      "View a summary of your healthcare information, including medical records, prescriptions, laboratory reports, appointments, and recent activity.",
    icon: <FolderOpen size={21} />,
  },
  {
    title: "My Profile",
    description:
      "View and update your personal information such as name, contact details, address, emergency contact, and other editable profile information.",
    icon: <User size={21} />,
  },
  {
    title: "Medical Records",
    description:
      "View medical records created by authorized healthcare providers associated with your care.",
    icon: <FileText size={21} />,
  },
  {
    title: "Prescriptions",
    description:
      "View prescriptions provided by authorized healthcare providers when prescription functionality is available.",
    icon: <Pill size={21} />,
  },
  {
    title: "Lab Reports",
    description:
      "Access laboratory and diagnostic reports associated with your healthcare records when available.",
    icon: <FlaskConical size={21} />,
  },
  {
    title: "AI Summary",
    description:
      "Use the AI Summary section for summarized healthcare information when AI summarization functionality is available.",
    icon: <Brain size={21} />,
  },
  {
    title: "Medical Timeline",
    description:
      "Review your healthcare activity chronologically when timeline information is available.",
    icon: <CalendarDays size={21} />,
  },
  {
    title: "Search Records",
    description:
      "Search available healthcare records using the search functionality provided by the portal.",
    icon: <Search size={21} />,
  },
  {
    title: "Notifications",
    description:
      "Check the notification area for important updates related to your account and healthcare records.",
    icon: <Bell size={21} />,
  },
  {
    title: "Settings",
    description:
      "Review your account and security settings. Password management will be available when implemented.",
    icon: <Settings size={21} />,
  },
  {
    title: "Logout",
    description:
      "Use Logout to securely end your current patient session.",
    icon: <LogOut size={21} />,
  },
];

export default function Help({ patient }: Props) {
  const [openItem, setOpenItem] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <TopBar patient={patient} />

        <main className="mx-auto max-w-6xl p-5 md:p-8 space-y-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
              SUPPORT CENTER
            </p>

            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              Help &amp; Support
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              Learn how to use the MediRegister patient portal and
              understand the purpose of each section.
            </p>
          </div>

          <section className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-[#121622] via-[#161B28] to-[#121622] p-6 text-white shadow-xl md:p-8 relative overflow-hidden">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  PATIENT PORTAL
                </p>

                <h2 className="mt-1 text-2xl font-bold text-white">
                  Need help using MediRegister?
                </h2>

                <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-300">
                  Select a section below to learn what it does and
                  how it helps you manage your healthcare information.
                </p>
              </div>

              <div className="shrink-0 rounded-2xl border border-white/10 bg-[#0E121B] px-5 py-4 shadow-md">
                <p className="text-xs text-slate-400 font-medium">
                  Patient
                </p>

                <p className="mt-1 font-bold text-white">
                  {patient.fullName}
                </p>

                <p className="mt-1 text-xs text-emerald-400 font-semibold">
                  {patient.patientCode}
                </p>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-white">
                Portal Guide
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Select a section to view more information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {helpItems.map((item) => {
                const isOpen = openItem === item.title;

                return (
                  <div
                    key={item.title}
                    className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121622] shadow-xl transition hover:border-white/20"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenItem(isOpen ? null : item.title)
                      }
                      className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-white/[0.02] cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                          {item.icon}
                        </span>

                        <span className="font-semibold text-white text-sm">
                          {item.title}
                        </span>
                      </div>

                      <ChevronDown
                        size={19}
                        className={`shrink-0 text-slate-400 transition-transform ${
                          isOpen ? "rotate-180 text-emerald-400" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="border-t border-white/[0.06] bg-[#0E121B] px-5 pb-5 pt-4">
                        <p className="text-xs leading-relaxed text-slate-300 md:pl-[60px]">
                          {item.description}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.08] bg-[#121622] p-6 shadow-xl">
            <h2 className="text-xl font-bold text-white">
              Frequently Asked Questions
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <h3 className="font-semibold text-white text-sm">
                  How do I view my medical records?
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Open Medical Records from the sidebar to view
                  available records associated with your account.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-white text-sm">
                  How do I update my profile?
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Open My Profile and use the available edit option
                  to update editable information.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-white text-sm">
                  Where can I find my patient ID?
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Your system-generated Patient ID is displayed in
                  your profile and patient dashboard.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-white text-sm">
                  Where can I find notifications?
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Use the notification bell in the top-right corner
                  of the portal to access notifications.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-white text-sm">
                  How do I end my session?
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Click Logout at the bottom of the patient sidebar.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}