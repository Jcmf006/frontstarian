import { Routes, Route, Navigate } from "react-router-dom";
import { LoginRoute } from "./auth/LoginRoute.jsx";
import { RegisterRoute } from "./auth/RegisterRoute.jsx";
import { RequireAuth } from "./auth/RequireAuth.jsx";
import { ChatApp } from "./ChatApp.jsx";
import "./App.css";

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<LoginRoute />} />
      <Route path="/register" element={<RegisterRoute />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <ChatApp />
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
