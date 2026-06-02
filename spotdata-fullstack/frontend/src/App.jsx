import { Routes, Route, Navigate } from "react-router-dom";
import { LoginRoute } from "./auth/LoginRoute.jsx";
import { RegisterRoute } from "./auth/RegisterRoute.jsx";
import { ForgotPasswordRoute } from "./auth/ForgotPasswordRoute.jsx";
import { RequireAuth } from "./auth/RequireAuth.jsx";
import { RequireRole } from "./auth/RequireRole.jsx";
import { AppLayout } from "./components/layout/AppLayout.jsx";
import { ChatApp } from "./ChatApp.jsx";
import { FilesRoute } from "./files/FilesRoute.jsx";
import { UploadRoute } from "./files/UploadRoute.jsx";
import { ROLES } from "./helpers/roles.js";
import "./App.css";

export default function App() {
  return (
    <Routes>
      <Route path="/login"           element={<LoginRoute />} />
      <Route path="/register"        element={<RegisterRoute />} />
      <Route path="/forgot-password" element={<ForgotPasswordRoute />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/"       element={<ChatApp />} />
        <Route path="/files"  element={<FilesRoute />} />
        <Route
          path="/upload"
          element={
            <RequireRole roles={[ROLES.EDITOR, ROLES.ADMIN]} redirectTo="/files">
              <UploadRoute />
            </RequireRole>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
