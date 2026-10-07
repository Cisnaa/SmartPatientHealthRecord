import { useEffect, useState, type ComponentType } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { getPatientProfile } from "../services/patientService";
import type { PatientProfile as PatientProfileType } from "../types/auth";

import { getDoctorProfile } from "../services/doctorService";
import type { DoctorProfile as DoctorProfileData } from "../services/doctorService";
// Public pages
import Login from "../pages/Login";
import Register from "../pages/Register";

// Patient pages
import PatientDashboard from "../pages/PatientDashboard";
import PatientProfile from "../pages/PatientProfile";
import Prescriptions from "../pages/Prescriptions";
import MedicalRecords from "../pages/MedicalRecords";
import LabReports from "../pages/LabReports";
import AISummary from "../pages/AISummary";
import HealthTrends from "../pages/HealthTrends";
import MedicalTimeline from "../pages/MedicalTimeline";
import SearchRecords from "../pages/SearchRecords";
import Notifications from "../pages/Notifications";
import PatientAppointments from "../pages/PatientAppointments";
import Settings from "../pages/Settings";
import Help from "../pages/Help";
import EmergencyAssistance from "../pages/EmergencyAssistance";
import EmergencyAccessView from "../pages/EmergencyAccessView";
import EmergencyControlRoom from "../pages/EmergencyControlRoom";

// Doctor pages
import DoctorDashboard from "../pages/DoctorDashboard";
import DoctorProfile from "../pages/DoctorProfile";
import DoctorPatients from "../pages/DoctorPatients";
import DoctorPatientDetails from "../pages/DoctorPatientDetails";
import DoctorPatientHealthTrends from "../pages/DoctorPatientHealthTrends";
import DoctorMedicalRecords from "../pages/DoctorMedicalRecords";
import DoctorAppointments from "../pages/DoctorAppointments";
import DoctorNotifications from "../pages/DoctorNotifications";
import DoctorSettings from "../pages/DoctorSettings";
import DoctorHelp from "../pages/DoctorHelp";

import ProtectedRoute from "./ProtectedRoute";


import HospitalProfile from "../pages/HospitalProfile";
import HospitalDashboard from "../pages/HospitalDashboard";
import HospitalDepartments from "../pages/HospitalDepartments";
import HospitalDoctors from "../pages/HospitalDoctors";
import HospitalPatients from "../pages/HospitalPatients";
import HospitalAppointments from "../pages/HospitalAppointments";
import HospitalMedicalRecords from "../pages/HospitalMedicalRecords";
import HospitalLab from "../pages/HospitalLab";
import HospitalReports from "../pages/HospitalReports";
import HospitalBeds from "../pages/HospitalBeds";
import HospitalPharmacy from "../pages/HospitalPharmacy";
import HospitalNotifications from "../pages/HospitalNotifications";
import HospitalSettings from "../pages/HospitalSettings";
import HospitalHelp from "../pages/HospitalHelp";
// ----------------------------------------------------
// Patient page wrapper
// Loads the currently logged-in patient's details
// and passes them to pages that require "patient"
// ----------------------------------------------------

interface PatientPageRouteProps {
  Component: ComponentType<{ patient: PatientProfileType }>;
}

