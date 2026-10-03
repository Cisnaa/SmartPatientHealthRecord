import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";
import HealthTrendsView from "../components/HealthTrendsView";

interface Props {
  patient: PatientProfile;
}

export default function HealthTrends({ patient }: Props) {
  return (
    <div className="flex min-h-screen bg-ambient-canvas text-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar patient={patient} />

        <main className="mx-auto w-full max-w-7xl space-y-7 p-4 sm:p-6 md:p-8">
          <HealthTrendsView mode="patient" />
        </main>
      </div>
    </div>
  );
}
