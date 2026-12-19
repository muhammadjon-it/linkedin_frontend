// Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  acceptConnectionRequest,
  declineConnectionRequest,
  getConnectionRequests,
  getConnectionStatus,
  getConnections,
  removeConnection,
  sendConnectionRequest,
} from "@/api/connections";
import { getSuggestions } from "@/api/users";
import { useAuthStore } from "@/store/authStore";

// Query
export function useSuggestions(enabled = true) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["users", "suggestions", userId],
    queryFn: ({ signal }) => getSuggestions(signal),
    enabled: enabled && Boolean(userId),
  });
}

export function useConnections(enabled = true) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["connections", userId, "accepted"],
    queryFn: ({ signal }) => getConnections(signal),
    enabled: enabled && Boolean(userId),
  });
}

export function useConnectionRequests(enabled = true) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["connections", userId, "incoming"],
    queryFn: ({ signal }) => getConnectionRequests(signal),
    enabled: enabled && Boolean(userId),
  });
}

export function useConnectionStatus(profileId: string) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["connections", userId, "status", profileId],
    queryFn: ({ signal }) => getConnectionStatus(profileId, signal),
    enabled: Boolean(userId && profileId),
  });
}

// Refresh
function useRefreshNetwork() {
  const queryClient = useQueryClient();

  return async function refreshNetwork() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["connections"] }),
      queryClient.invalidateQueries({ queryKey: ["users", "suggestions"] }),
      queryClient.invalidateQueries({ queryKey: ["users", "search"] }),
      queryClient.invalidateQueries({ queryKey: ["conversations"] }),
    ]);
  };
}

// Mutation
export function useSendRequest() {
  const refreshNetwork = useRefreshNetwork();

  return useMutation({
    mutationFn: sendConnectionRequest,
    onSuccess: refreshNetwork,
  });
}

export function useRespondToRequest() {
  const refreshNetwork = useRefreshNetwork();

  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: "accept" | "decline" }) => {
      if (action === "accept") {
        return acceptConnectionRequest(id);
      }

      return declineConnectionRequest(id);
    },
    onSuccess: refreshNetwork,
  });
}

export function useRemoveConnection() {
  const refreshNetwork = useRefreshNetwork();

  return useMutation({
    mutationFn: removeConnection,
    onSuccess: refreshNetwork,
  });
}
