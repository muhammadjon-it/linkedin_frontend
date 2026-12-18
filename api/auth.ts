// Imports
import api from "@/lib/axios";
import type {
  AuthResponse,
  CurrentUserResponse,
  LoginInput,
  RegisterInput,
} from "@/types/auth";

// Login
export async function login(data: LoginInput) {
  const res = await api.post<AuthResponse>("/auth/login", data);
  return res.data;
}

// Register
export async function register(data: RegisterInput) {
  const { firstName, lastName, email, password, headline } = data;
  const res = await api.post<AuthResponse>("/auth/register", {
    firstName,
    lastName,
    email,
    password,
    headline,
  });
  return res.data;
}

// Current
export async function getCurrentUser(signal?: AbortSignal) {
  const res = await api.get<CurrentUserResponse>("/auth/me", { signal });
  return res.data.user;
}
