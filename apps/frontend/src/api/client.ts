import axios from "axios";
import { useAuthStore } from "../store/auth.store";
import { getLang } from "../i18n";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3001",
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  // Сервер учитывает язык при формировании сообщений (письма, ошибки, Telegram).
  config.headers.set("Accept-Language", getLang());
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);
