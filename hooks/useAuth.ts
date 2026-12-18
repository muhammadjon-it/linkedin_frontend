// Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { getCurrentUser, login, register } from "@/api/auth";
import { useAuthStore } from "@/store/authStore";
import type { AuthResponse } from "@/types/auth";

export const currentUserKey = ["auth", "me"];

// Session
async function saveSession(data: AuthResponse, queryClient: QueryClient) {
  await queryClient.cancelQueries({ queryKey: currentUserKey });

  const { setToken, setUser } = useAuthStore.getState();
  setToken(data.token);
  setUser(data.user);
  queryClient.setQueryData(currentUserKey, data.user);
}

// Query
export function useCurrentUser() {
  const token = useAuthStore((state) => state.token);
  const isReady = useAuthStore((state) => state.isReady);

  return useQuery({
    queryKey: currentUserKey,
    queryFn: ({ signal }) => getCurrentUser(signal),
    enabled: isReady && Boolean(token),
  });
}

// Login
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => saveSession(data, queryClient),
  });
}

// Register
export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: register,
    onSuccess: (data) => saveSession(data, queryClient),
  });
}

// Logout
export function useLogout() {
  const queryClient = useQueryClient();
  const logout = useAuthStore((state) => state.logout);

  return function handleLogout() {
    logout();
    queryClient.clear();
  };
}
