import { Routes, Route, Navigate } from "react-router-dom";
import { LoginRoute } from "./auth/LoginRoute.jsx";
import { RegisterRoute } from "./auth/RegisterRoute.jsx";
import { RequireAuth } from "./auth/RequireAuth.jsx";
import { AppLayout } from "./components/layout/AppLayout.jsx";
import { ChatApp } from "./ChatApp.jsx";
import { FilesRoute } from "./files/FilesRoute.jsx";
import { UploadRoute } from "./files/UploadRoute.jsx";
import "./App.css";

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<LoginRoute />} />
      <Route path="/register" element={<RegisterRoute />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/"       element={<ChatApp />} />
        <Route path="/files"  element={<FilesRoute />} />
        <Route path="/upload" element={<UploadRoute />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
