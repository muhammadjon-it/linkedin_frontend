// Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getConversations, getMessages, sendMessage } from "@/api/messages";
import { useAuthStore } from "@/store/authStore";

// Conversations (refresh every 5 seconds)
export function useConversations() {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["conversations", userId],
    queryFn: getConversations,
    enabled: Boolean(userId),
    refetchInterval: 5000,
  });
}

// Messages of one chat (refresh every 3 seconds)
export function useChatMessages(otherUserId: string) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["messages", userId, otherUserId],
    queryFn: () => getMessages(otherUserId),
    enabled: Boolean(userId),
    refetchInterval: 3000,
  });
}

// Send message
export function useSendMessage(otherUserId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (text: string) => sendMessage(otherUserId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}