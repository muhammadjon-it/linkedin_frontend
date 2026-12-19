// Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getNotifications, markAllAsRead, markNotificationAsRead } from "@/api/notifications";
import { useAuthStore } from "@/store/authStore";

// Polling
export function useNotifications(poll = true) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["notifications", userId],
    queryFn: ({ signal }) => getNotifications(signal),
    enabled: poll && Boolean(userId),
    refetchInterval: poll ? 5000 : false,
  });
}

// Mark all as read
export function useMarkAllAsRead() {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", userId], exact: true }),
  });
}

// Mark one as read
export function useMarkNotificationAsRead() {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications", userId], exact: true }),
  });
}
