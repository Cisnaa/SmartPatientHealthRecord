import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";
import PatientDashboard from "../pages/PatientDashboard";
import PatientProfile from "../pages/PatientProfile";
import MedicalRecords from "../pages/MedicalRecords";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute allowedRoles={["Patient"]} />}>
          <Route path="/dashboard" element={<PatientDashboard />} />
          <Route path="/profile" element={<PatientProfile />} />
          <Route path="/medical-records" element={<MedicalRecords />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
