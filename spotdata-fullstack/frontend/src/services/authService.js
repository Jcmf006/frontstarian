import api from "./api.js";

export const authService = {
  async register(payload) {
    // The backend assigns the role (new users are always 'viewer'); never sent here.
    const { name, email, password } = payload;
    const { data } = await api.post("/auth/register", { name, email, password });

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

  async forgotPassword({ email }) {
    const { data } = await api.post("/auth/forgot-password", { email });

    return data;
  },

  async resetPassword({ email, code, newPassword }) {
    const { data } = await api.post("/auth/reset-password", {
      email,
      code,
      new_password: newPassword,
    });

    return data;
  },
};
