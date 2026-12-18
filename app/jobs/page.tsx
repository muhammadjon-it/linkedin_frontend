"use client";

// Imports
import { BriefcaseBusiness } from "lucide-react";
import JobCard from "@/components/jobs/JobCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useJobs } from "@/hooks/useJobs";
import { getApiError } from "@/lib/axios";

export default function JobsPage() {
  const jobs = useJobs();

  return (
    <div className="grid gap-6">
      <header className="flex items-center gap-4 rounded-2xl border border-[#d8e6f3] bg-[#eaf3fa] px-5 py-6 sm:px-7">
        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-primary">
          <BriefcaseBusiness className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Jobs</h1>
          {jobs.data && (
            <p className="mt-1 text-sm text-muted-foreground">
              {jobs.data.length} {jobs.data.length === 1 ? "open role" : "open roles"}
            </p>
          )}
        </div>
      </header>

      {jobs.isPending ? (
        <div role="status" className="grid gap-4 md:grid-cols-2">
          <span className="sr-only">Loading jobs…</span>
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : jobs.isError ? (
        <Card className="items-start gap-3 rounded-2xl border border-border p-6 ring-0">
          <h2 className="text-lg font-semibold">Jobs unavailable</h2>
          <p role="alert" className="text-sm text-destructive">{getApiError(jobs.error)}</p>
          <Button variant="outline" onClick={() => void jobs.refetch()}>Try again</Button>
        </Card>
      ) : jobs.data.length === 0 ? (
        <Card className="gap-2 rounded-2xl border border-border p-6 ring-0">
          <h2 className="text-lg font-semibold">No open jobs</h2>
          <p className="text-sm text-muted-foreground">New openings will appear here.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2" aria-label="Job listings">
          {jobs.data.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      )}
    </div>
  );
}
