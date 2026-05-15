import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import StartPage from "../pages/StartPage";
import ReviewPage from "../pages/ReviewPage";
import LoginPage from "../pages/LoginPage";

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const session = localStorage.getItem("current_session");
  if (!session) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/start" element={<ProtectedRoute><StartPage /></ProtectedRoute>} />
        <Route path="/review" element={<ProtectedRoute><ReviewPage /></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
