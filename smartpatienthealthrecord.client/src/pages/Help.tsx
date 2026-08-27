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
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <TopBar patient={patient} />

        <main className="mx-auto max-w-6xl p-5 md:p-8">
          <p className="text-sm font-semibold text-blue-600">
            SUPPORT CENTER
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Help & Support
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Learn how to use the MediRegister patient portal and
            understand the purpose of each section.
          </p>

          <section className="mt-7 rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 p-6 text-white shadow-sm md:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-100">
                  PATIENT PORTAL
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  Need help using MediRegister?
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">
                  Select a section below to learn what it does and
                  how it helps you manage your healthcare information.
                </p>
              </div>

              <div className="shrink-0 rounded-2xl bg-white/10 px-5 py-4">
                <p className="text-xs text-blue-100">
                  Patient
                </p>

                <p className="mt-1 font-bold">
                  {patient.fullName}
                </p>

                <p className="mt-1 text-xs text-blue-100">
                  {patient.patientCode}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-slate-900">
                Portal Guide
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Select a section to view more information.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {helpItems.map((item) => {
                const isOpen = openItem === item.title;

                return (
                  <div
                    key={item.title}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenItem(isOpen ? null : item.title)
                      }
                      className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-slate-50"
                    >
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          {item.icon}
                        </span>

                        <span className="font-semibold text-slate-900">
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
                      <div className="border-t border-slate-100 px-5 pb-5 pt-4">
                        <p className="text-sm leading-6 text-slate-600 md:pl-[60px]">
                          {item.description}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <h3 className="font-semibold text-slate-800">
                  How do I view my medical records?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Open Medical Records from the sidebar to view
                  available records associated with your account.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  How do I update my profile?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Open My Profile and use the available edit option
                  to update editable information.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  Where can I find my patient ID?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Your system-generated Patient ID is displayed in
                  your profile and patient dashboard.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  Where can I find notifications?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Use the notification bell in the top-right corner
                  of the portal to access notifications.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  How do I end my session?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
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