// Imports
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { applyForJob, getJobById, getJobs } from "@/api/jobs";
import { useAuthStore } from "@/store/authStore";
import type { ApplicationInput, Job } from "@/types/job";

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

      const listKey = ["jobs", "list", userId];
      const detailKey = ["jobs", "detail", userId, jobId];

      queryClient.setQueryData<Job[]>(listKey, (jobs) =>
        jobs?.map((job) => job.id === jobId ? { ...job, applied: true } : job),
      );
      queryClient.setQueryData<Job>(detailKey, (job) => job && { ...job, applied: true });

      return Promise.all([
        queryClient.invalidateQueries({ queryKey: listKey }),
        queryClient.invalidateQueries({ queryKey: detailKey }),
      ]);
    },
  });
}
