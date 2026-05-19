import axios from "axios";
import { clearToken, getToken } from "../helpers/auth.js";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use(
  config => {
    const token = getToken();
    if (token)
      config.headers["Authorization"] = `Bearer ${token}`;

    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    if (error.response && error.response.status === 401) {
      const hasAuthHeader = !!error.config?.headers?.Authorization;

      if (hasAuthHeader) {
        clearToken();
        window.dispatchEvent(new CustomEvent("spotdata:unauthorized"));
      }
    }

    return Promise.reject(error);
  },
);

export default api;
