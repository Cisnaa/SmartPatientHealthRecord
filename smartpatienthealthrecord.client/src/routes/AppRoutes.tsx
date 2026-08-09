import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";

import PatientDashboard from "../pages/PatientDashboard";
import PatientProfile from "../pages/PatientProfile";
import MedicalRecords from "../pages/MedicalRecords";

import DoctorDashboard from "../pages/DoctorDashboard";
import DoctorProfile from "../pages/DoctorProfile";
import DoctorPatients from "../pages/DoctorPatients";
import DoctorPatientDetails from "../pages/DoctorPatientDetails";

import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Pages */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Patient Pages */}
        <Route element={<ProtectedRoute allowedRoles={["Patient"]} />}>
          <Route
            path="/dashboard"
            element={<PatientDashboard />}
          />

          <Route
            path="/profile"
            element={<PatientProfile />}
          />

          <Route
            path="/medical-records"
            element={<MedicalRecords />}
          />
        </Route>

        {/* Doctor Pages */}
        <Route element={<ProtectedRoute allowedRoles={["Doctor"]} />}>
          <Route
            path="/doctor-dashboard"
            element={<DoctorDashboard />}
          />

          <Route
            path="/doctor/profile"
            element={<DoctorProfile />}
          />

          <Route
            path="/doctor/patients"
            element={<DoctorPatients />}
          />

          <Route
            path="/doctor/patients/:id"
            element={<DoctorPatientDetails />}
          />
        </Route>

        {/* Unknown URL */}
        <Route
          path="*"
          element={<Login />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;