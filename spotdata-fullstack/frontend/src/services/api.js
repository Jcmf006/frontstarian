import axios from "axios";
import { clearToken, getToken } from "../helpers/auth.js";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});

let activeRequests = 0;

function emitLoading() {
  window.dispatchEvent(
    new CustomEvent("spotdata:loading", { detail: { count: activeRequests } }),
  );
}

function startLoading() {
  activeRequests += 1;
  emitLoading();
}

function endLoading() {
  activeRequests = Math.max(0, activeRequests - 1);
  emitLoading();
}

api.interceptors.request.use(
  config => {
    if (!config.__skipLoading) {
      config.__loadingTracked = true;
      startLoading();
    }
    const token = getToken();
    if (token)
      config.headers["Authorization"] = `Bearer ${token}`;

    return config;
  },
  error => {
    if (error?.config?.__loadingTracked) endLoading();
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  response => {
    if (response.config?.__loadingTracked) endLoading();
    return response;
  },
  error => {
    if (error?.config?.__loadingTracked) endLoading();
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
