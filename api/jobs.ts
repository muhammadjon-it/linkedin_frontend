// Imports
import api from "@/lib/axios";
import type { ApplicationInput, Job, JobApplication } from "@/types/job";

export async function getJobs(signal?: AbortSignal) {
  const res = await api.get<{ jobs: Job[] }>("/jobs", { signal });
  return res.data.jobs;
}

export async function getJobById(id: string, signal?: AbortSignal) {
  const res = await api.get<{ job: Job }>("/jobs/" + encodeURIComponent(id), { signal });
  return res.data.job;
}

export async function applyForJob(id: string, data: ApplicationInput) {
  const res = await api.post<{ application: JobApplication }>(
    "/jobs/" + encodeURIComponent(id) + "/apply",
    data,
  );
  return res.data.application;
}
