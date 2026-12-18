// Imports
import axios from "axios";
import { useAuthStore } from "@/store/authStore";

// Config
const baseURL = process.env.NEXT_PUBLIC_API_URL;
const api = axios.create({ baseURL, allowAbsoluteUrls: false });

// Token
api.interceptors.request.use((config) => {
  if (!baseURL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const { token } = useAuthStore.getState();
  const isPublic = config.url === "/auth/login" || config.url === "/auth/register";

  if (token && !isPublic) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }

  return config;
});

// Unauthorized
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const { token, logout } = useAuthStore.getState();
      const authorization = error.config?.headers.get("Authorization");

      if (token && authorization === `Bearer ${token}`) {
        logout();
      }
    }

    return Promise.reject(error);
  },
);

// Errors
export function getApiError(error: unknown) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    if (!error.response) {
      return "Unable to reach the server. Please try again.";
    }

    const message = error.response.data?.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }

    return "Your request could not be completed. Please try again.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

export default api;
