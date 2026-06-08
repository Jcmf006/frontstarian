import { useEffect, useState } from "react";
import { adminService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";
import { useConfirm } from "../feedback/ConfirmDialog.jsx";
import { PageLoader } from "../feedback/PageLoader.jsx";

// Rows per page in the categories table.
const PAGE_SIZE = 10;

export function AdminCategoriesScreen({ toast }) {
  const confirm = useConfirm();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(false);
  const [loaded, setLoaded]         = useState(false);
  const [newName, setNewName]       = useState("");
  const [creating, setCreating]     = useState(false);
  const [editingId, setEditingId]   = useState(null);
  const [editName, setEditName]     = useState("");
  const [savingIds, setSavingIds]   = useState(() => new Set());
  const [page, setPage]             = useState(1);

  // Clamp instead of storing: deletions can leave `page` past the last page.
  const totalPages  = Math.max(1, Math.ceil(categories.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems   = categories.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const load = async () => {
    setLoading(true);
    try {
      const data = await adminService.listCategories();
      setCategories(Array.isArray(data) ? data : []);
      setLoaded(true);
    } catch (e) {
      toast(extractErrorMessage(e, "Não foi possível carregar as categorias."), "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const setSaving = (id, on) => {
    setSavingIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name || creating) return;
    setCreating(true);
    try {
      await adminService.createCategory(name);
      toast(`Categoria "${name}" criada.`, "success");
      setNewName("");
      await load();
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível criar a categoria."), "error");
    } finally {
      setCreating(false);
    }
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
  };

  const submitEdit = async (cat) => {
    const name = editName.trim();
    if (!name || name === cat.name) {
      cancelEdit();
      return;
    }
    setSaving(cat.id, true);
    try {
      const updated = await adminService.renameCategory(cat.id, name);
      setCategories((list) =>
        list.map((c) => (c.id === cat.id ? { ...c, ...updated } : c)),
      );
      toast("Categoria renomeada.", "success");
      cancelEdit();
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível renomear a categoria."), "error");
    } finally {
      setSaving(cat.id, false);
    }
  };

  const handleDelete = async (cat) => {
    const ok = await confirm({
      title:        "Excluir categoria",
      message:      `Tem certeza que deseja excluir a categoria "${cat.name}"? Documentos e vínculos associados podem ser afetados.`,
      confirmLabel: "Excluir",
      cancelLabel:  "Cancelar",
      variant:      "danger",
    });
    if (!ok) return;
    setSaving(cat.id, true);
    try {
      await adminService.deleteCategory(cat.id);
      setCategories((list) => list.filter((c) => c.id !== cat.id));
      toast(`Categoria "${cat.name}" excluída.`, "success");
    } catch (err) {
      toast(extractErrorMessage(err, "Não foi possível excluir a categoria."), "error");
    } finally {
      setSaving(cat.id, false);
    }
  };

  return (
    <>
      <div className="files-toolbar">
        <button
          className="files-action-btn files-action-btn--icon"
          onClick={load}
          disabled={loading}
          aria-label="Atualizar"
          title="Atualizar"
        >
          {loading ? <span className="spinner" /> : "↻"}
        </button>
        <form className="admin-create-form" onSubmit={handleCreate}>
          <input
            type="text"
            className="admin-search"
            placeholder="Nome da nova categoria…"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={120}
            disabled={creating}
          />
          <button
            type="submit"
            className="files-action-btn"
            disabled={!newName.trim() || creating}
          >
            {creating ? <span className="spinner" /> : <span>＋</span>}
            <span>Criar categoria</span>
          </button>
        </form>
        <span className="admin-count">
          {categories.length} {categories.length === 1 ? "categoria" : "categorias"}
        </span>
      </div>

      <div className="admin-users">
        {!loaded && loading ? (
          <PageLoader label="Carregando categorias…" />
        ) : loaded && categories.length === 0 ? (
          <div className="files-empty">
            <div className="files-empty-icon">🏷️</div>
            <div className="files-empty-title">Nenhuma categoria</div>
            <div className="files-empty-hint">
              Crie a primeira categoria no campo acima.
            </div>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Slug</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((cat) => {
                  const saving    = savingIds.has(cat.id);
                  const isEditing = editingId === cat.id;
                  return (
                    <tr key={cat.id}>
                      <td>
                        {isEditing ? (
                          <input
                            autoFocus
                            type="text"
                            className="admin-role-select admin-edit-input"
                            value={editName}
                            maxLength={120}
                            disabled={saving}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") submitEdit(cat);
                              if (e.key === "Escape") cancelEdit();
                            }}
                          />
                        ) : (
                          <span className="admin-user-name">{cat.name}</span>
                        )}
                      </td>
                      <td className="admin-user-email">{cat.slug}</td>
                      <td>
                        <div className="admin-actions">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="admin-link-btn"
                                disabled={saving || !editName.trim()}
                                onClick={() => submitEdit(cat)}
                              >
                                {saving ? <span className="spinner" /> : "Salvar"}
                              </button>
                              <button
                                type="button"
                                className="admin-link-btn admin-link-btn--muted"
                                disabled={saving}
                                onClick={cancelEdit}
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="admin-link-btn"
                                disabled={saving}
                                onClick={() => startEdit(cat)}
                              >
                                Renomear
                              </button>
                              <button
                                type="button"
                                className="admin-link-btn admin-link-btn--danger"
                                disabled={saving}
                                onClick={() => handleDelete(cat)}
                              >
                                {saving ? <span className="spinner" /> : "Excluir"}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div className="admin-pager">
                <button
                  type="button"
                  className="admin-pager-btn"
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                >
                  ‹ Anterior
                </button>
                <span className="admin-pager-info">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  type="button"
                  className="admin-pager-btn"
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  Próxima ›
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
