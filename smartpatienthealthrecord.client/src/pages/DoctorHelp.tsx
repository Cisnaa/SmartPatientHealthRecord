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
    <div className="flex min-h-screen bg-slate-100">
      <DoctorSidebar />

      <div className="min-w-0 flex-1">
        <DoctorTopBar doctor={doctor} />

        <main className="mx-auto max-w-6xl p-5 md:p-8">
          <p className="text-sm font-semibold text-blue-600">
            SUPPORT CENTER
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Help & Support
          </h1>

          <p className="mt-2 max-w-2xl text-slate-500">
            Learn how to use the MediRegister Doctor Portal.
          </p>

          <section className="mt-7 rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 p-6 text-white shadow-sm md:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-100">
                  DOCTOR PORTAL
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  Need help navigating the portal?
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">
                  Select any section below to learn how it works
                  and how it supports your clinical workflow.
                </p>
              </div>

              <div className="shrink-0 rounded-2xl bg-white/10 px-5 py-4">
                <p className="text-xs text-blue-100">
                  Doctor
                </p>

                <p className="mt-1 font-bold">
                  Dr. {doctor.fullName}
                </p>

                <p className="mt-1 text-xs text-blue-100">
                  {doctor.doctorCode}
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
                  How do I find a patient?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Open Patients and search using the available patient
                  ID, name, or phone number.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  How do I view a patient's medical records?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Open Patients, select the required patient, and
                  access their available medical records.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  How do I create a medical record?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Open the appropriate patient record and use the
                  available medical-record functionality.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  How do I update my profile?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Open My Profile and select the available edit
                  option.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  Where can I find notifications?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Use the bell icon in the top-right corner of the
                  Doctor Portal.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}