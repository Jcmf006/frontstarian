import { useNavigate } from "react-router-dom";
import { useLayout } from "../components/layout/AppLayout.jsx";
import { Topbar } from "../components/layout/Topbar.jsx";
import { FilesScreen } from "../components/files/FilesScreen.jsx";

export function FilesRoute() {
  const navigate                                = useNavigate();
  const { toast, apiStatus, setSidebarOpen }    = useLayout();

  function handleAction(action) {
    if (action === "upload") navigate("/upload");
  }

  return (
    <>
      <Topbar
        title="Arquivos indexados"
        apiStatus={apiStatus}
        onToggleSidebar={() => setSidebarOpen((p) => !p)}
      />
      <div className="page-content">
        <FilesScreen onAction={handleAction} toast={toast} />
      </div>
    </>
  );
}
