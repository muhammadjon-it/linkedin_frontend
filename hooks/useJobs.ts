// Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { applyForJob, getJobById, getJobs } from "@/api/jobs";
import { useAuthStore } from "@/store/authStore";
import type { ApplicationInput } from "@/types/job";

// Jobs
export function useJobs() {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["jobs", "list", userId],
    queryFn: ({ signal }) => getJobs(signal),
    enabled: Boolean(userId),
  });
}

export function useJob(id: string) {
  const userId = useAuthStore((state) => state.user?.id);

  return useQuery({
    queryKey: ["jobs", "detail", userId, id],
    queryFn: ({ signal }) => getJobById(id, signal),
    enabled: Boolean(userId && id),
  });
}

// Storage
function appliedQueryKey(userId: string, jobId: string) {
  return ["jobs", "applied", userId, jobId];
}

function appliedStorageKey(userId: string, jobId: string) {
  return "linkedin.jobs.applied:" + encodeURIComponent(userId) + ":" + encodeURIComponent(jobId);
}

export function useAppliedJob(jobId: string) {
  const userId = useAuthStore((state) => state.user?.id ?? "");
  const queryClient = useQueryClient();
  const queryKey = appliedQueryKey(userId, jobId);

  return useQuery({
    queryKey,
    enabled: Boolean(userId && jobId),
    queryFn: () => {
      if (queryClient.getQueryData<boolean>(queryKey)) {
        return true;
      }

      try {
        return window.localStorage.getItem(appliedStorageKey(userId, jobId)) === "true";
      } catch {
        return false;
      }
    },
  });
}

// Apply
export function useApplyForJob(jobId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ApplicationInput) => {
      const userId = useAuthStore.getState().user?.id ?? "";

      try {
        const application = await applyForJob(jobId, data);
        return { userId: application.userId, jobId: application.jobId };
      } catch (error) {
        const alreadyApplied = isAxiosError<{ message: string }>(error) &&
          error.response?.status === 409 &&
          error.response.data?.message === "Already applied for this job";

        if (!alreadyApplied) {
          throw error;
        }

        return { userId, jobId };
      }
    },
    onSuccess: ({ userId, jobId }) => {
      if (!userId) {
        return;
      }

      queryClient.setQueryData(appliedQueryKey(userId, jobId), true);

      try {
        window.localStorage.setItem(appliedStorageKey(userId, jobId), "true");
      } catch {
        // Cache
      }
    },
  });
}
