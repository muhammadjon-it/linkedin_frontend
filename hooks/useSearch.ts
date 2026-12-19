import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteSearchHistory, getSearchHistory, saveSearchHistory, searchUsers } from "@/api/users";
import { useAuthStore } from "@/store/authStore";
import type { SearchHistoryEntry, SearchHistoryInput } from "@/types/search";

export const searchMaxLength = 200;

export function cleanSearchQuery(value: string) {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

export function searchHref(query: string) {
  return "/search?" + new URLSearchParams({ q: cleanSearchQuery(query) });
}

export function usePeopleSearch(value: string, enabled = true) {
  const userId = useAuthStore((state) => state.user?.id);
  const term = cleanSearchQuery(value).toLowerCase();
  const [debouncedTerm, setDebouncedTerm] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedTerm(term), term ? 350 : 0);
    return () => window.clearTimeout(timeout);
  }, [term]);

  const ready = Boolean(userId && term && term === debouncedTerm);
  const results = useQuery({
    queryKey: ["users", "search", userId, term],
    queryFn: ({ signal }) => searchUsers(term, signal),
    enabled: enabled && ready,
  });

  return { term, ready, results };
}

export function useSearchHistory(enabled = false) {
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();
  const queryKey = ["search-history", userId];
  const history = useQuery({
    queryKey,
    queryFn: ({ signal }) => getSearchHistory(signal),
    enabled: enabled && Boolean(userId),
  });

  function checkAccount() {
    if (!userId || useAuthStore.getState().user?.id !== userId) {
      throw new Error("Your account changed. Try again.");
    }
  }

  function refreshHistory() {
    return queryClient.invalidateQueries({ queryKey });
  }

  const save = useMutation({
    mutationFn: (entry: SearchHistoryInput) => {
      checkAccount();
      return saveSearchHistory(entry);
    },
    onSuccess: refreshHistory,
  });

  function removeFromCache(id: string | undefined) {
    queryClient.setQueryData<SearchHistoryEntry[]>(queryKey, (entries) => entries?.filter((item) => id !== undefined && item.id !== id));
  }

  const remove = useMutation({
    mutationFn: (id: string | undefined) => {
      checkAccount();
      return deleteSearchHistory(id);
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      checkAccount();
      const previous = queryClient.getQueryData<SearchHistoryEntry[]>(queryKey);
      removeFromCache(id);
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous && useAuthStore.getState().user?.id === userId) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSuccess: (_data, id) => {
      removeFromCache(id);
      return refreshHistory();
    },
  });

  return { history, save, remove };
}
