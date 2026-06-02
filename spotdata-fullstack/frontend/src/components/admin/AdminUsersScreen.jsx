import { Fragment, useEffect, useMemo, useState } from "react";
import { adminService } from "../../services";
import { extractErrorMessage } from "../../helpers/errors.js";
import { useAuth } from "../../auth/AuthContext.jsx";
import { ROLES, isAdmin, roleLabel } from "../../helpers/roles.js";
import { PageLoader } from "../feedback/PageLoader.jsx";

const ROLE_OPTIONS = [ROLES.ADMIN, ROLES.EDITOR, ROLES.VIEWER];

export function AdminUsersScreen({ toast }) {
  const { user: currentUser } = useAuth();
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded]   = useState(false);
  const [savingIds, setSavingIds] = useState(() => new Set());
  const [query, setQuery]     = useState("");

  // category-link management
  const [categories, setCategories] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [linksByUser, setLinksByUser] = useState({}); // userId -> Set(categoryId)
  const [linksLoading, setLinksLoading] = useState(false);
  const [linkSaving, setLinkSaving] = useState(() => new Set()); // "userId:catId"

  const load = async () => {
    setLoading(true);
    try {
      const [usersData, catsData] = await Promise.all([
        adminService.listUsers(),
        adminService.listCategories(),
      ]);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setCategories(Array.isArray(catsData) ? catsData : []);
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

  const handleActiveToggle = async (u) => {
    const next = !u.is_active;
    patchUser(u.id, { is_active: next });
    setSaving(u.id, true);
    try {
      const updated = await adminService.setActive(u.id, next);
      patchUser(u.id, updated);
      toast(`${u.name} ${next ? "ativado" : "desativado"}.`, "success");
    } catch (e) {
      patchUser(u.id, { is_active: !next });
      toast(extractErrorMessage(e, "Não foi possível atualizar o status."), "error");
    } finally {
      setSaving(u.id, false);
    }
  };

  const toggleExpand = async (u) => {
    if (expandedId === u.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(u.id);
    if (linksByUser[u.id]) return; // already loaded
    setLinksLoading(true);
    try {
      const linked = await adminService.userCategories(u.id);
      const ids = new Set((Array.isArray(linked) ? linked : []).map((c) => c.id));
      setLinksByUser((prev) => ({ ...prev, [u.id]: ids }));
    } catch (e) {
      toast(extractErrorMessage(e, "Não foi possível carregar as categorias do usuário."), "error");
    } finally {
      setLinksLoading(false);
    }
  };

  const setLinkSavingKey = (key, on) => {
    setLinkSaving((prev) => {
      const next = new Set(prev);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const toggleLink = async (u, cat) => {
    const key = `${u.id}:${cat.id}`;
    const current = linksByUser[u.id] ?? new Set();
    const isLinked = current.has(cat.id);

    // optimistic
    setLinksByUser((prev) => {
      const next = new Set(prev[u.id] ?? []);
      if (isLinked) next.delete(cat.id);
      else next.add(cat.id);
      return { ...prev, [u.id]: next };
    });
    setLinkSavingKey(key, true);
    try {
      if (isLinked) {
        await adminService.unlinkCategory(u.id, cat.id);
        toast(`"${cat.name}" desvinculada de ${u.name}.`, "success");
      } else {
        await adminService.linkCategory(u.id, cat.id);
        toast(`"${cat.name}" vinculada a ${u.name}.`, "success");
      }
    } catch (e) {
      // rollback
      setLinksByUser((prev) => {
        const next = new Set(prev[u.id] ?? []);
        if (isLinked) next.add(cat.id);
        else next.delete(cat.id);
        return { ...prev, [u.id]: next };
      });
      toast(extractErrorMessage(e, "Não foi possível atualizar o vínculo."), "error");
    } finally {
      setLinkSavingKey(key, false);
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
                  <th>Status</th>
                  <th>Categorias</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const isSelf    = u.id === currentUser?.id;
                  const saving    = savingIds.has(u.id);
                  const expanded  = expandedId === u.id;
                  const linkedIds = linksByUser[u.id];
                  const userIsAdmin = isAdmin(u.role);
                  return (
                    <Fragment key={u.id}>
                      <tr
                        className={u.is_active ? "" : "admin-row--inactive"}
                      >
                        <td>
                          <span className="admin-user-name">{u.name}</span>
                          {isSelf && <span className="admin-badge">você</span>}
                        </td>
                        <td className="admin-user-email">{u.email}</td>
                        <td>
                          <select
                            className="admin-role-select"
                            value={u.role}
                            disabled={isSelf || saving}
                            title={
                              isSelf
                                ? "Você não pode alterar seu próprio papel."
                                : undefined
                            }
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                          >
                            {ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {roleLabel(r)}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`admin-status-btn ${
                              u.is_active
                                ? "admin-status-btn--on"
                                : "admin-status-btn--off"
                            }`}
                            disabled={isSelf || saving}
                            title={
                              isSelf
                                ? "Você não pode desativar a si mesmo."
                                : undefined
                            }
                            onClick={() => handleActiveToggle(u)}
                          >
                            {saving ? (
                              <span className="spinner" />
                            ) : u.is_active ? (
                              "Ativo"
                            ) : (
                              "Inativo"
                            )}
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`admin-link-btn ${expanded ? "admin-link-btn--active" : ""}`}
                            onClick={() => toggleExpand(u)}
                          >
                            {expanded ? "Fechar ▲" : "Gerenciar ▼"}
                          </button>
                        </td>
                      </tr>
                      {expanded && (
                        <tr className="admin-subrow">
                          <td colSpan={5}>
                            <div className="admin-cats-panel">
                              {userIsAdmin && (
                                <p className="admin-cats-note">
                                  Administradores têm acesso a todas as categorias automaticamente.
                                </p>
                              )}
                              {linksLoading && !linkedIds ? (
                                <span className="admin-cats-loading">
                                  <span className="spinner" /> Carregando vínculos…
                                </span>
                              ) : categories.length === 0 ? (
                                <p className="admin-cats-note">
                                  Nenhuma categoria criada ainda.
                                </p>
                              ) : (
                                <div className="admin-cats-chips">
                                  {categories.map((cat) => {
                                    const linked = linkedIds?.has(cat.id);
                                    const key = `${u.id}:${cat.id}`;
                                    const chipSaving = linkSaving.has(key);
                                    return (
                                      <button
                                        key={cat.id}
                                        type="button"
                                        className={`admin-chip ${linked ? "admin-chip--on" : ""}`}
                                        disabled={chipSaving}
                                        onClick={() => toggleLink(u, cat)}
                                      >
                                        {chipSaving ? (
                                          <span className="spinner" />
                                        ) : (
                                          <span className="admin-chip-mark">
                                            {linked ? "✓" : "＋"}
                                          </span>
                                        )}
                                        <span>{cat.name}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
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
