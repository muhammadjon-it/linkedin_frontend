// Imports
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getConversations, getMessages, sendMessage } from "@/api/messages";
import { useAuthStore } from "@/store/authStore";

// Conversations
export function useConversations(poll = true) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["conversations", userId],
    queryFn: ({ signal }) => getConversations(signal),
    enabled: poll && Boolean(userId),
    refetchInterval: poll ? 5000 : false,
    refetchIntervalInBackground: false,
  });
}

function canMarkRead() {
  return document.visibilityState === "visible" && document.hasFocus();
}

// Messages
export function useChatMessages(otherUserId: string) {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();

  // Visibility
  useEffect(() => {
    if (!userId || !otherUserId) return;

    function cancelWhenInactive() {
      if (!canMarkRead()) {
        void queryClient.cancelQueries({
          queryKey: ["messages", userId, otherUserId],
          exact: true,
        });
      }
    }

    document.addEventListener("visibilitychange", cancelWhenInactive);
    window.addEventListener("blur", cancelWhenInactive);
    return () => {
      document.removeEventListener("visibilitychange", cancelWhenInactive);
      window.removeEventListener("blur", cancelWhenInactive);
    };
  }, [userId, otherUserId, queryClient]);

  return useQuery({
    queryKey: ["messages", userId, otherUserId],
    queryFn: async ({ signal }) => {
      const result = await getMessages(otherUserId, canMarkRead(), signal);
      if (result.readChanged) {
        void queryClient.invalidateQueries({ queryKey: ["conversations", userId], exact: true });
        void queryClient.invalidateQueries({ queryKey: ["notifications", userId], exact: true });
      }
      return result.messages;
    },
    enabled: Boolean(userId && otherUserId),
    refetchInterval: 3000,
    refetchIntervalInBackground: false,
  });
}

// Send
export function useSendMessage(otherUserId: string) {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => sendMessage(otherUserId, text),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["messages", userId, otherUserId], exact: true });
      void queryClient.invalidateQueries({ queryKey: ["conversations", userId], exact: true });
    },
  });
}
