import api from "./api.js";

// Wraps the backend /admin/* endpoints (all guarded by require_admin).
export const adminService = {
  // All users with their role and active status.
  async listUsers() {
    const { data } = await api.get("/admin/users");

    return data;
  },

  // Change a user's role: "admin" | "editor" | "viewer".
  async setRole(userId, role) {
    const { data } = await api.patch(`/admin/users/${userId}/role`, { role });

    return data;
  },

  // Activate or deactivate a user.
  async setActive(userId, isActive) {
    const { data } = await api.patch(`/admin/users/${userId}/active`, {
      is_active: isActive,
    });

    return data;
  },

  // --- categories ---
  async listCategories() {
    const { data } = await api.get("/admin/categories");

    return data;
  },

  // Backend normalizes the name (UPPERCASE, spaces -> '_') and derives the slug.
  async createCategory(name) {
    const { data } = await api.post("/admin/categories", { name });

    return data;
  },

  async renameCategory(categoryId, name) {
    const { data } = await api.patch(`/admin/categories/${categoryId}`, { name });

    return data;
  },

  async deleteCategory(categoryId) {
    const { data } = await api.delete(`/admin/categories/${categoryId}`);

    return data;
  },

  // --- user <-> category links ---
  async userCategories(userId) {
    const { data } = await api.get(`/admin/users/${userId}/categories`);

    return data;
  },

  async linkCategory(userId, categoryId) {
    const { data } = await api.post(`/admin/users/${userId}/categories`, {
      category_id: categoryId,
    });

    return data;
  },

  async unlinkCategory(userId, categoryId) {
    const { data } = await api.delete(
      `/admin/users/${userId}/categories/${categoryId}`,
    );

    return data;
  },
};
