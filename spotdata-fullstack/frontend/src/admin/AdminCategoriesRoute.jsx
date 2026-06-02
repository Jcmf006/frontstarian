import { useLayout } from "../components/layout/AppLayout.jsx";
import { Topbar } from "../components/layout/Topbar.jsx";
import { AdminCategoriesScreen } from "../components/admin/AdminCategoriesScreen.jsx";

export function AdminCategoriesRoute() {
  const { toast, setSidebarOpen } = useLayout();

  return (
    <>
      <Topbar
        title="Gestão de categorias"
        onToggleSidebar={() => setSidebarOpen((p) => !p)}
      />
      <div className="page-content">
        <AdminCategoriesScreen toast={toast} />
      </div>
    </>
  );
}
