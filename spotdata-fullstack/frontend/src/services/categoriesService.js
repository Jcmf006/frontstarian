import api from "./api.js";

export const categoriesService = {
  // Every authenticated user can access every category, so this returns all of them.
  async list() {
    const { data } = await api.get("/categories");

    return data;
  },
};
