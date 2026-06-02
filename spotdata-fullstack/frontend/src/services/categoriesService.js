import api from "./api.js";

export const categoriesService = {
  // Categories the current user can access (admin: all; others: linked ones).
  async list() {
    const { data } = await api.get("/categories");

    return data;
  },
};
