import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CADashboardPage from "./pages/CADashboardPage";
import ClientDashboardPage from "./pages/ClientDashboardPage";
import ClientDetailPage from "./pages/ClientDetailPage";
import { getStoredUser } from "./services/auth";

function App() {
  const user = getStoredUser();

  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/ca/dashboard"
          element={
            <ProtectedRoute allowedRoles={["CA"]}>
              <CADashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ca/client/:clientId"
          element={
            <ProtectedRoute allowedRoles={["CA"]}>
              <ClientDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/dashboard"
          element={
            <ProtectedRoute allowedRoles={["CLIENT"]}>
              <ClientDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={
            <Navigate
              replace
              to={
                user?.role === "CA"
                  ? "/ca/dashboard"
                  : user?.role === "CLIENT"
                    ? "/client/dashboard"
                    : "/"
              }
            />
          }
        />
      </Routes>
    </div>
  );
}

export default App;
