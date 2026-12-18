// Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getNotifications, markAllAsRead } from "@/api/notifications";
import { useAuthStore } from "@/store/authStore";

// Get notifications (refresh every 10 seconds)
export function useNotifications() {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["notifications", userId],
    queryFn: getNotifications,
    enabled: Boolean(userId),
    refetchInterval: 10000,
  });
}

// Mark all as read
export function useMarkAllAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}