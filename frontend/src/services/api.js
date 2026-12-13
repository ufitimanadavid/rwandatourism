
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("atr_token") ||
    sessionStorage.getItem("atr_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const uploadUrl = (file) => {
  if (!file) return "";

  const origin = API_URL.replace(/\/api\/?$/, "");
  const filename = String(file).replace(/^\/?uploads\//, "");

  return `${origin}/uploads/${filename}`;
};

export const errMsg = (e) =>
  e?.response?.data?.message || "Something went wrong. Please try again.";

export default api;
