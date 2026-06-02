// Mirrors the backend UserRole enum (src/enums/user_role.py).
export const ROLES = {
  ADMIN: "admin",
  EDITOR: "editor",
  VIEWER: "viewer",
};

export function isAdmin(role) {
  return role === ROLES.ADMIN;
}

// Admins and editors may ingest documents; viewers are read-only.
export function canUpload(role) {
  return role === ROLES.ADMIN || role === ROLES.EDITOR;
}

export function hasAnyRole(role, allowed) {
  return Array.isArray(allowed) && allowed.includes(role);
}

// Editors and admins manage documents (upload/delete); viewers are read-only.
// Mirrors the backend: delete has no explicit role guard but viewers hold no
// category access, so the API would reject their mutations anyway.
export function canManageDocuments(role) {
  return canUpload(role);
}

const ROLE_LABELS = {
  [ROLES.ADMIN]: "Administrador",
  [ROLES.EDITOR]: "Editor",
  [ROLES.VIEWER]: "Visualizador",
};

// Human-friendly PT-BR label for the role assigned by the admin in the backend.
export function roleLabel(role) {
  return ROLE_LABELS[role] ?? role ?? "";
}
