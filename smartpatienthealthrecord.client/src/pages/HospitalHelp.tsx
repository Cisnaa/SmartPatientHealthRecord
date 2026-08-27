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
    title: "Reports",
    description:
      "Use reports and analytics to review hospital-related information when reporting features are available.",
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
      "Click the notification bell in the top-right corner to view alerts. The notification page currently displays real notifications only when a notification system is available.",
    icon: <Bell size={21} />,
  },
  {
    title: "Settings",
    description:
      "Manage available hospital account information and review security-related settings.",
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
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading help...
      </div>
    );
  }

  if (error || !hospital) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold text-red-600">
            Unable to load help
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "Hospital information was not found."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <HospitalSidebar />

      <div className="min-w-0 flex-1">
        <HospitalTopBar hospital={hospital} />

        <main className="mx-auto max-w-6xl p-5 md:p-8">
          {/* Heading */}
          <div>
            <p className="text-sm font-semibold text-blue-600">
              SUPPORT CENTER
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
              Help & Support
            </h1>

            <p className="mt-2 max-w-2xl text-slate-500">
              Learn how to use the Hospital Portal and understand the
              purpose of each section.
            </p>
          </div>

          {/* Quick information */}
          <section className="mt-7 rounded-2xl bg-gradient-to-r from-blue-700 to-blue-600 p-6 text-white shadow-sm md:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-blue-100">
                  HOSPITAL PORTAL
                </p>

                <h2 className="mt-1 text-2xl font-bold">
                  Need help navigating the portal?
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">
                  Select any section below to learn what it is used for
                  and how it fits into the hospital health-record
                  system.
                </p>
              </div>

              <div className="shrink-0 rounded-2xl bg-white/10 px-5 py-4">
                <p className="text-xs font-medium text-blue-100">
                  Hospital
                </p>

                <p className="mt-1 font-bold">
                  {hospital.hospitalName}
                </p>

                <p className="mt-1 text-xs text-blue-100">
                  {hospital.hospitalCode}
                </p>
              </div>
            </div>
          </section>

          {/* FAQ / Help cards */}
          <section className="mt-7">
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
                        <p className="pl-0 text-sm leading-6 text-slate-600 md:pl-[60px]">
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
          <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>

            <div className="mt-5 space-y-5">
              <div>
                <h3 className="font-semibold text-slate-800">
                  Why don't I see patients in the Patients section?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Hospital patients are currently derived from recorded
                  medical care provided by doctors associated with the
                  hospital. A patient will appear after relevant medical
                  records exist.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  How are doctors associated with a hospital?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Doctors can register using a valid Hospital Code. The
                  system then associates the doctor with that hospital.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  Can I change the Hospital Code?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  The Hospital Code is a system-generated identifier and
                  should not be changed through the profile settings.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  Where can I find notifications?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Use the bell icon in the top-right corner of the
                  portal. You can also open the complete notifications
                  page from the notification panel.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  How do I end my session?
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Click Logout at the bottom of the Hospital Portal
                  sidebar.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}