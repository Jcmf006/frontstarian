import { useLayout } from "../components/layout/AppLayout.jsx";
import { Topbar } from "../components/layout/Topbar.jsx";
import { AdminUsersScreen } from "../components/admin/AdminUsersScreen.jsx";

export function AdminUsersRoute() {
  const { toast, setSidebarOpen } = useLayout();

  return (
    <>
      <Topbar
        title="Gestão de usuários"
        onToggleSidebar={() => setSidebarOpen((p) => !p)}
      />
      <div className="page-content">
        <AdminUsersScreen toast={toast} />
      </div>
    </>
  );
}
