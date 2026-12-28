import React, { useState } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import Head from "./components/Head";
import MalaysiaVisaLandingPage from "./components/MalaysiaVisaLandingPage";
import ClientApplicationStatus from "./pages/ClientApplicationStatus";
import TrackYourApplication from "./pages/TrackYourApplication";
import StateApplicationTracking from "./pages/StateApplicationTracking";
import LegalNotice from "./pages/LegalNotice";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminNewApplication from "./pages/admin/AdminNewApplication";
import AdminEditApplication from "./pages/admin/AdminEditApplication";
import FaqModal from "./components/FaqModal";
import Footer from "./components/Footer";
import "./styles/App.css";

function App() {
  const [isFaqOpen, setIsFaqOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return sessionStorage.getItem("adminAuthToken") ? true : false;
  });
  const [isVerificationResultView, setIsVerificationResultView] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isStatusCheckPage = location.pathname === "/online/visastatus.aspx" || location.pathname.startsWith("/track-application/");

  const handleLoginClick = () => {
    navigate("/evisa-authenticity");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleTrackClick = () => {
    navigate("/track-your-application");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAdminLoginSuccess = (token) => {
    sessionStorage.setItem("adminAuthToken", token || "authenticated");
    setIsAdminLoggedIn(true);
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem("adminAuthToken");
    setIsAdminLoggedIn(false);
    navigate("/");
  };

  return (
    <div className="app-shell" id="top">
      {!isVerificationResultView && !isStatusCheckPage && (
        <Head
          onLoginClick={handleLoginClick}
          onOpenFaq={() => setIsFaqOpen(true)}
          isAdminLoggedIn={isAdminLoggedIn}
          onAdminLogout={handleAdminLogout}
        />
      )}

      <main className="app-shell__main" role="main">
        <Routes>
          {/* 1. Home Page: Root path with no sub-path */}
          <Route
            path="/"
            element={
              <MalaysiaVisaLandingPage
                onLoginClick={handleLoginClick}
                onTrackClick={handleTrackClick}
                onOpenFaq={() => setIsFaqOpen(true)}
              />
            }
          />

          {/* Tracking page mirrors the Israel Visa application tracking page. */}
          <Route
            path="/check-visa"
            element={<TrackYourApplication />}
          />
          <Route
            path="/track-your-application"
            element={<TrackYourApplication />}
          />
          <Route
            path="/track-application/:place"
            element={<StateApplicationTracking />}
          />
          <Route
            path="/online/visastatus.aspx"
            element={<StateApplicationTracking />}
          />

          {/* Keep the existing eVISA authenticity check available from Apply eVisa. */}
          <Route
            path="/evisa-authenticity"
            element={
              <ClientApplicationStatus
                onOpenFaq={() => setIsFaqOpen(true)}
                onVerificationViewChange={setIsVerificationResultView}
              />
            }
          />

          {/* 3. Privacy Policy Page */}
          <Route
            path="/privacy-policy"
            element={<LegalNotice />}
          />
          <Route
            path="/privacy"
            element={<Navigate to="/privacy-policy" replace />}
          />

          {/* 4. Admin Portal Routes */}
          <Route
            path="/admin-login"
            element={
              <AdminLogin
                isAdminLoggedIn={isAdminLoggedIn}
                onLoginSuccess={handleAdminLoginSuccess}
                onLogout={handleAdminLogout}
              />
            }
          />
          <Route
            path="/admin"
            element={
              <AdminLogin
                isAdminLoggedIn={isAdminLoggedIn}
                onLoginSuccess={handleAdminLoginSuccess}
                onLogout={handleAdminLogout}
              />
            }
          />
          <Route
            path="/admin/new-application"
            element={
              isAdminLoggedIn ? (
                <AdminNewApplication onLogout={handleAdminLogout} />
              ) : (
                <Navigate to="/admin-login" replace />
              )
            }
          />
          <Route
            path="/admin/edit-application"
            element={
              isAdminLoggedIn ? (
                <AdminEditApplication onLogout={handleAdminLogout} />
              ) : (
                <Navigate to="/admin-login" replace />
              )
            }
          />
          <Route
            path="/new-application"
            element={<Navigate to="/admin/new-application" replace />}
          />
          <Route
            path="/edit-application"
            element={<Navigate to="/admin/edit-application" replace />}
          />

          {/* Aliases for the eVISA status checker */}
          <Route
            path="/client-application-status"
            element={<Navigate to="/evisa-authenticity" replace />}
          />
          <Route
            path="/status-check"
            element={<Navigate to="/evisa-authenticity" replace />}
          />
          <Route
            path="/evisa-status-check"
            element={<Navigate to="/evisa-authenticity" replace />}
          />

          {/* Aliases for Home */}
          <Route
            path="/home"
            element={<Navigate to="/" replace />}
          />

          {/* Catch-all */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>

      {isFaqOpen && (
        <FaqModal onClose={() => setIsFaqOpen(false)} />
      )}

      {!isVerificationResultView && !isStatusCheckPage && (
        <Footer
          onLoginClick={handleLoginClick}
          onOpenFaq={() => setIsFaqOpen(true)}
        />
      )}
    </div>
  );
}

export default App;
