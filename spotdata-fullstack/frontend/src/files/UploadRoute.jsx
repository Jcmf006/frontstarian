import { useNavigate } from "react-router-dom";
import { useLayout } from "../components/layout/AppLayout.jsx";
import { Topbar } from "../components/layout/Topbar.jsx";
import { UploadSection } from "../components/sections/UploadSection.jsx";

export function UploadRoute() {
  const navigate                             = useNavigate();
  const { toast, apiStatus, setSidebarOpen } = useLayout();

  function handleResult(_message) {
    toast("Arquivo enviado com sucesso!", "success");
    setTimeout(() => navigate("/files"), 400);
  }

  return (
    <>
      <Topbar
        title="Enviar arquivo"
        apiStatus={apiStatus}
        onToggleSidebar={() => setSidebarOpen((p) => !p)}
      />
      <div className="page-content page-content--narrow">
        <UploadSection onResult={handleResult} toast={toast} />
      </div>
    </>
  );
}
