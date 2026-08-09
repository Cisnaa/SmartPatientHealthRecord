import { useState } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import type { PatientProfile } from "../types/auth";

interface Props {
  patient: PatientProfile;
}

export default function SearchRecords({ patient }: Props) {
  const [query, setQuery] = useState("");

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-auto">
        <TopBar patient={patient} />

        <main className="p-8">
          <h1 className="text-3xl font-bold">Search Records</h1>

          <p className="mt-2 text-gray-500">
            Search through your available healthcare records.
          </p>

          <div className="mt-8 max-w-3xl rounded-2xl bg-white p-6 shadow">
            <div className="flex gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search diagnosis, symptoms, notes..."
                className="flex-1 rounded-lg border p-3"
              />

              <button
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Search
              </button>
            </div>

            <div className="mt-8 rounded-xl bg-gray-50 p-8 text-center">
              <h2 className="font-bold">
                {query
                  ? "No matching records found"
                  : "Start searching your records"}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Search results will appear here.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}