function PatientPageRoute({
  Component,
}: PatientPageRouteProps) {
  const [patient, setPatient] =
    useState<PatientProfileType | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(false);

  useEffect(() => {
    getPatientProfile()
      .then((response) => {
        setPatient(response.data);
      })
      .catch((error) => {
        console.error(
          "Failed to load patient profile:",
          error
        );

        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-500">
          Loading patient information...
        </p>
      </div>
    );
  }

  // Error state
  if (error || !patient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="rounded-xl bg-white p-8 text-center shadow">
          <h2 className="text-xl font-bold text-red-600">
            Unable to load patient information
          </h2>

          <p className="mt-2 text-gray-500">
            Please login again.
          </p>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Login Again
          </button>
        </div>
      </div>
    );
  }

  // Pass the actual logged-in patient
  return <Component patient={patient} />;
}
interface DoctorPageRouteProps {
  Component: ComponentType<{ doctor: DoctorProfileData }>;
}

function DoctorPageRoute({
  Component,
}: DoctorPageRouteProps) {
  const [doctor, setDoctor] =
  useState<DoctorProfileData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    getDoctorProfile()
      .then((response) => {
        setDoctor(response.data);
      })
      .catch((error) => {
        console.error(
          "Failed to load doctor profile:",
          error
        );

        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-500">
          Loading doctor information...
        </p>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <div className="rounded-xl bg-white p-8 text-center shadow">
          <h2 className="text-xl font-bold text-red-600">
            Unable to load doctor information
          </h2>

          <p className="mt-2 text-gray-500">
            Please login again.
          </p>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Login Again
          </button>
        </div>
      </div>
    );
  }

  return <Component doctor={doctor} />;
}

// ----------------------------------------------------
// Main Routes
// ----------------------------------------------------

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =========================
            PUBLIC PAGES
        ========================= */}

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* Public 15-Minute Emergency Access View */}
        <Route
          path="/emergency-access/:token"
          element={<EmergencyAccessView />}
        />


        {/* =========================
            PATIENT PAGES
        ========================= */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["Patient"]}
            />
          }
        >

          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={<PatientDashboard />}
          />

          {/* Emergency Assistance */}
          <Route
            path="/emergency-assistance"
            element={
              <PatientPageRoute
                Component={EmergencyAssistance}
              />
            }
          />

          {/* Profile */}
          <Route
            path="/profile"
            element={<PatientProfile />}
          />

          {/* Medical Records */}
          <Route
            path="/medical-records"
            element={<MedicalRecords />}
          />

          {/* Prescriptions */}
          <Route
            path="/prescriptions"
            element={
              <PatientPageRoute
                Component={Prescriptions}
              />
            }
          />

          {/* Lab Reports */}
          <Route
            path="/lab-reports"
            element={
              <PatientPageRoute
                Component={LabReports}
              />
            }
          />

          {/* AI Summary */}
          <Route
            path="/ai-summary"
            element={
              <PatientPageRoute
                Component={AISummary}
              />
            }
          />

          {/* Health Trends */}
          <Route
            path="/health-trends"
            element={
              <PatientPageRoute
                Component={HealthTrends}
              />
            }
          />

          {/* Medical Timeline */}
          <Route
            path="/medical-timeline"
            element={
              <PatientPageRoute
                Component={MedicalTimeline}
              />
            }
          />

          {/* Search Records */}
          <Route
            path="/search-records"
            element={
              <PatientPageRoute
                Component={SearchRecords}
              />
            }
          />

          {/* Notifications */}
          <Route
            path="/notifications"
            element={
              <PatientPageRoute
                Component={Notifications}
              />
            }
          />

          {/* Appointments */}
          <Route
            path="/appointments"
            element={
              <PatientPageRoute
                Component={PatientAppointments}
              />
            }
          />

          {/* Settings */}
          <Route
            path="/settings"
            element={
              <PatientPageRoute
                Component={Settings}
              />
            }
          />

          {/* Help */}
          <Route
            path="/help"
            element={
              <PatientPageRoute
                Component={Help}
              />
            }
          />

        </Route>


        {/* =========================
            DOCTOR PAGES
        ========================= */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["Doctor"]}
            />
          }
        >

          {/* Doctor Dashboard */}
          <Route
            path="/doctor-dashboard"
            element={<DoctorDashboard />}
          />

          {/* Doctor Profile */}
          <Route
            path="/doctor/profile"
            element={<DoctorProfile />}
          />

          {/* Patients */}
          <Route
            path="/doctor/patients"
            element={<DoctorPatients />}
          />

          {/* Patient Details */}
          <Route
            path="/doctor/patients/:id"
            element={<DoctorPatientDetails />}
          />

          {/* Patient Health Trends */}
          <Route
            path="/doctor/patients/:id/trends"
            element={<DoctorPatientHealthTrends />}
          />

          {/* Medical Records */}
          <Route
            path="/doctor/medical-records"
            element={<DoctorMedicalRecords />}
          />

          {/* Doctor Appointments */}
          <Route
            path="/doctor/appointments"
            element={<DoctorAppointments />}
          />

          {/* Notifications */}
          <Route
            path="/doctor/notifications"
            element={<DoctorNotifications />} />

          {/* Settings */}
          <Route path="/doctor/settings" element={ <DoctorPageRoute Component={DoctorSettings} /> } />

          {/* Help */}
          <Route path="/doctor/help" element={ <DoctorPageRoute Component={DoctorHelp} /> } />

        </Route>

        {/* =========================
            HOSPITAL PAGES
        ========================= */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["Hospital"]}
            />
          }
        >
          <Route path="/hospital-dashboard" element={<HospitalDashboard />} />
          <Route path="/hospital/profile" element={<HospitalProfile />} />
          <Route path="/hospital/departments" element={<HospitalDepartments />} />
          <Route path="/hospital/doctors" element={<HospitalDoctors />} />
          <Route path="/hospital/patients" element={<HospitalPatients />} />
          <Route path="/hospital/appointments" element={<HospitalAppointments />} />
          <Route path="/hospital/medical-records" element={<HospitalMedicalRecords />} />
          <Route path="/hospital/lab" element={<HospitalLab />} />
          <Route path="/hospital/reports" element={<HospitalReports />} />
          <Route path="/hospital/beds" element={<HospitalBeds />} />
          <Route path="/hospital/pharmacy" element={<HospitalPharmacy />} />
          <Route path="/hospital/notifications" element={<HospitalNotifications />} />
          <Route path="/hospital/settings" element={<HospitalSettings />} />
          <Route path="/hospital/help" element={<HospitalHelp />} />
        </Route>


        {/* =========================
            EMERGENCY DISPATCHER PAGES
        ========================= */}

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["EmergencyDispatcher", "Hospital"]}
            />
          }
        >
          <Route
            path="/emergency-control-room"
            element={<EmergencyControlRoom />}
          />
        </Route>


        {/* =========================
            UNKNOWN URL
        ========================= */}

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
