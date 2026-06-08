import { useEffect, useMemo, useState } from "react";
import { adminService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { ROLES, roleLabel } from "../../helpers/roles.js";
import { PageLoader } from "../feedback/PageLoader.jsx";
import { Select } from "../ui/Select.jsx";

const ROLE_OPTIONS = [ROLES.ADMIN, ROLES.EDITOR, ROLES.VIEWER].map((r) => ({
  value: r,
  label: roleLabel(r),
}));

export function AdminUsersScreen({ toast }) {
  const { user: currentUser } = useAuth();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded]   = useState(false);
  const [savingIds, setSavingIds] = useState(() => new Set());
  const [query, setQuery]     = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const usersData = await adminService.listUsers();
      setUsers(Array.isArray(usersData) ? usersData : []);
      setLoaded(true);
    } catch (e) {
      toast(extractErrorMessage(e, "Não foi possível carregar os usuários."), "error");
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

  // Optimistic update: apply immediately, roll back on failure.
  const patchUser = (id, patch) =>
    setUsers((list) => list.map((u) => (u.id === id ? { ...u, ...patch } : u)));

  const handleRoleChange = async (u, role) => {
    if (role === u.role) return;
    const previous = u.role;
    patchUser(u.id, { role });
    setSaving(u.id, true);
    try {
      const updated = await adminService.setRole(u.id, role);
      patchUser(u.id, updated);
      toast(`Papel de ${u.name} alterado para ${roleLabel(role)}.`, "success");
    } catch (e) {
      patchUser(u.id, { role: previous });
      toast(extractErrorMessage(e, "Não foi possível alterar o papel."), "error");
    } finally {
      setSaving(u.id, false);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q),
    );
  }, [users, query]);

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
        <input
          type="text"
          className="admin-search"
          placeholder="Buscar por nome ou email…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="admin-count">
          {filtered.length} {filtered.length === 1 ? "usuário" : "usuários"}
        </span>
      </div>

      <div className="admin-users">
        {!loaded && loading ? (
          <PageLoader label="Carregando usuários…" />
        ) : loaded && filtered.length === 0 ? (
          <div className="files-empty">
            <div className="files-empty-icon">👥</div>
            <div className="files-empty-title">
              {users.length === 0 ? "Nenhum usuário" : "Nenhum resultado"}
            </div>
            <div className="files-empty-hint">
              {users.length === 0
                ? "Os usuários cadastrados aparecerão aqui."
                : "Ajuste a busca para encontrar usuários."}
            </div>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Usuário</th>
                  <th>Email</th>
                  <th>Papel</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  const saving = savingIds.has(u.id);
                  return (
                    <tr key={u.id}>
                      <td>
                        <span className="admin-user-name">{u.name}</span>
                        {isSelf && <span className="admin-badge">você</span>}
                      </td>
                      <td className="admin-user-email">{u.email}</td>
                      <td>
                        <Select
                          size="sm"
                          options={ROLE_OPTIONS}
                          value={u.role}
                          onChange={(role) => handleRoleChange(u, role)}
                          disabled={isSelf || saving}
                          ariaLabel={`Papel de ${u.name}`}
                          title={
                            isSelf
                              ? "Você não pode alterar seu próprio papel."
                              : undefined
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
