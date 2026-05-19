import api from "./api.js";

export const authService = {
  async register(payload) {
    const { name, email, password, role = "user" } = payload;
    const { data } = await api.post("/auth/register", { name, email, password, role });

    return data;
  },

  async login(payload) {
    const { email, password } = payload;
    const { data } = await api.post("/auth/login", { email, password });

    return data;
  },

  async me() {
    const { data } = await api.get("/auth/me");

    return data;
  },
};
